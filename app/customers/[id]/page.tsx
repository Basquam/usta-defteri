"use client";

import { FormEvent, useState } from "react";
import type { ReactNode } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { AppShell } from "@/components/AppShell";
import { EmptyState } from "@/components/EmptyState";
import { PageHeader } from "@/components/PageHeader";
import { SectionCard } from "@/components/SectionCard";
import { StatusBadge } from "@/components/StatusBadge";
import { formatDate } from "@/lib/format";
import { useUstaDefteriStore } from "@/lib/use-usta-defteri-store";

export default function CustomerDetailPage() {
  const params = useParams<{ id: string }>();
  const { data, isReady, error, getCustomerById, updateCustomer } = useUstaDefteriStore();
  const [editing, setEditing] = useState(false);
  const [saved, setSaved] = useState(false);
  const [formError, setFormError] = useState("");
  const [form, setForm] = useState({ name: "", phone: "", address: "", note: "" });

  const customer = getCustomerById(params.id);
  const jobs = (data?.serviceJobs ?? [])
    .filter((j) => j.customerId === params.id)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  function updateField(field: keyof typeof form, value: string) {
    setForm((c) => ({ ...c, [field]: value }));
  }

  function startEditing() {
    if (!customer) return;
    setForm({ name: customer.name, phone: customer.phone, address: customer.address, note: customer.note });
    setSaved(false);
    setFormError("");
    setEditing(true);
  }

  function cancelEditing() {
    setEditing(false);
    setFormError("");
  }

  function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form.name.trim() || !form.phone.trim()) {
      setFormError("Ad ve telefon zorunludur.");
      return;
    }
    updateCustomer(params.id, {
      name: form.name.trim(),
      phone: form.phone.trim(),
      address: form.address.trim(),
      note: form.note.trim(),
    });
    setEditing(false);
    setSaved(true);
    setFormError("");
  }

  if (!isReady) {
    return (
      <AppShell>
        <EmptyState title="Yükleniyor" description="Müşteri bilgileri hazırlanıyor." />
      </AppShell>
    );
  }

  if (!customer) {
    return (
      <AppShell>
        <EmptyState
          title="Müşteri bulunamadı"
          description="Bu kayıt yerel defterde yok."
          actionHref="/customers"
          actionLabel="Müşterilere Dön"
        />
      </AppShell>
    );
  }

  return (
    <AppShell>
      <PageHeader title={customer.name} description="Müşteri bilgileri ve servis geçmişi." />

      <Link
        href="/customers"
        className="mb-5 inline-flex items-center gap-1 text-sm font-bold text-[var(--accent-dark)]"
      >
        ← Müşteriler
      </Link>

      {saved && !editing ? (
        <p className="mb-4 rounded-md bg-emerald-50 px-3 py-2 text-sm font-bold text-emerald-800">
          Kaydedildi.
        </p>
      ) : null}
      {error ? (
        <p className="mb-4 rounded-md bg-red-50 px-3 py-2 text-sm font-bold text-[var(--danger)]">
          {error}
        </p>
      ) : null}

      <div className="space-y-4">
        <SectionCard title="Müşteri Bilgileri">
          {!editing ? (
            <div className="space-y-3">
              <InfoRow label="Telefon">
                {customer.phone ? (
                  <a
                    href={`tel:${customer.phone.replace(/\s/g, "")}`}
                    className="font-bold text-[var(--accent-dark)]"
                  >
                    {customer.phone}
                  </a>
                ) : (
                  <span className="text-[var(--ink-muted)]">Girilmedi</span>
                )}
              </InfoRow>
              <InfoRow label="Adres">
                {customer.address || <span className="text-[var(--ink-muted)]">Girilmedi</span>}
              </InfoRow>
              <InfoRow label="Not">
                {customer.note || <span className="text-[var(--ink-muted)]">Yok</span>}
              </InfoRow>
              <InfoRow label="Kayıt tarihi">{formatDate(customer.createdAt)}</InfoRow>
              <button
                type="button"
                onClick={startEditing}
                className="mt-2 inline-flex min-h-10 w-full items-center justify-center rounded-md border border-[var(--line)] bg-white px-4 py-2 text-sm font-bold text-[var(--accent-dark)]"
              >
                Düzenle
              </button>
            </div>
          ) : (
            <form className="space-y-4" onSubmit={handleSave}>
              <Field
                label="Ad Soyad"
                placeholder="Örn. Elif Yılmaz"
                value={form.name}
                required
                onChange={(v) => updateField("name", v)}
              />
              <Field
                label="Telefon"
                placeholder="+90 5xx xxx xx xx"
                value={form.phone}
                required
                onChange={(v) => updateField("phone", v)}
              />
              <Field
                label="Adres"
                placeholder="Mahalle, sokak, bina, daire"
                value={form.address}
                textarea
                onChange={(v) => updateField("address", v)}
              />
              <Field
                label="Not"
                placeholder="Giriş kodu, ulaşım, özel istek"
                value={form.note}
                textarea
                onChange={(v) => updateField("note", v)}
              />
              {formError ? (
                <p className="text-sm font-bold text-[var(--danger)]">{formError}</p>
              ) : null}
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={cancelEditing}
                  className="inline-flex min-h-11 items-center justify-center rounded-md border border-[var(--line)] bg-white px-4 py-2 text-sm font-bold text-[var(--accent-dark)]"
                >
                  İptal
                </button>
                <button
                  type="submit"
                  className="inline-flex min-h-11 items-center justify-center rounded-md border border-[var(--accent-dark)] bg-[var(--accent-dark)] px-4 py-2 text-sm font-bold text-white"
                >
                  Kaydet
                </button>
              </div>
            </form>
          )}
        </SectionCard>

        <SectionCard title="Servis Geçmişi">
          {jobs.length === 0 ? (
            <p className="text-sm leading-6 text-[var(--ink-muted)]">
              Bu müşteri için henüz servis kaydı yok.
            </p>
          ) : (
            <div className="space-y-2">
              {jobs.map((job) => (
                <Link
                  key={job.id}
                  href={`/jobs/${job.id}`}
                  className="flex items-start justify-between gap-3 rounded-md border border-[var(--line)] p-3 transition-colors hover:bg-[var(--surface-muted)]"
                >
                  <div className="min-w-0">
                    <p className="truncate font-bold text-[var(--foreground)]">{job.title}</p>
                    <p className="mt-0.5 text-xs text-[var(--ink-muted)]">{job.serviceType}</p>
                    {job.nextServiceDate ? (
                      <p className="mt-0.5 text-xs font-bold text-amber-700">
                        Bakım: {job.nextServiceDate}
                      </p>
                    ) : null}
                    <p className="mt-1 text-xs text-[var(--ink-muted)]">
                      {formatDate(job.createdAt)}
                    </p>
                  </div>
                  <StatusBadge type="status" value={job.status} />
                </Link>
              ))}
            </div>
          )}
          <Link
            href={`/jobs/new?customerId=${customer.id}`}
            className="mt-4 inline-flex min-h-10 w-full items-center justify-center rounded-md border border-[var(--accent)] bg-[var(--accent)] px-4 py-2 text-center text-sm font-bold text-white"
          >
            Yeni Servis İşi Ekle
          </Link>
        </SectionCard>
      </div>
    </AppShell>
  );
}

function InfoRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-xs font-bold uppercase tracking-wide text-[var(--ink-muted)]">
        {label}
      </span>
      <span className="text-sm leading-6 text-[var(--foreground)]">{children}</span>
    </div>
  );
}

function Field({
  label,
  placeholder,
  value,
  required,
  textarea,
  onChange,
}: {
  label: string;
  placeholder: string;
  value: string;
  required?: boolean;
  textarea?: boolean;
  onChange: (value: string) => void;
}) {
  const className =
    "mt-2 min-h-12 w-full rounded-md border border-[var(--line)] bg-white px-3 py-3 text-base outline-none focus:border-[var(--accent)] sm:text-sm";
  return (
    <label className="block text-sm font-bold text-[var(--foreground)]">
      {label}
      {required ? <span className="text-[var(--danger)]"> *</span> : null}
      {textarea ? (
        <textarea
          className={className}
          placeholder={placeholder}
          rows={3}
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
      ) : (
        <input
          className={className}
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
      )}
    </label>
  );
}
