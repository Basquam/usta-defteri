"use client";

import { FormEvent, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { EmptyState } from "@/components/EmptyState";
import { PhotoUploader } from "@/components/PhotoUploader";
import { getActiveDataMode } from "@/lib/data/repository";
import type { ServiceJob, ServicePhoto, ServicePhotoEntry, Urgency, WarrantyStatus } from "@/lib/types";
import { useUstaDefteriStore } from "@/lib/use-usta-defteri-store";

type FormState = {
  customerName: string;
  customerPhone: string;
  address: string;
  accessNote: string;
  deviceCategory: string;
  brand: string;
  model: string;
  issueDescription: string;
  warrantyStatus: WarrantyStatus;
  urgency: Urgency;
  preferredTime: string;
  customerNote: string;
  beforePhotos: ServicePhotoEntry[];
};

function isReadyToGo(form: FormState) {
  return Boolean(
    form.customerName.trim() &&
      form.customerPhone.trim() &&
      form.address.trim() &&
      form.deviceCategory.trim() &&
      form.issueDescription.trim() &&
      form.preferredTime.trim()
  );
}

export default function CustomerPreServiceFormPage() {
  const params = useParams<{ jobId: string }>();
  const { data, isReady, getJobById, getCustomerById, updateCustomerAndServiceJob } =
    useUstaDefteriStore();
  const [submitted, setSubmitted] = useState(false);
  const [message, setMessage] = useState("");
  const job = getJobById(params.jobId);
  const customer = job ? getCustomerById(job.customerId) : undefined;
  const settings = data?.companySettings;
  const isSupabaseMode = getActiveDataMode() === "supabase";
  const [form, setForm] = useState<FormState>({
    customerName: "",
    customerPhone: "",
    address: "",
    accessNote: "",
    deviceCategory: "",
    brand: "",
    model: "",
    issueDescription: "",
    warrantyStatus: "unknown",
    urgency: "normal",
    preferredTime: "",
    customerNote: "",
    beforePhotos: [],
  });

  useEffect(() => {
    if (!job || !customer) return;

    setForm({
      customerName: customer.name,
      customerPhone: customer.phone,
      address: job.address || customer.address,
      accessNote: job.accessNote,
      deviceCategory: job.deviceCategory,
      brand: job.brand,
      model: job.model,
      issueDescription: job.issueDescription,
      warrantyStatus: job.warrantyStatus,
      urgency: job.urgency,
      preferredTime: job.preferredTime,
      customerNote: job.customerNote,
      beforePhotos: job.beforePhotos,
    });
  }, [customer, job]);

  function updateField<K extends keyof FormState>(field: K, value: FormState[K]) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function addCustomerPhotos(photos: ServicePhoto[]) {
    setForm((current) => ({
      ...current,
      beforePhotos: [...current.beforePhotos, ...photos],
    }));
  }

  function deleteCustomerPhoto(photoIdOrIndex: string | number) {
    setForm((current) => ({
      ...current,
      beforePhotos: current.beforePhotos.filter((photo, index) =>
        typeof photoIdOrIndex === "number"
          ? index !== photoIdOrIndex
          : typeof photo === "string" || photo.id !== photoIdOrIndex
      ),
    }));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!job || !customer) return;

    if (!form.customerName.trim() || !form.customerPhone.trim()) {
      setMessage("Lütfen ad soyad ve telefon bilgilerini doldurun.");
      return;
    }

    const status: ServiceJob["status"] = isReadyToGo(form) ? "ready_to_go" : "info_missing";

    updateCustomerAndServiceJob(
      customer.id,
      {
        name: form.customerName.trim(),
        phone: form.customerPhone.trim(),
        address: form.address.trim(),
      },
      job.id,
      {
        address: form.address.trim(),
        accessNote: form.accessNote.trim(),
        deviceCategory: form.deviceCategory.trim(),
        brand: form.brand.trim(),
        model: form.model.trim(),
        issueDescription: form.issueDescription.trim(),
        warrantyStatus: form.warrantyStatus,
        urgency: form.urgency,
        preferredTime: form.preferredTime.trim(),
        customerNote: form.customerNote.trim(),
        beforePhotos: form.beforePhotos,
        status,
      }
    );

    setSubmitted(true);
  }

  if (!isReady) {
    return (
      <PublicShell>
        <EmptyState title="Yükleniyor" description="Form hazırlanıyor." />
      </PublicShell>
    );
  }

  if (isSupabaseMode) {
    return (
      <PublicShell>
        <EmptyState
          title="Güvenli form bağlantısı gerekli"
          description="Güvenli form bağlantısı kullanmanız gerekiyor. Lütfen işletmeden yeni form linki isteyin."
        />
      </PublicShell>
    );
  }

  if (!job || !customer || !settings) {
    return (
      <PublicShell>
        <EmptyState
          title="Form bulunamadı"
          description="Form bulunamadı veya süresi dolmuş olabilir."
        />
      </PublicShell>
    );
  }

  if (submitted) {
    return (
      <PublicShell>
        <div className="rounded-lg border border-[var(--line)] bg-white p-6 shadow-sm">
          <p className="text-sm font-bold text-[var(--accent)]">{settings.companyName}</p>
          <h1 className="mt-3 text-2xl font-bold">Bilgileriniz alındı.</h1>
          <p className="mt-3 text-sm leading-6 text-[var(--foreground)]">
            Servis ekibi gitmeden önce hazırlık yapacak.
          </p>
          <p className="mt-4 rounded-md bg-[var(--surface-muted)] p-3 text-sm leading-6 text-[var(--ink-muted)]">
            Eksik bir şey olursa işletme sizinle WhatsApp üzerinden iletişime geçebilir.
          </p>
        </div>
      </PublicShell>
    );
  }

  return (
    <PublicShell>
      <header className="mb-5">
        <p className="text-sm font-bold text-[var(--accent)]">{settings.companyName}</p>
        <h1 className="mt-2 text-2xl font-bold">{job.title}</h1>
        <p className="mt-1 text-sm font-semibold text-[var(--ink-muted)]">{job.serviceType}</p>
        <p className="mt-4 text-sm leading-6 text-[var(--foreground)]">
          Servise gelmeden önce doğru hazırlık yapabilmemiz için lütfen aşağıdaki bilgileri doldurun.
        </p>
      </header>

      <form className="space-y-4" onSubmit={handleSubmit}>
        <PublicCard title="İletişim">
          <Field label="Ad Soyad" value={form.customerName} required onChange={(value) => updateField("customerName", value)} />
          <Field label="Telefon" value={form.customerPhone} required onChange={(value) => updateField("customerPhone", value)} />
        </PublicCard>

        <PublicCard title="Adres ve Giriş Bilgisi">
          <Field label="Adres" value={form.address} required textarea onChange={(value) => updateField("address", value)} />
          <Field label="Kat, asansör, otopark, kapı bilgisi" value={form.accessNote} textarea onChange={(value) => updateField("accessNote", value)} />
        </PublicCard>

        <PublicCard title="Cihaz ve Arıza">
          <Field label="Cihaz Türü" value={form.deviceCategory} required onChange={(value) => updateField("deviceCategory", value)} />
          <div className="grid grid-cols-2 gap-3">
            <Field label="Marka" value={form.brand} onChange={(value) => updateField("brand", value)} />
            <Field label="Model" value={form.model} onChange={(value) => updateField("model", value)} />
          </div>
          <Field label="Sorun Açıklaması" value={form.issueDescription} required textarea onChange={(value) => updateField("issueDescription", value)} />
          <div className="grid grid-cols-2 gap-3">
            <label className="block text-sm font-bold text-[var(--foreground)]">
              Garanti
              <select
                className={fieldClassName}
                value={form.warrantyStatus}
                onChange={(event) => updateField("warrantyStatus", event.target.value as WarrantyStatus)}
              >
                <option value="unknown">Bilmiyorum</option>
                <option value="yes">Garantili</option>
                <option value="no">Garanti dışı</option>
              </select>
            </label>
            <label className="block text-sm font-bold text-[var(--foreground)]">
              Aciliyet
              <select
                className={fieldClassName}
                value={form.urgency}
                onChange={(event) => updateField("urgency", event.target.value as Urgency)}
              >
                <option value="low">Düşük</option>
                <option value="normal">Normal</option>
                <option value="high">Acil</option>
              </select>
            </label>
          </div>
          <Field label="Uygun Zaman" value={form.preferredTime} required onChange={(value) => updateField("preferredTime", value)} />
        </PublicCard>

        <PublicCard title="Fotoğraf ve Not">
          {isSupabaseMode ? (
            <p className="rounded-md bg-[var(--surface-muted)] p-3 text-sm leading-6 text-[var(--ink-muted)]">
              Fotoğraf yükleme bağlantısı sonraki sürümde aktif olacak. Arıza detayını açıklama alanına yazabilirsiniz.
            </p>
          ) : (
            <PhotoUploader
              title="Arıza Fotoğrafları"
              photos={form.beforePhotos}
              uploadButtonLabel="Arıza Fotoğrafı Ekle"
              source="customer"
              labelPrefix="Müşteri Fotoğrafı"
              note="Fotoğraflar yalnızca servis hazırlığı için kullanılır."
              onAdd={addCustomerPhotos}
              onDelete={deleteCustomerPhoto}
            />
          )}
          <Field label="Ek Not" value={form.customerNote} textarea onChange={(value) => updateField("customerNote", value)} />
        </PublicCard>

        {message ? <p className="text-sm font-bold text-[var(--danger)]">{message}</p> : null}
        <button
          type="submit"
          className="min-h-12 w-full rounded-md bg-[var(--accent)] px-4 py-3 text-sm font-bold text-white shadow-sm"
        >
          Bilgileri Gönder
        </button>
      </form>
    </PublicShell>
  );
}

const fieldClassName =
  "mt-2 min-h-12 w-full rounded-md border border-[var(--line)] bg-white px-3 py-3 text-base outline-none focus:border-[var(--accent)] sm:text-sm";

function PublicShell({ children }: { children: React.ReactNode }) {
  return <main className="mx-auto min-h-dvh max-w-xl px-4 py-6 sm:px-6">{children}</main>;
}

function PublicCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-4 rounded-lg border border-[var(--line)] bg-white p-4 shadow-sm">
      <h2 className="text-lg font-bold">{title}</h2>
      {children}
    </section>
  );
}

function Field({
  label,
  value,
  required,
  textarea,
  onChange,
}: {
  label: string;
  value: string;
  required?: boolean;
  textarea?: boolean;
  onChange: (value: string) => void;
}) {
  return (
    <label className="block text-sm font-bold text-[var(--foreground)]">
      {label}
      {required ? <span className="text-[var(--danger)]"> *</span> : null}
      {textarea ? (
        <textarea
          className={fieldClassName}
          rows={3}
          value={value}
          onChange={(event) => onChange(event.target.value)}
        />
      ) : (
        <input
          className={fieldClassName}
          value={value}
          onChange={(event) => onChange(event.target.value)}
        />
      )}
    </label>
  );
}
