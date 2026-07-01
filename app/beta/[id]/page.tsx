"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import type { HTMLAttributes, ReactNode } from "react";
import { useParams } from "next/navigation";
import { AppShell } from "@/components/AppShell";
import { EmptyState } from "@/components/EmptyState";
import { PageHeader } from "@/components/PageHeader";
import { SectionCard } from "@/components/SectionCard";
import { betaLeadSourceLabels, betaLeadSourceOptions, betaLeadStatusLabels, betaLeadStatusOptions, willingnessLabels, willingnessOptions } from "@/lib/beta-leads";
import type { BetaLeadSource, BetaLeadStatus, WillingnessToPay } from "@/lib/types";
import { useUstaDefteriStore } from "@/lib/use-usta-defteri-store";
import { betaLeadFollowUpLink, betaLeadInitialLink, betaLeadReminderLink, betaLeadTrialLink } from "@/lib/whatsapp";

type LeadFormState = {
  businessName: string;
  contactName: string;
  phone: string;
  instagramOrWebsite: string;
  city: string;
  sector: string;
  source: BetaLeadSource;
  status: BetaLeadStatus;
  currentTool: string;
  weeklyJobCount: string;
  biggestPain: string;
  interestedFeature: string;
  priceFeedback: string;
  willingnessToPay: WillingnessToPay;
  followUpDate: string;
  notes: string;
};

const quickStatuses: Array<{ label: string; status: BetaLeadStatus }> = [
  { label: "Cevap verdi", status: "replied" },
  { label: "Demo planlandı", status: "demo_scheduled" },
  { label: "Demo yapıldı", status: "demo_done" },
  { label: "Deneme başladı", status: "trial_started" },
  { label: "İlgilenmedi", status: "not_interested" },
];

export default function BetaLeadDetailPage() {
  const params = useParams<{ id: string }>();
  const { data, isReady, getBetaLeadById, updateBetaLead } = useUstaDefteriStore();
  const lead = getBetaLeadById(params.id);
  const [message, setMessage] = useState("");
  const [form, setForm] = useState<LeadFormState | null>(null);

  useEffect(() => {
    if (!lead) return;
    setForm({
      businessName: lead.businessName,
      contactName: lead.contactName,
      phone: lead.phone,
      instagramOrWebsite: lead.instagramOrWebsite,
      city: lead.city,
      sector: lead.sector,
      source: lead.source,
      status: lead.status,
      currentTool: lead.currentTool,
      weeklyJobCount: lead.weeklyJobCount ? String(lead.weeklyJobCount) : "",
      biggestPain: lead.biggestPain,
      interestedFeature: lead.interestedFeature,
      priceFeedback: lead.priceFeedback,
      willingnessToPay: lead.willingnessToPay,
      followUpDate: lead.followUpDate ?? "",
      notes: lead.notes,
    });
  }, [lead]);

  function updateField(field: keyof LeadFormState, value: string) {
    setForm((current) => (current ? { ...current, [field]: value } : current));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!lead || !form) return;
    await updateBetaLead(lead.id, {
      ...form,
      weeklyJobCount: form.weeklyJobCount ? Number(form.weeklyJobCount) : undefined,
      followUpDate: form.followUpDate || undefined,
    });
    setMessage("Kaydedildi.");
  }

  async function setQuickFollowUp(days: number) {
    if (!lead) return;
    const followUpDate = addDays(days);
    setForm((current) => (current ? { ...current, followUpDate } : current));
    await updateBetaLead(lead.id, { followUpDate });
    setMessage("Takip tarihi güncellendi.");
  }

  async function setQuickStatus(status: BetaLeadStatus) {
    if (!lead) return;
    setForm((current) => (current ? { ...current, status } : current));
    await updateBetaLead(lead.id, { status });
    setMessage("Durum güncellendi.");
  }

  async function toggleChecklistItem(itemId: string) {
    if (!lead) return;
    await updateBetaLead(lead.id, {
      demoChecklist: lead.demoChecklist.map((item) =>
        item.id === itemId ? { ...item, checked: !item.checked } : item
      ),
    });
  }

  if (!isReady || !data) {
    return (
      <AppShell>
        <EmptyState title="Yükleniyor" description="Beta adayı hazırlanıyor." />
      </AppShell>
    );
  }

  if (!lead || !form) {
    return (
      <AppShell>
        <EmptyState
          title="Beta adayı bulunamadı"
          description="Bu kayıt beta takip defterinde yok."
          actionHref="/beta"
          actionLabel="Beta Takibine Dön"
        />
      </AppShell>
    );
  }

  return (
    <AppShell>
      <PageHeader
        title={lead.businessName}
        description={`${betaLeadStatusLabels[lead.status]} / ${willingnessLabels[lead.willingnessToPay]}`}
        actionHref="/beta"
        actionLabel="Beta Takibi"
      />

      <form className="space-y-4" onSubmit={handleSubmit}>
        <SectionCard title="İşletme Bilgisi">
          <div className="space-y-4">
            <Field label="İşletme Adı" value={form.businessName} required onChange={(value) => updateField("businessName", value)} />
            <Field label="Yetkili Kişi" value={form.contactName} onChange={(value) => updateField("contactName", value)} />
            <Field label="Telefon" value={form.phone} inputMode="tel" onChange={(value) => updateField("phone", value)} />
            <Field label="Instagram veya Website" value={form.instagramOrWebsite} onChange={(value) => updateField("instagramOrWebsite", value)} />
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Şehir" value={form.city} onChange={(value) => updateField("city", value)} />
              <Field label="Sektör" value={form.sector} onChange={(value) => updateField("sector", value)} />
            </div>
            <SelectField label="Kaynak" value={form.source} onChange={(value) => updateField("source", value)}>
              {betaLeadSourceOptions.map((source) => (
                <option key={source} value={source}>{betaLeadSourceLabels[source]}</option>
              ))}
            </SelectField>
          </div>
        </SectionCard>

        <SectionCard title="Görüşme Durumu">
          <div className="space-y-4">
            <SelectField label="Durum" value={form.status} onChange={(value) => updateField("status", value)}>
              {betaLeadStatusOptions.map((status) => (
                <option key={status} value={status}>{betaLeadStatusLabels[status]}</option>
              ))}
            </SelectField>
            <div>
              <p className="text-sm font-bold text-[var(--foreground)]">Hızlı Durum</p>
              <div className="mt-2 flex gap-2 overflow-x-auto pb-1">
                {quickStatuses.map((item) => (
                  <button
                    key={item.status}
                    type="button"
                    onClick={() => void setQuickStatus(item.status)}
                    className="shrink-0 rounded-md border border-[var(--line)] bg-white px-3 py-2 text-sm font-bold text-[var(--accent-dark)]"
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
            <SelectField label="Ödeme İsteği" value={form.willingnessToPay} onChange={(value) => updateField("willingnessToPay", value)}>
              {willingnessOptions.map((option) => (
                <option key={option} value={option}>{willingnessLabels[option]}</option>
              ))}
            </SelectField>
            <Field label="Takip Tarihi" value={form.followUpDate} type="date" onChange={(value) => updateField("followUpDate", value)} />
            <div>
              <p className="text-sm font-bold text-[var(--foreground)]">Hızlı Takip Tarihi</p>
              <div className="mt-2 grid grid-cols-3 gap-2">
                <button type="button" onClick={() => void setQuickFollowUp(1)} className={outlineButton}>Yarın</button>
                <button type="button" onClick={() => void setQuickFollowUp(3)} className={outlineButton}>3 gün sonra</button>
                <button type="button" onClick={() => void setQuickFollowUp(7)} className={outlineButton}>1 hafta sonra</button>
              </div>
            </div>
          </div>
        </SectionCard>

        <SectionCard title="Validasyon Notları">
          <div className="space-y-4">
            <Field label="Şu An Kullandığı Araç" value={form.currentTool} onChange={(value) => updateField("currentTool", value)} />
            <Field label="Haftalık İş Sayısı" value={form.weeklyJobCount} type="number" inputMode="numeric" onChange={(value) => updateField("weeklyJobCount", value)} />
            <Field label="En Büyük Ağrı Noktası" value={form.biggestPain} textarea onChange={(value) => updateField("biggestPain", value)} />
            <Field label="İlgilendiği Özellik" value={form.interestedFeature} onChange={(value) => updateField("interestedFeature", value)} />
            <Field label="Fiyat Geri Bildirimi" value={form.priceFeedback} textarea onChange={(value) => updateField("priceFeedback", value)} />
            <Field label="Notlar" value={form.notes} textarea onChange={(value) => updateField("notes", value)} />
          </div>
        </SectionCard>

        {message ? <p className="rounded-md border border-[var(--line)] bg-white p-3 text-sm font-bold text-[var(--accent-dark)]">{message}</p> : null}
        <button type="submit" className={primaryButton}>Değişiklikleri Kaydet</button>
      </form>

      <div className="mt-4 space-y-4">
        <SectionCard title="Hazır Mesajlar">
          {lead.phone ? (
            <div className="grid gap-2 sm:grid-cols-4">
              <a href={betaLeadInitialLink(lead)} target="_blank" rel="noreferrer" className={primaryButton}>İlk Ulaşma</a>
              <a href={betaLeadFollowUpLink(lead)} target="_blank" rel="noreferrer" className={outlineButton}>Demo Sonrası Takip</a>
              <a href={betaLeadReminderLink(lead)} target="_blank" rel="noreferrer" className={outlineButton}>WhatsApp Takip</a>
              <a href={betaLeadTrialLink(lead)} target="_blank" rel="noreferrer" className={outlineButton}>Beta Denemesi Başlatma</a>
            </div>
          ) : (
            <p className="rounded-md bg-[var(--surface-muted)] p-3 text-sm font-bold text-[var(--ink-muted)]">
              Telefon numarası yok
            </p>
          )}
        </SectionCard>

        <SectionCard title="Demo Checklist">
          <div className="space-y-2">
            {lead.demoChecklist.map((item) => (
              <label key={item.id} className="flex min-h-12 items-center gap-3 rounded-md border border-[var(--line)] bg-white px-3 py-2 text-sm font-semibold">
                <input
                  type="checkbox"
                  checked={item.checked}
                  onChange={() => void toggleChecklistItem(item.id)}
                  className="size-5 accent-[var(--accent)]"
                />
                <span>{item.label}</span>
              </label>
            ))}
          </div>
        </SectionCard>

        <Link href="/beta" className={outlineButton}>Beta Takibine Dön</Link>
      </div>
    </AppShell>
  );
}

function Field({
  label,
  value,
  onChange,
  required,
  textarea,
  placeholder,
  type = "text",
  inputMode,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
  textarea?: boolean;
  placeholder?: string;
  type?: string;
  inputMode?: HTMLAttributes<HTMLInputElement>["inputMode"];
}) {
  const className = "mt-2 min-h-12 w-full rounded-md border border-[var(--line)] bg-white px-3 py-3 text-base outline-none focus:border-[var(--accent)] sm:text-sm";

  return (
    <label className="block text-sm font-bold text-[var(--foreground)]">
      {label}
      {textarea ? (
        <textarea className={`${className} min-h-28`} value={value} placeholder={placeholder} required={required} onChange={(event) => onChange(event.target.value)} />
      ) : (
        <input className={className} value={value} type={type} inputMode={inputMode} placeholder={placeholder} required={required} onChange={(event) => onChange(event.target.value)} />
      )}
    </label>
  );
}

function SelectField({ label, value, onChange, children }: { label: string; value: string; onChange: (value: string) => void; children: ReactNode }) {
  return (
    <label className="block text-sm font-bold text-[var(--foreground)]">
      {label}
      <select className="mt-2 min-h-12 w-full rounded-md border border-[var(--line)] bg-white px-3 py-3 text-base outline-none focus:border-[var(--accent)] sm:text-sm" value={value} onChange={(event) => onChange(event.target.value)}>
        {children}
      </select>
    </label>
  );
}

function addDays(days: number) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString().slice(0, 10);
}

const primaryButton =
  "inline-flex min-h-11 w-full items-center justify-center rounded-md border border-[var(--accent)] bg-[var(--accent)] px-4 py-2 text-center text-sm font-bold text-white shadow-sm";
const outlineButton =
  "inline-flex min-h-11 w-full items-center justify-center rounded-md border border-[var(--line)] bg-white px-4 py-2 text-center text-sm font-bold text-[var(--accent-dark)] shadow-sm";
