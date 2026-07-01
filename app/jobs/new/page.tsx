"use client";

import { FormEvent, Suspense, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AppShell } from "@/components/AppShell";
import { EmptyState } from "@/components/EmptyState";
import { PageHeader } from "@/components/PageHeader";
import { SectionCard } from "@/components/SectionCard";
import { UpgradePrompt } from "@/components/UpgradePrompt";
import { decideInitialStatus, getDefaultPartChecklist, getDefaultToolChecklist } from "@/lib/job-defaults";
import {
  createChecklistFromTemplate,
  getServiceTemplateById,
  serviceTemplates,
} from "@/lib/service-templates";
import { makeId } from "@/lib/data/id";
import { canCreateJob, getCurrentPlan, getUsageStats } from "@/lib/plans";
import { useUstaDefteriStore } from "@/lib/use-usta-defteri-store";
import type { ChecklistItem, Urgency, WarrantyStatus } from "@/lib/types";

export default function NewJobPage() {
  return (
    <Suspense fallback={null}>
      <NewJobForm />
    </Suspense>
  );
}

function NewJobForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const prefilledCustomerId = searchParams.get("customerId") ?? "";
  const { data, isReady, addServiceJob, getCustomerById } = useUstaDefteriStore();
  const customers = data?.customers ?? [];
  const plan = getCurrentPlan(data?.companySettings);
  const usage = getUsageStats(customers, data?.serviceJobs ?? []);
  const jobLimitReached = isReady && !canCreateJob(plan, usage);
  const [message, setMessage] = useState("");
  const [toolChecklist, setToolChecklist] = useState<ChecklistItem[]>([]);
  const [partChecklist, setPartChecklist] = useState<ChecklistItem[]>([]);
  const [form, setForm] = useState({
    customerId: "",
    templateId: "",
    title: "",
    serviceType: "",
    deviceCategory: "",
    brand: "",
    model: "",
    issueDescription: "",
    address: "",
    accessNote: "",
    warrantyStatus: "unknown" as WarrantyStatus,
    urgency: "normal" as Urgency,
    preferredTime: "",
  });

  const selectedTemplate = useMemo(
    () => getServiceTemplateById(form.templateId),
    [form.templateId]
  );

  useEffect(() => {
    if (form.customerId) return;
    const prefilled = prefilledCustomerId && getCustomerById(prefilledCustomerId);
    if (prefilled) {
      handleCustomerChange(prefilled.id);
    } else if (customers[0]) {
      setForm((current) => ({ ...current, customerId: customers[0].id }));
    }
  }, [customers, form.customerId, prefilledCustomerId]);

  useEffect(() => {
    const primaryTemplateId = data?.companySettings.primaryTemplateId;
    if (!form.templateId && primaryTemplateId) {
      handleTemplateChange(primaryTemplateId);
    }
  }, [data?.companySettings.primaryTemplateId, form.templateId]);

  function updateField<K extends keyof typeof form>(field: K, value: (typeof form)[K]) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function handleTemplateChange(templateId: string) {
    const template = getServiceTemplateById(templateId);
    setForm((current) => ({
      ...current,
      templateId,
      serviceType: template?.name ?? current.serviceType,
      deviceCategory: template?.deviceCategory ?? current.deviceCategory,
    }));

    if (template) {
      setToolChecklist(createChecklistFromTemplate(template, "tools"));
      setPartChecklist(createChecklistFromTemplate(template, "parts"));
    } else {
      setToolChecklist([]);
      setPartChecklist([]);
    }
  }

  function handleCustomerChange(customerId: string) {
    const customer = getCustomerById(customerId);
    setForm((current) => ({
      ...current,
      customerId,
      address: current.address || customer?.address || "",
    }));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (jobLimitReached) {
      setMessage("Bu ayki iş oluşturma limitine ulaştınız.");
      return;
    }

    if (
      !form.customerId ||
      !form.title.trim() ||
      !form.serviceType.trim() ||
      !form.issueDescription.trim()
    ) {
      setMessage("Eksik alanları kontrol edin.");
      return;
    }

    const now = new Date().toISOString();
    const jobId = makeId("job");
    const status = decideInitialStatus(form);
    const template = getServiceTemplateById(form.templateId);

    addServiceJob({
      id: jobId,
      customerId: form.customerId,
      templateId: template?.id,
      templateName: template?.name,
      title: form.title.trim(),
      serviceType: form.serviceType.trim(),
      deviceCategory: form.deviceCategory.trim(),
      brand: form.brand.trim(),
      model: form.model.trim(),
      issueDescription: form.issueDescription.trim(),
      address: form.address.trim(),
      accessNote: form.accessNote.trim(),
      warrantyStatus: form.warrantyStatus,
      urgency: form.urgency,
      preferredTime: form.preferredTime.trim(),
      status,
      beforePhotos: [],
      afterPhotos: [],
      toolChecklist:
        toolChecklist.length > 0
          ? toolChecklist
          : getDefaultToolChecklist(form.serviceType, form.deviceCategory),
      partChecklist:
        partChecklist.length > 0
          ? partChecklist
          : getDefaultPartChecklist(form.serviceType, form.deviceCategory),
      workPerformed: "",
      usedParts: "",
      paymentStatus: "pending",
      paymentAmount: 0,
      customerApproval: false,
      customerNote: "",
      createdAt: now,
      updatedAt: now,
    });

    setMessage("İş oluşturuldu.");
    router.push(`/jobs/${jobId}`);
  }

  return (
    <AppShell>
      <PageHeader
        title="Yeni Servis İşi"
        description="WhatsApp görüşmesinden gelen bilgileri düzenli bir servis kaydına çevir."
      />

      {!isReady ? (
        <EmptyState title="Yükleniyor" description="Servis defteri hazırlanıyor." />
      ) : customers.length === 0 ? (
        <EmptyState
          title="Önce müşteri oluştur"
          description="Servis işi açmak için kayıtlı bir müşteri gerekir."
        />
      ) : (
        <form className="space-y-4" onSubmit={handleSubmit}>
          {jobLimitReached ? (
            <UpgradePrompt
              title="Bu ayki iş oluşturma limitine ulaştınız."
              description="Daha fazla servis işi açmak için paketinizi yükseltebilirsiniz."
              recommendedPlanId="pro"
            />
          ) : null}
          <SectionCard title="Servis Şablonu">
            <label className="block text-sm font-bold text-[var(--foreground)]">
              Şablon Seç
              <select
                className={fieldClassName}
                value={form.templateId}
                onChange={(event) => handleTemplateChange(event.target.value)}
              >
                <option value="">Şablonsuz başla</option>
                {serviceTemplates.map((template) => (
                  <option key={template.id} value={template.id}>
                    {template.name}
                  </option>
                ))}
              </select>
            </label>
            {selectedTemplate ? (
              <div className="mt-4 rounded-md border border-[var(--line)] bg-[var(--surface-muted)] p-3">
                <h3 className="text-sm font-bold">Bu şablonla önerilen hazırlıklar</h3>
                <p className="mt-1 text-xs leading-5 text-[var(--ink-muted)]">
                  {selectedTemplate.description}
                </p>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  <PreviewList title="Takımlar" items={selectedTemplate.suggestedTools.slice(0, 4)} />
                  <PreviewList title="Parçalar" items={selectedTemplate.suggestedParts.slice(0, 4)} />
                </div>
              </div>
            ) : null}
          </SectionCard>

          <SectionCard title="Temel Bilgiler">
            <div className="space-y-4">
              <label className="block text-sm font-bold text-[var(--foreground)]">
                Müşteri <span className="text-[var(--danger)]">*</span>
                <select
                  className={fieldClassName}
                  value={form.customerId}
                  onChange={(event) => handleCustomerChange(event.target.value)}
                >
                  {customers.map((customer) => (
                    <option key={customer.id} value={customer.id}>
                      {customer.name} - {customer.phone}
                    </option>
                  ))}
                </select>
                {prefilledCustomerId && form.customerId === prefilledCustomerId ? (
                  <span className="mt-1 block text-xs font-normal text-[var(--ink-muted)]">
                    Müşteri detayından geldiğiniz için müşteri otomatik seçildi.
                  </span>
                ) : null}
              </label>
              <Field label="İş Başlığı" placeholder="Örn. Kombi sıcak su arızası" value={form.title} required onChange={(value) => updateField("title", value)} />
              <Field label="Servis Tipi" placeholder="Klima bakım, kombi arıza..." value={form.serviceType} required onChange={(value) => updateField("serviceType", value)} />
              <Field label="Cihaz Kategorisi" placeholder="Klima, kombi, beyaz eşya..." value={form.deviceCategory} onChange={(value) => updateField("deviceCategory", value)} />
              <div className="grid grid-cols-2 gap-3">
                <Field label="Marka" placeholder="Bosch" value={form.brand} onChange={(value) => updateField("brand", value)} />
                <Field label="Model" placeholder="Serie 4" value={form.model} onChange={(value) => updateField("model", value)} />
              </div>
              <Field label="Sorun Açıklaması" placeholder="Müşterinin anlattığı arıza" value={form.issueDescription} required textarea onChange={(value) => updateField("issueDescription", value)} />
            </div>
          </SectionCard>

          <SectionCard title="Gitmeden Bil">
            <div className="space-y-4">
              <Field label="Adres" placeholder="Servis adresi" value={form.address} textarea onChange={(value) => updateField("address", value)} />
              <Field label="Erişim Notu" placeholder="Kapı kodu, güvenlik, park bilgisi" value={form.accessNote} textarea onChange={(value) => updateField("accessNote", value)} />
              <Field label="Tercih Edilen Saat" placeholder="Bugün 14:00 - 16:00" value={form.preferredTime} onChange={(value) => updateField("preferredTime", value)} />
              <div className="grid grid-cols-2 gap-3">
                <label className="block text-sm font-bold text-[var(--foreground)]">
                  Garanti
                  <select className={fieldClassName} value={form.warrantyStatus} onChange={(event) => updateField("warrantyStatus", event.target.value as WarrantyStatus)}>
                    <option value="unknown">Bilinmiyor</option>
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
            </div>
          </SectionCard>

          {message ? <p className="text-sm font-bold text-[var(--accent-dark)]">{message}</p> : null}
          <button type="submit" disabled={jobLimitReached} className="inline-flex min-h-11 w-full items-center justify-center rounded-md border border-[var(--accent-dark)] bg-[var(--accent-dark)] px-4 py-2 text-center text-sm font-bold text-white shadow-sm disabled:opacity-60">
            İş Oluştur
          </button>
        </form>
      )}
    </AppShell>
  );
}

const fieldClassName =
  "mt-2 min-h-12 w-full rounded-md border border-[var(--line)] bg-white px-3 py-3 text-base outline-none focus:border-[var(--accent)] sm:text-sm";

function PreviewList({ title, items }: { title: string; items: string[] }) {
  return (
    <div>
      <p className="text-xs font-bold uppercase tracking-[0.1em] text-[var(--ink-muted)]">{title}</p>
      <ul className="mt-2 list-inside list-disc space-y-1 text-sm">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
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
  return (
    <label className="block text-sm font-bold text-[var(--foreground)]">
      {label}
      {required ? <span className="text-[var(--danger)]"> *</span> : null}
      {textarea ? (
        <textarea className={fieldClassName} placeholder={placeholder} rows={3} value={value} onChange={(event) => onChange(event.target.value)} />
      ) : (
        <input className={fieldClassName} placeholder={placeholder} value={value} onChange={(event) => onChange(event.target.value)} />
      )}
    </label>
  );
}
