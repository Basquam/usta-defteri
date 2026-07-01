"use client";

import { FormEvent, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { EmptyState } from "@/components/EmptyState";
import { PhotoUploader } from "@/components/PhotoUploader";
import { getActiveDataMode } from "@/lib/data/repository";
import { getPublicFormByToken, submitPublicFormByToken, type PublicFormData } from "@/lib/data/public-form";
import type { ServicePhoto, ServicePhotoEntry, Urgency, WarrantyStatus } from "@/lib/types";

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

const emptyForm: FormState = {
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
};

export default function TokenFormPage() {
  const params = useParams<{ token: string }>();
  const [loading, setLoading] = useState(true);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState<PublicFormData | null>(null);
  const [companyName, setCompanyName] = useState("Usta Defteri");
  const [form, setForm] = useState<FormState>(emptyForm);
  const isSupabaseMode = getActiveDataMode() === "supabase";

  useEffect(() => {
    async function load() {
      try {
        const result = await getPublicFormByToken(params.token);
        if (!result.data) {
          setError(result.error || "Form bağlantısı geçersiz veya süresi dolmuş olabilir.");
          return;
        }

        setFormData(result.data);
        setCompanyName(result.data.companyName);
        setForm({
          customerName: result.data.customerName,
          customerPhone: result.data.customerPhone,
          address: result.data.address,
          accessNote: result.data.accessNote,
          deviceCategory: result.data.deviceCategory,
          brand: result.data.brand,
          model: result.data.model,
          issueDescription: result.data.issueDescription,
          warrantyStatus: result.data.warrantyStatus,
          urgency: result.data.urgency,
          preferredTime: result.data.preferredTime,
          customerNote: result.data.customerNote,
          beforePhotos: result.data.beforePhotos,
        });
      } catch (loadError) {
        console.warn("Form bağlantısı doğrulanamadı.", loadError);
        setError("Form yüklenirken bir sorun oluştu.");
      } finally {
        setLoading(false);
      }
    }

    void load();
  }, [params.token]);

  function updateField<K extends keyof FormState>(field: K, value: FormState[K]) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function addCustomerPhotos(photos: ServicePhoto[]) {
    setForm((current) => ({ ...current, beforePhotos: [...current.beforePhotos, ...photos] }));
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

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!formData || isSubmitting) return;

    if (!form.customerName.trim() || !form.customerPhone.trim()) {
      setError("Ad soyad ve telefon bilgisi zorunlu.");
      return;
    }

    try {
      setError("");
      setIsSubmitting(true);
      const result = await submitPublicFormByToken(params.token, {
        customerName: form.customerName,
        customerPhone: form.customerPhone,
        address: form.address,
        accessNote: form.accessNote,
        deviceCategory: form.deviceCategory,
        brand: form.brand,
        model: form.model,
        issueDescription: form.issueDescription,
        warrantyStatus: form.warrantyStatus,
        urgency: form.urgency,
        preferredTime: form.preferredTime,
        customerNote: form.customerNote,
        beforePhotos: form.beforePhotos,
      });

      if (!result.data?.success) {
        setError(result.error || "Bilgiler gönderilirken bir sorun oluştu.");
        setIsSubmitting(false);
        return;
      }

      setSubmitted(true);
    } catch (submitError) {
      console.warn("Form kaydedilemedi.", submitError);
      setError("Bilgiler gönderilirken bir sorun oluştu.");
    } finally {
      setIsSubmitting(false);
    }
  }

  if (loading) {
    return (
      <PublicShell>
        <EmptyState title="Form yükleniyor..." description="Lütfen kısa bir an bekleyin." />
      </PublicShell>
    );
  }

  if (error || !formData) {
    return (
      <PublicShell>
        <EmptyState
          title="Form bulunamadı"
          description={error || "Form bağlantısı geçersiz veya süresi dolmuş olabilir."}
        />
      </PublicShell>
    );
  }

  if (submitted) {
    return (
      <PublicShell>
        <div className="rounded-lg border border-[var(--line)] bg-white p-6 shadow-sm">
          <p className="text-sm font-bold text-[var(--accent)]">{companyName}</p>
          <h1 className="mt-3 text-2xl font-bold">Bilgileriniz alındı.</h1>
          <p className="mt-3 text-sm leading-6 text-[var(--foreground)]">
            Servis ekibi gitmeden önce hazırlık yapacak.
          </p>
          <p className="mt-2 text-sm leading-6 text-[var(--ink-muted)]">
            Eksik bir şey olursa işletme sizinle WhatsApp üzerinden iletişime geçebilir.
          </p>
        </div>
      </PublicShell>
    );
  }

  return (
    <PublicShell>
      <header className="mb-5">
        <p className="text-sm font-bold text-[var(--accent)]">{companyName}</p>
        <h1 className="mt-2 text-2xl font-bold">{formData.jobTitle}</h1>
        {formData.serviceType ? <p className="mt-1 text-sm font-semibold text-[var(--ink-muted)]">{formData.serviceType}</p> : null}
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
              <select className={fieldClassName} value={form.warrantyStatus} onChange={(event) => updateField("warrantyStatus", event.target.value as WarrantyStatus)}>
                <option value="unknown">Bilmiyorum</option>
                <option value="yes">Garantili</option>
                <option value="no">Garanti dışı</option>
              </select>
            </label>
            <label className="block text-sm font-bold text-[var(--foreground)]">
              Aciliyet
              <select className={fieldClassName} value={form.urgency} onChange={(event) => updateField("urgency", event.target.value as Urgency)}>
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

        <button type="submit" disabled={isSubmitting} className="min-h-12 w-full rounded-md bg-[var(--accent)] px-4 py-3 text-sm font-bold text-white shadow-sm disabled:opacity-60">
          {isSubmitting ? "Gönderiliyor..." : "Bilgileri Gönder"}
        </button>
      </form>
    </PublicShell>
  );
}

const fieldClassName = "mt-2 min-h-12 w-full rounded-md border border-[var(--line)] bg-white px-3 py-3 text-base outline-none focus:border-[var(--accent)] sm:text-sm";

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
        <textarea className={fieldClassName} rows={3} value={value} onChange={(event) => onChange(event.target.value)} />
      ) : (
        <input className={fieldClassName} value={value} onChange={(event) => onChange(event.target.value)} />
      )}
    </label>
  );
}
