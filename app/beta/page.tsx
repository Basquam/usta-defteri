"use client";

import Link from "next/link";
import { ChangeEvent, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import { AppShell } from "@/components/AppShell";
import { EmptyState } from "@/components/EmptyState";
import { PageHeader } from "@/components/PageHeader";
import { StatCard } from "@/components/StatCard";
import {
  downloadCsvFile,
  exportBetaLeadsCsv,
  getBetaLeadsCsvFileName,
  getBetaLeadsCsvTemplate,
  getBetaLeadsTemplateFileName,
  parseBetaLeadsCsv,
} from "@/lib/beta-leads-csv";
import { betaLeadStatusLabels, willingnessLabels } from "@/lib/beta-leads";
import type { BetaLead, BetaLeadStatus } from "@/lib/types";
import { useUstaDefteriStore } from "@/lib/use-usta-defteri-store";
import { betaLeadReminderLink } from "@/lib/whatsapp";

type FilterKey = "all" | "due" | "payment_signal" | "demo_done" | "trial_started" | "not_interested";

const filterLabels: Record<FilterKey, string> = {
  all: "Tümü",
  due: "Bugün Takip",
  payment_signal: "Ödeme Sinyali Var",
  demo_done: "Demo Yapıldı",
  trial_started: "Deneme Başladı",
  not_interested: "İlgilenmedi",
};

export default function BetaLeadsPage() {
  const { data, isReady, replaceData } = useUstaDefteriStore();
  const [filter, setFilter] = useState<FilterKey>("all");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const leads = data?.betaLeads ?? [];
  const dueFollowUps = useMemo(() => getDueFollowUps(leads), [leads]);
  const paymentSignalLeads = useMemo(() => leads.filter(hasPaymentSignal), [leads]);
  const contactedCount = leads.filter((lead) => lead.status !== "to_contact").length;
  const demoDoneCount = leads.filter((lead) => lead.status === "demo_done").length;
  const trialCount = leads.filter((lead) => lead.status === "trial_started").length;

  const filteredLeads = useMemo(() => {
    if (filter === "due") return dueFollowUps;
    if (filter === "payment_signal") return paymentSignalLeads;
    if (filter === "demo_done") return leads.filter((lead) => lead.status === "demo_done");
    if (filter === "trial_started") return leads.filter((lead) => lead.status === "trial_started");
    if (filter === "not_interested") return leads.filter((lead) => lead.status === "not_interested");
    return leads;
  }, [dueFollowUps, filter, leads, paymentSignalLeads]);

  function handleExportCsv() {
    setError("");
    downloadCsvFile(getBetaLeadsCsvFileName(), exportBetaLeadsCsv(leads));
    setMessage("Beta adayları CSV olarak indirildi.");
  }

  function handleTemplateDownload() {
    setError("");
    downloadCsvFile(getBetaLeadsTemplateFileName(), getBetaLeadsCsvTemplate());
    setMessage("Boş CSV şablonu indirildi.");
  }

  async function handleImportCsv(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file || !data) return;

    setMessage("");
    setError("");

    const confirmed = window.confirm(
      "CSV içe aktarma mevcut beta adaylarına yeni kayıtlar ekleyecek. Devam etmek istiyor musunuz?"
    );
    if (!confirmed) return;

    try {
      const importedLeads = parseBetaLeadsCsv(await file.text());
      replaceData({
        ...data,
        betaLeads: [...data.betaLeads, ...importedLeads],
      });
      setMessage(`${importedLeads.length} beta adayı içe aktarıldı.`);
    } catch (csvError) {
      console.warn("Beta CSV dosyası okunamadı.", csvError);
      setError("CSV dosyası okunamadı. Başlıkları kontrol edin.");
    }
  }

  return (
    <AppShell>
      <PageHeader
        title="Beta Müşteri Takibi"
        description="İlk görüşmeleri, demo notlarını ve ödeme sinyallerini kaybetmeden takip et."
        actionHref="/beta/new"
        actionLabel="Beta Adayı Ekle"
      />

      <section className="mb-5 rounded-lg border border-[var(--line)] bg-white p-4 shadow-sm">
        <p className="text-sm leading-6 text-[var(--ink-muted)]">
          Google Maps, Instagram veya referansla bulduğun servis işletmelerini buraya ekle. Kiminle konuşuldu,
          hangi acı noktası var, fiyat sinyali nasıl, sıradaki takip tarihi ne tek ekranda görünsün.
        </p>
      </section>

      <section className="grid grid-cols-2 gap-3">
        <StatCard label="Toplam Aday" value={leads.length} tone="success" />
        <StatCard label="Bugün Takip" value={dueFollowUps.length} tone="warning" />
        <StatCard label="Ödeme Sinyali Var" value={paymentSignalLeads.length} tone="danger" />
        <StatCard label="Demo Yapıldı" value={demoDoneCount} />
      </section>

      <section className="mt-5 rounded-lg border border-[var(--line)] bg-white p-4 shadow-sm">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold">CSV Araçları</h2>
            <p className="mt-1 text-sm leading-6 text-[var(--ink-muted)]">
              Google Maps veya Instagram listesini şablona göre hazırlayıp içe aktarabilirsin.
            </p>
          </div>
          <span className="rounded bg-[var(--surface-muted)] px-2 py-1 text-xs font-bold text-[var(--accent-dark)]">
            {contactedCount} yazıldı
          </span>
        </div>
        <div className="mt-4 grid gap-2 sm:grid-cols-3">
          <button type="button" onClick={handleExportCsv} className={outlineButton}>
            CSV Dışa Aktar
          </button>
          <button type="button" onClick={handleTemplateDownload} className={outlineButton}>
            Boş CSV Şablonu İndir
          </button>
          <button type="button" onClick={() => fileInputRef.current?.click()} className={primaryButton}>
            CSV İçe Aktar
          </button>
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept=".csv,text/csv"
          className="hidden"
          onChange={handleImportCsv}
        />
      </section>

      {message ? (
        <p className="mt-4 rounded-md border border-[var(--line)] bg-white p-3 text-sm font-bold text-[var(--accent-dark)]">
          {message}
        </p>
      ) : null}
      {error ? (
        <p className="mt-4 rounded-md border border-[var(--danger)] bg-white p-3 text-sm font-bold text-[var(--danger)]">
          {error}
        </p>
      ) : null}

      <section className="mt-6">
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2 className="text-lg font-bold">Bugün Takip Edilecekler</h2>
          <span className="text-sm font-semibold text-[var(--ink-muted)]">{dueFollowUps.length}</span>
        </div>
        {dueFollowUps.length === 0 ? (
          <div className="rounded-lg border border-dashed border-[var(--line)] bg-white p-4 text-sm font-semibold text-[var(--ink-muted)]">
            Bugün takip edilecek beta adayı yok.
          </div>
        ) : (
          <div className="space-y-3">
            {dueFollowUps.slice(0, 5).map((lead) => (
              <FollowUpCard key={lead.id} lead={lead} />
            ))}
          </div>
        )}
      </section>

      <div className="mt-5 flex gap-2 overflow-x-auto pb-1">
        {(Object.keys(filterLabels) as FilterKey[]).map((key) => (
          <FilterButton key={key} active={filter === key} onClick={() => setFilter(key)}>
            {filterLabels[key]}
          </FilterButton>
        ))}
      </div>

      <section className="mt-5 space-y-3">
        {!isReady ? (
          <EmptyState title="Yükleniyor" description="Beta adayları hazırlanıyor." />
        ) : filteredLeads.length === 0 ? (
          <EmptyState
            title="Henüz beta adayı yok"
            description="Google Maps veya Instagram’dan bulduğun ilk işletmeleri buraya ekleyerek görüşmeleri takip edebilirsin."
            actionHref="/beta/new"
            actionLabel="Beta Adayı Ekle"
          />
        ) : (
          filteredLeads.map((lead) => <BetaLeadCard key={lead.id} lead={lead} />)
        )}
      </section>
    </AppShell>
  );
}

function FilterButton({ active, children, onClick }: { active: boolean; children: ReactNode; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`shrink-0 rounded-md border px-3 py-2 text-sm font-bold ${
        active
          ? "border-[var(--accent)] bg-[var(--accent)] text-white"
          : "border-[var(--line)] bg-white text-[var(--accent-dark)]"
      }`}
    >
      {children}
    </button>
  );
}

function FollowUpCard({ lead }: { lead: BetaLead }) {
  return (
    <article className="rounded-lg border border-[var(--line)] bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="font-bold">{lead.businessName}</h3>
          <p className="mt-1 text-sm text-[var(--ink-muted)]">{lead.contactName || "Yetkili kişi belirtilmedi"}</p>
          {lead.phone ? <p className="mt-1 text-sm font-semibold">{lead.phone}</p> : null}
        </div>
        <StatusPill status={lead.status} />
      </div>
      <p className="mt-3 rounded bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-800">
        Takip: {lead.followUpDate}
      </p>
      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        <Link className={outlineButton} href={`/beta/${lead.id}`}>
          Detay
        </Link>
        {lead.phone ? (
          <a className={primaryButton} href={betaLeadReminderLink(lead)} target="_blank" rel="noreferrer">
            WhatsApp Takip Mesajı
          </a>
        ) : (
          <span className="inline-flex min-h-10 items-center justify-center rounded-md bg-[var(--surface-muted)] px-3 py-2 text-sm font-bold text-[var(--ink-muted)]">
            Telefon numarası yok
          </span>
        )}
      </div>
    </article>
  );
}

function BetaLeadCard({ lead }: { lead: BetaLead }) {
  return (
    <article className="rounded-lg border border-[var(--line)] bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="font-bold text-[var(--foreground)]">{lead.businessName}</h2>
          <p className="mt-1 text-sm text-[var(--ink-muted)]">
            {[lead.sector, lead.city].filter(Boolean).join(" / ") || "Sektör belirtilmedi"}
          </p>
        </div>
        <StatusPill status={lead.status} />
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        <span className="rounded bg-[var(--surface-muted)] px-2.5 py-1 text-xs font-bold text-[var(--accent-dark)]">
          Ödeme: {willingnessLabels[lead.willingnessToPay]}
        </span>
        {lead.followUpDate ? (
          <span className="rounded bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-800">
            Takip: {lead.followUpDate}
          </span>
        ) : null}
        {hasPaymentSignal(lead) ? (
          <span className="rounded bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-800">
            Sinyal var
          </span>
        ) : null}
      </div>
      {lead.phone ? <p className="mt-3 text-sm font-semibold">{lead.phone}</p> : null}
      <p className="mt-2 line-clamp-2 text-sm leading-6 text-[var(--ink-muted)]">
        {lead.biggestPain || "Ağrı noktası henüz not edilmedi."}
      </p>
      <Link className="mt-3 inline-flex min-h-10 w-full items-center justify-center rounded-md bg-[var(--accent)] px-3 py-2 text-sm font-bold text-white" href={`/beta/${lead.id}`}>
        Detay
      </Link>
    </article>
  );
}

function StatusPill({ status }: { status: BetaLeadStatus }) {
  return (
    <span className="shrink-0 rounded bg-[var(--surface-muted)] px-2.5 py-1 text-xs font-bold text-[var(--accent-dark)]">
      {betaLeadStatusLabels[status]}
    </span>
  );
}

function getDueFollowUps(leads: BetaLead[]) {
  const today = toDateKey(new Date());
  return leads.filter(
    (lead) =>
      Boolean(lead.followUpDate) &&
      lead.followUpDate! <= today &&
      lead.status !== "paid" &&
      lead.status !== "not_interested"
  );
}

function hasPaymentSignal(lead: BetaLead) {
  return lead.willingnessToPay === "yes" || lead.status === "paid" || lead.status === "trial_started";
}

function toDateKey(date: Date) {
  return date.toISOString().slice(0, 10);
}

const primaryButton =
  "inline-flex min-h-10 w-full items-center justify-center rounded-md border border-[var(--accent)] bg-[var(--accent)] px-3 py-2 text-center text-sm font-bold text-white";
const outlineButton =
  "inline-flex min-h-10 w-full items-center justify-center rounded-md border border-[var(--line)] bg-white px-3 py-2 text-center text-sm font-bold text-[var(--accent-dark)]";
