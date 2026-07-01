"use client";

import { FormEvent, useState } from "react";
import type { HTMLAttributes, ReactNode } from "react";
import { useRouter } from "next/navigation";
import { AppShell } from "@/components/AppShell";
import { PageHeader } from "@/components/PageHeader";
import { SectionCard } from "@/components/SectionCard";
import { betaLeadSourceLabels, betaLeadSourceOptions, betaLeadStatusLabels, betaLeadStatusOptions, willingnessLabels, willingnessOptions } from "@/lib/beta-leads";
import { createDefaultBetaLead } from "@/lib/data/defaults";
import type { BetaLeadSource, BetaLeadStatus, WillingnessToPay } from "@/lib/types";
import { useUstaDefteriStore } from "@/lib/use-usta-defteri-store";

export default function NewBetaLeadPage() {
  const router = useRouter();
  const { addBetaLead } = useUstaDefteriStore();
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    businessName: "",
    contactName: "",
    phone: "",
    instagramOrWebsite: "",
    city: "",
    sector: "",
    source: "google_maps" as BetaLeadSource,
    status: "to_contact" as BetaLeadStatus,
    currentTool: "",
    weeklyJobCount: "",
    biggestPain: "",
    interestedFeature: "",
    priceFeedback: "",
    willingnessToPay: "unknown" as WillingnessToPay,
    followUpDate: "",
    notes: "",
  });

  function updateField(field: keyof typeof form, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (!form.businessName.trim()) {
      setError("İşletme adı gerekli.");
      return;
    }

    const lead = createDefaultBetaLead({
      ...form,
      weeklyJobCount: form.weeklyJobCount ? Number(form.weeklyJobCount) : undefined,
      followUpDate: form.followUpDate || undefined,
    });
    await addBetaLead(lead);
    router.push(`/beta/${lead.id}`);
  }

  return (
    <AppShell>
      <PageHeader title="Beta Adayı Ekle" description="İlk görüşme öncesi bildiğin kadarını kaydet." />

      <SectionCard title="Aday Bilgisi">
        <form className="space-y-4" onSubmit={handleSubmit}>
          <Field label="İşletme Adı" value={form.businessName} required onChange={(value) => updateField("businessName", value)} />
          <Field label="Yetkili Kişi" value={form.contactName} onChange={(value) => updateField("contactName", value)} />
          <Field label="Telefon" value={form.phone} inputMode="tel" onChange={(value) => updateField("phone", value)} />
          <Field label="Instagram veya Website" value={form.instagramOrWebsite} onChange={(value) => updateField("instagramOrWebsite", value)} />
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Şehir" value={form.city} onChange={(value) => updateField("city", value)} />
            <Field label="Sektör" value={form.sector} placeholder="Klima servisi, tesisatçı..." onChange={(value) => updateField("sector", value)} />
          </div>
          <SelectField label="Kaynak" value={form.source} onChange={(value) => updateField("source", value)}>
            {betaLeadSourceOptions.map((source) => (
              <option key={source} value={source}>{betaLeadSourceLabels[source]}</option>
            ))}
          </SelectField>
          <SelectField label="Durum" value={form.status} onChange={(value) => updateField("status", value)}>
            {betaLeadStatusOptions.map((status) => (
              <option key={status} value={status}>{betaLeadStatusLabels[status]}</option>
            ))}
          </SelectField>
          <Field label="Şu An Kullandığı Araç" value={form.currentTool} placeholder="WhatsApp, defter, Excel..." onChange={(value) => updateField("currentTool", value)} />
          <Field label="Haftalık İş Sayısı" value={form.weeklyJobCount} type="number" inputMode="numeric" onChange={(value) => updateField("weeklyJobCount", value)} />
          <Field label="En Büyük Ağrı Noktası" value={form.biggestPain} textarea onChange={(value) => updateField("biggestPain", value)} />
          <Field label="İlgilendiği Özellik" value={form.interestedFeature} onChange={(value) => updateField("interestedFeature", value)} />
          <Field label="Fiyat Geri Bildirimi" value={form.priceFeedback} textarea onChange={(value) => updateField("priceFeedback", value)} />
          <SelectField label="Ödeme İsteği" value={form.willingnessToPay} onChange={(value) => updateField("willingnessToPay", value)}>
            {willingnessOptions.map((option) => (
              <option key={option} value={option}>{willingnessLabels[option]}</option>
            ))}
          </SelectField>
          <Field label="Takip Tarihi" value={form.followUpDate} type="date" onChange={(value) => updateField("followUpDate", value)} />
          <Field label="Notlar" value={form.notes} textarea onChange={(value) => updateField("notes", value)} />
          {error ? <p className="rounded-md border border-[var(--danger)] bg-white p-3 text-sm font-bold text-[var(--danger)]">{error}</p> : null}
          <button type="submit" className={primaryButton}>Beta Adayını Kaydet</button>
        </form>
      </SectionCard>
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

const primaryButton =
  "inline-flex min-h-11 w-full items-center justify-center rounded-md border border-[var(--accent)] bg-[var(--accent)] px-4 py-2 text-center text-sm font-bold text-white shadow-sm";
