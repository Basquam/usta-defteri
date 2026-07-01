"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { AppShell } from "@/components/AppShell";
import { EmptyState } from "@/components/EmptyState";
import { PageHeader } from "@/components/PageHeader";
import { PhotoUploader } from "@/components/PhotoUploader";
import { PrimaryButton } from "@/components/PrimaryButton";
import { SectionCard } from "@/components/SectionCard";
import { StatusBadge } from "@/components/StatusBadge";
import { UpgradePrompt } from "@/components/UpgradePrompt";
import { getActiveDataMode } from "@/lib/data/repository";
import {
  getChecklistProgress,
  getJobReadinessState,
  getNextRecommendedAction,
  readinessLabels,
  readinessStyles,
} from "@/lib/job-workflow";
import { paymentLabels, statusLabels, warrantyLabels } from "@/lib/labels";
import {
  addMonthsToDate,
  formatReminderDate,
  getSuggestedMaintenanceMonths,
  reminderStatusLabels,
} from "@/lib/reminders";
import {
  getPreServiceQuestions,
  getServiceTemplateById,
  getTemplateForServiceType,
  mergeChecklistWithoutDuplicates,
} from "@/lib/service-templates";
import { makeId } from "@/lib/data/id";
import { getPhotoImageSource } from "@/lib/photos";
import { canAddPhotoToJob, getCurrentPlan } from "@/lib/plans";
import type { ChecklistItem, Customer, FormShareToken, PaymentStatus, ReminderStatus, ServiceJob, ServiceJobStatus, ServicePhoto } from "@/lib/types";
import { useUstaDefteriStore } from "@/lib/use-usta-defteri-store";
import {
  missingInfoRequestLink,
  paymentReminderLink,
  preServiceFormLink,
  reportReadyLink,
  reportUrlMessageLink,
  serviceConfirmationLink,
} from "@/lib/whatsapp";

const statusOptions: ServiceJobStatus[] = [
  "new",
  "info_missing",
  "ready_to_go",
  "in_progress",
  "completed",
  "payment_pending",
  "closed",
];

const paymentOptions: PaymentStatus[] = ["not_required", "pending", "paid", "partial"];

export default function JobDetailPage() {
  const params = useParams<{ id: string }>();
  const {
    data,
    isReady,
    savedAt,
    error,
    getCustomerById,
    getJobById,
    updateServiceJob,
    addJobPhoto,
    createFormShareToken,
    deleteJobPhoto,
    getFormShareTokensForJob,
    revokeFormShareToken,
  } = useUstaDefteriStore();
  const [toolLabel, setToolLabel] = useState("");
  const [partLabel, setPartLabel] = useState("");
  const [formUrl, setFormUrl] = useState("");
  const [formTokens, setFormTokens] = useState<FormShareToken[]>([]);
  const [reportUrl, setReportUrl] = useState("");
  const [copyMessage, setCopyMessage] = useState("");
  const [templateMessage, setTemplateMessage] = useState("");
  const [maintenanceMessage, setMaintenanceMessage] = useState("");
  const [photoMessage, setPhotoMessage] = useState("");
  const [uploadingPhotoType, setUploadingPhotoType] = useState<"before" | "after" | "">("");
  const isSupabaseMode = getActiveDataMode() === "supabase";

  const job = getJobById(params.id);
  const customer = job ? getCustomerById(job.customerId) ?? createFallbackCustomer(job.customerId) : undefined;
  const settings = data?.companySettings;
  const plan = getCurrentPlan(settings);
  const canUseMaintenanceReminders = plan.canUseMaintenanceReminders;
  const serviceTemplate = job
    ? getServiceTemplateById(job.templateId) ??
      getTemplateForServiceType(job.serviceType, job.deviceCategory)
    : undefined;
  const preServiceQuestions = getPreServiceQuestions(serviceTemplate?.id);
  const readiness = job ? getJobReadinessState(job, customer) : "missing_info";

  useEffect(() => {
    if (typeof window !== "undefined") {
      setReportUrl(`${window.location.origin}/reports/${params.id}`);
    }
  }, [params.id]);

  useEffect(() => {
    if (!job) return;
    getFormShareTokensForJob(job.id).then((tokens) => {
      setFormTokens(tokens);
      const active = tokens.find(isUsableToken);
      if (active && typeof window !== "undefined") {
        setFormUrl(`${window.location.origin}/form/t/${active.token}`);
      }
    });
  }, [job?.id]);

  const whatsappHref = useMemo(() => {
    if (!job || !customer) return "#";
    return job.status === "info_missing"
      ? missingInfoRequestLink(customer, job)
      : serviceConfirmationLink(customer, job);
  }, [customer, job]);

  if (!isReady) {
    return (
      <AppShell>
        <EmptyState title="Yükleniyor" description="Servis kaydı hazırlanıyor." />
      </AppShell>
    );
  }

  if (!job || !customer || !settings) {
    return (
      <AppShell>
        <EmptyState title="İş bulunamadı" description="Bu servis kaydı yerel defterde yok." />
      </AppShell>
    );
  }

  function patch(updates: Partial<ServiceJob>) {
    updateServiceJob(job!.id, updates);
  }

  async function copyFormLink() {
    if (!formUrl) return;
    await navigator.clipboard.writeText(formUrl);
    setCopyMessage("Link kopyalandı");
  }

  async function createSecureFormLink() {
    const token = await createFormShareToken(job!.id);
    const nextUrl = `${window.location.origin}/form/t/${token.token}`;
    setFormUrl(nextUrl);
    setFormTokens((current) => [token, ...current]);
    setCopyMessage("Güvenli form bağlantısı oluşturuldu.");
  }

  async function copyTokenLink(token: FormShareToken) {
    const url = `${window.location.origin}/form/t/${token.token}`;
    await navigator.clipboard.writeText(url);
    setCopyMessage("Link kopyalandı");
  }

  async function revokeToken(tokenId: string) {
    await revokeFormShareToken(tokenId);
    const nextTokens = formTokens.map((token) =>
      token.id === tokenId ? { ...token, status: "revoked" as const } : token
    );
    setFormTokens(nextTokens);
    if (!nextTokens.find(isUsableToken)) {
      setFormUrl("");
    }
  }

  function toggleChecklist(kind: "toolChecklist" | "partChecklist", itemId: string) {
    patch({
      [kind]: job![kind].map((item) =>
        item.id === itemId ? { ...item, checked: !item.checked } : item
      ),
    });
  }

  function addChecklistItem(
    event: FormEvent<HTMLFormElement>,
    kind: "toolChecklist" | "partChecklist"
  ) {
    event.preventDefault();
    const label = kind === "toolChecklist" ? toolLabel.trim() : partLabel.trim();
    if (!label) return;

    const nextItem: ChecklistItem = {
      id: makeId(kind === "toolChecklist" ? "tool" : "part"),
      label,
      checked: false,
    };
    patch({ [kind]: [...job![kind], nextItem] });

    if (kind === "toolChecklist") {
      setToolLabel("");
    } else {
      setPartLabel("");
    }
  }

  function addPhotos(kind: "beforePhotos" | "afterPhotos", photos: ServicePhoto[]) {
    if (!canAddPhotoToJob(plan, job!, photos.length)) {
      setPhotoMessage("Bu pakette iş başına fotoğraf limitine ulaştınız. Servis Pro paketini inceleyebilirsiniz.");
      return;
    }
    setPhotoMessage("");
    patch({ [kind]: [...job![kind], ...photos] });
  }

  async function uploadPhotos(kind: "beforePhotos" | "afterPhotos", files: File[]) {
    if (!canAddPhotoToJob(plan, job!, files.length)) {
      setPhotoMessage("Bu pakette iş başına fotoğraf limitine ulaştınız. Servis Pro paketini inceleyebilirsiniz.");
      return;
    }
    setPhotoMessage("");
    const photoType = kind === "beforePhotos" ? "before" : "after";
    setUploadingPhotoType(photoType);
    try {
      for (const file of files) {
        await addJobPhoto(job!.id, photoType, file, "business");
      }
    } finally {
      setUploadingPhotoType("");
    }
  }

  function deletePhoto(kind: "beforePhotos" | "afterPhotos", photoIdOrIndex: string | number) {
    if (isSupabaseMode && typeof photoIdOrIndex === "string") {
      void deleteJobPhoto(job!.id, photoIdOrIndex);
      return;
    }

    patch({
      [kind]: job![kind].filter((photo, index) =>
        typeof photoIdOrIndex === "number"
          ? index !== photoIdOrIndex
          : typeof photo === "string" || photo.id !== photoIdOrIndex
      ),
    });
  }

  function completeChecklistFromTemplate() {
    if (!serviceTemplate) return;

    const tools = mergeChecklistWithoutDuplicates(
      job!.toolChecklist,
      serviceTemplate.suggestedTools,
      "tool"
    );
    const parts = mergeChecklistWithoutDuplicates(
      job!.partChecklist,
      serviceTemplate.suggestedParts,
      "part"
    );

    patch({
      templateId: serviceTemplate.id,
      templateName: serviceTemplate.name,
      toolChecklist: tools.items,
      partChecklist: parts.items,
    });

    setTemplateMessage(
      tools.addedCount + parts.addedCount > 0
        ? "Eksik öneriler servis çantasına eklendi."
        : "Servis çantasında eksik öneri yok."
    );
  }

  function handleNextStep() {
    if (readiness === "ready_to_go") {
      patch({ status: "in_progress" });
    }

    if (readiness === "in_service") {
      patch({ status: "completed" });
    }
  }

  function saveNextService(months?: number) {
    if (!canUseMaintenanceReminders) {
      setMaintenanceMessage("Bu özellik Servis Pro paketinde.");
      return;
    }
    const nextDate = months ? addMonthsToDate(new Date(), months) : job!.nextServiceDate;
    if (!nextDate) {
      setMaintenanceMessage("Lütfen bir tarih seçin.");
      return;
    }

    patch({
      nextServiceDate: nextDate,
      reminderStatus: job!.reminderStatus === "done" ? "scheduled" : job!.reminderStatus ?? "scheduled",
    });
    setMaintenanceMessage("Bakım hatırlatması kaydedildi.");
  }

  return (
    <AppShell>
      <PageHeader
        title={job.title}
        description={`${customer.name} için ${job.serviceType} kaydı.`}
      />

      <div className="mb-5 grid grid-cols-2 gap-2">
        {customer.phone ? (
          <PrimaryButton href={`tel:${customer.phone.replace(/\s/g, "")}`} variant="secondary">
            Müşteriyi Ara
          </PrimaryButton>
        ) : (
          <button
            type="button"
            disabled
            className="inline-flex min-h-11 items-center justify-center rounded-md border border-[var(--line)] bg-white px-4 py-2 text-center text-sm font-bold text-[var(--ink-muted)] shadow-sm opacity-70"
          >
            Telefon numarası yok
          </button>
        )}
        <PrimaryButton href={whatsappHref}>WhatsApp Mesajı Hazırla</PrimaryButton>
        <PrimaryButton href={missingInfoRequestLink(customer, job)} variant="outline">
          Gitmeden Kontrol Et
        </PrimaryButton>
        <PrimaryButton href={reportReadyLink(customer, job, settings)} variant="outline">
          Servis Raporu Hazırla
        </PrimaryButton>
      </div>

      {savedAt ? (
        <p className="mb-4 rounded-md bg-emerald-50 px-3 py-2 text-sm font-bold text-emerald-800">
          Kaydedildi.
        </p>
      ) : null}
      {error ? (
        <p className="mb-4 rounded-md bg-red-50 px-3 py-2 text-sm font-bold text-[var(--danger)]">
          {error}
        </p>
      ) : null}

      <nav className="mb-4 flex gap-2 overflow-x-auto pb-1">
        {[
          ["#is-bilgisi", "İş Bilgisi"],
          ["#gitmeden-bil", "Gitmeden Bil"],
          ["#servis-cantasi", "Servis Çantası"],
          ["#servis-kaniti", "Servis Kanıtı"],
          ["#rapor", "Rapor"],
        ].map(([href, label]) => (
          <a
            key={href}
            href={href}
            className="shrink-0 rounded-md border border-[var(--line)] bg-white px-3 py-2 text-xs font-bold text-[var(--accent-dark)]"
          >
            {label}
          </a>
        ))}
      </nav>

      <section className="mb-4 rounded-lg border border-[var(--line)] bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-sm font-bold text-[var(--ink-muted)]">Sıradaki Adım</p>
          <span className={`rounded px-2.5 py-1 text-xs font-bold ${readinessStyles[readiness]}`}>
            {readinessLabels[readiness]}
          </span>
        </div>
        <h2 className="mt-2 text-lg font-bold">{getNextRecommendedAction(job, customer)}</h2>
        <p className="mt-2 text-sm leading-6 text-[var(--ink-muted)]">
          {getNextStepDescription(readiness)}
        </p>
        <NextStepAction
          readiness={readiness}
          jobId={job.id}
          customer={customer}
          formUrl={formUrl}
          reportUrl={reportUrl}
          paymentHref={paymentReminderLink(customer, job, settings)}
          onClick={handleNextStep}
        />
      </section>

      <div className="space-y-4">
        <div id="is-bilgisi" className="scroll-mt-4">
        <SectionCard title="İş Bilgisi" eyebrow="01">
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              <StatusBadge type="status" value={job.status} />
              <StatusBadge type="urgency" value={job.urgency} />
            </div>
            <label className="block text-sm font-bold text-[var(--foreground)]">
              Durum
              <select
                className={fieldClassName}
                value={job.status}
                onChange={(event) => patch({ status: event.target.value as ServiceJobStatus })}
              >
                {statusOptions.map((status) => (
                  <option key={status} value={status}>
                    {statusLabels[status]}
                  </option>
                ))}
              </select>
            </label>
            <InfoRow label="Müşteri" value={customer.name} />
            <InfoRow label="Telefon" value={customer.phone} />
            <InfoRow label="Servis Tipi" value={job.serviceType} />
            <InfoRow label="Cihaz" value={`${job.deviceCategory} / ${job.brand} ${job.model}`} />
            <InfoRow label="Tercih Edilen Saat" value={job.preferredTime || "Belirtilmedi"} />
          </div>
        </SectionCard>
        </div>

        <div id="gitmeden-bil" className="scroll-mt-4">
        <SectionCard title="Gitmeden Bil" eyebrow="02">
          <div className="space-y-4">
            <p className="rounded-md bg-[var(--surface-muted)] p-3 text-sm leading-6 text-[var(--ink-muted)]">
              Bu alan, servise eksik bilgiyle gitmeyi azaltır.
            </p>
            <InfoRow label="Sorun" value={job.issueDescription} />
            <InfoRow label="Adres" value={job.address || "Adres bekleniyor"} />
            <InfoRow label="Erişim Notu" value={job.accessNote || "Not yok"} />
            <InfoRow label="Garanti" value={warrantyLabels[job.warrantyStatus]} />
            <InfoRow label="Müşteri Notu" value={job.customerNote || "Not yok"} />
            <div className="rounded-lg border border-[var(--line)] bg-[var(--surface-muted)] p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-base font-bold">Müşteri Bilgi Formu</h3>
                  <p className="mt-1 text-sm leading-5 text-[var(--ink-muted)]">Güvenli form bağlantısı 7 gün geçerli olur.</p>
                </div>
                <button
                  type="button"
                  onClick={createSecureFormLink}
                  className="shrink-0 rounded-md border border-[var(--accent)] bg-white px-3 py-2 text-xs font-bold text-[var(--accent-dark)]"
                >
                  Güvenli Form Linki Oluştur
                </button>
              </div>
              {formUrl ? (
                <>
                  <p className="mt-3 break-all rounded-md bg-white p-3 text-xs leading-5 text-[var(--ink-muted)]">{formUrl}</p>
                  <div className="mt-3 grid gap-2 sm:grid-cols-2">
                    <button type="button" onClick={copyFormLink} className="min-h-11 rounded-md border border-[var(--line)] bg-white px-4 py-2 text-sm font-bold text-[var(--accent-dark)]">
                      Linki Kopyala
                    </button>
                    <Link href={preServiceFormLink(customer, formUrl)} className="inline-flex min-h-11 items-center justify-center rounded-md border border-[var(--accent)] bg-[var(--accent)] px-4 py-2 text-center text-sm font-bold text-white">
                      WhatsApp ile Formu Gönder
                    </Link>
                  </div>
                </>
              ) : null}
              {formTokens.length ? (
                <div className="mt-4 space-y-2">
                  {formTokens.map((token) => {
                    const tokenUrl = typeof window !== "undefined" ? `${window.location.origin}/form/t/${token.token}` : `/form/t/${token.token}`;
                    return (
                      <div key={token.id} className="rounded-md border border-[var(--line)] bg-white p-3">
                        <div className="grid gap-1 text-xs text-[var(--ink-muted)]">
                          <span>Oluşturma: {formatDateText(token.createdAt)}</span>
                          <span>Bitiş: {token.expiresAt ? formatDateText(token.expiresAt) : "Süresiz"}</span>
                          <span>Durum: {tokenStatusLabel(token)}</span>
                        </div>
                        <div className="mt-3 grid gap-2 sm:grid-cols-2">
                          <button type="button" onClick={() => copyTokenLink(token)} className="rounded border border-[var(--line)] px-3 py-2 text-xs font-bold text-[var(--accent-dark)]">Linki Kopyala</button>
                          <button type="button" onClick={() => revokeToken(token.id)} className="rounded border border-[var(--line)] px-3 py-2 text-xs font-bold text-[var(--danger)]">Bağlantıyı İptal Et</button>
                        </div>
                        <p className="mt-2 break-all text-[10px] text-[var(--ink-muted)]">{tokenUrl}</p>
                      </div>
                    );
                  })}
                </div>
              ) : null}
              {copyMessage ? (
                <p className="mt-2 text-sm font-bold text-[var(--accent-dark)]">{copyMessage}</p>
              ) : null}
            </div>
          </div>
        </SectionCard>
        </div>

        <div id="servis-cantasi" className="scroll-mt-4">
        <SectionCard title="Servis Çantası" eyebrow="03">
          <p className="mb-4 rounded-md bg-[var(--surface-muted)] p-3 text-sm leading-6 text-[var(--ink-muted)]">
            İş tipine göre götürülecek takım ve parçaları önceden kontrol edin.
          </p>
          <div className="mb-4 rounded-lg border border-[var(--line)] bg-[var(--surface-muted)] p-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 className="text-base font-bold">
                  {serviceTemplate ? serviceTemplate.name : "Genel Teknik Servis"}
                </h3>
                <p className="mt-1 text-sm leading-5 text-[var(--ink-muted)]">
                  {serviceTemplate?.description ??
                    "Genel hazırlık soruları ve çanta önerileri kullanılır."}
                </p>
              </div>
              <button
                type="button"
                onClick={completeChecklistFromTemplate}
                className="min-h-11 rounded-md border border-[var(--accent)] bg-white px-4 py-2 text-sm font-bold text-[var(--accent-dark)]"
              >
                Şablondan Eksikleri Tamamla
              </button>
            </div>
            {templateMessage ? (
              <p className="mt-3 text-sm font-bold text-[var(--accent-dark)]">
                {templateMessage}
              </p>
            ) : null}
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Checklist
              title="Takım Listesi"
              items={job.toolChecklist}
              inputValue={toolLabel}
              onInputChange={setToolLabel}
              onToggle={(itemId) => toggleChecklist("toolChecklist", itemId)}
              onAdd={(event) => addChecklistItem(event, "toolChecklist")}
              placeholder="Yeni takım ekle"
            />
            <Checklist
              title="Parça Listesi"
              items={job.partChecklist}
              inputValue={partLabel}
              onInputChange={setPartLabel}
              onToggle={(itemId) => toggleChecklist("partChecklist", itemId)}
              onAdd={(event) => addChecklistItem(event, "partChecklist")}
              placeholder="Yeni parça ekle"
            />
          </div>
          <div className="mt-4 rounded-lg border border-[var(--line)] bg-white p-4">
            <h3 className="text-base font-bold">Gitmeden Sorulacaklar</h3>
            <ul className="mt-3 list-inside list-disc space-y-1 text-sm leading-6 text-[var(--foreground)]">
              {preServiceQuestions.map((question) => (
                <li key={question}>{question}</li>
              ))}
            </ul>
          </div>
        </SectionCard>
        </div>

        <div id="servis-kaniti" className="scroll-mt-4">
        <SectionCard title="Servis Kanıtı" eyebrow="04">
          <div className="space-y-5">
            <p className="rounded-md bg-[var(--surface-muted)] p-3 text-sm leading-6 text-[var(--ink-muted)]">
              İş sonrası fotoğraf, işlem ve müşteri onayı tek yerde kalsın.
            </p>
            {photoMessage ? (
              <UpgradePrompt
                title="Bu pakette iş başına fotoğraf limitine ulaştınız."
                description="Daha fazla servis kanıtı fotoğrafı için Servis Pro paketini inceleyebilirsiniz."
                recommendedPlanId="pro"
              />
            ) : null}
            <PhotoUploader
              title="Önce Fotoğrafları"
              photos={job.beforePhotos}
              uploadButtonLabel="Önce Fotoğraf Ekle"
              source="business"
              labelPrefix="Önce Fotoğraf"
              note="Demo sürümünde fotoğraflar bu cihazda saklanır."
              onAdd={(photos) => addPhotos("beforePhotos", photos)}
              onFilesSelected={isSupabaseMode ? (files) => uploadPhotos("beforePhotos", files) : undefined}
              onDelete={(photoIdOrIndex) => deletePhoto("beforePhotos", photoIdOrIndex)}
              isUploading={uploadingPhotoType === "before"}
            />
            <PhotoUploader
              title="Sonra Fotoğrafları"
              photos={job.afterPhotos}
              uploadButtonLabel="Sonra Fotoğraf Ekle"
              source="business"
              labelPrefix="Sonra Fotoğraf"
              note="Demo sürümünde fotoğraflar bu cihazda saklanır."
              onAdd={(photos) => addPhotos("afterPhotos", photos)}
              onFilesSelected={isSupabaseMode ? (files) => uploadPhotos("afterPhotos", files) : undefined}
              onDelete={(photoIdOrIndex) => deletePhoto("afterPhotos", photoIdOrIndex)}
              isUploading={uploadingPhotoType === "after"}
            />
            <EditableTextArea
              label="Yapılan İş"
              value={job.workPerformed}
              onChange={(value) => patch({ workPerformed: value })}
            />
            <EditableTextArea
              label="Kullanılan Parçalar"
              value={job.usedParts}
              onChange={(value) => patch({ usedParts: value })}
            />
            <label className="block text-sm font-bold text-[var(--foreground)]">
              Ödeme Durumu
              <select
                className={fieldClassName}
                value={job.paymentStatus}
                onChange={(event) => patch({ paymentStatus: event.target.value as PaymentStatus })}
              >
                {paymentOptions.map((status) => (
                  <option key={status} value={status}>
                    {paymentLabels[status]}
                  </option>
                ))}
              </select>
            </label>
            <label className="block text-sm font-bold text-[var(--foreground)]">
              Ödeme Tutarı
              <input
                className={fieldClassName}
                type="number"
                min="0"
                value={job.paymentAmount}
                onChange={(event) => patch({ paymentAmount: Number(event.target.value) })}
              />
            </label>
            <EditableTextArea
              label="Müşteri Notu"
              value={job.customerNote}
              onChange={(value) => patch({ customerNote: value })}
            />
            <label className="flex items-center gap-3 rounded-md border border-[var(--line)] bg-[var(--surface-muted)] p-3 text-sm font-bold">
              <input
                type="checkbox"
                checked={job.customerApproval}
                onChange={(event) => patch({ customerApproval: event.target.checked })}
                className="size-5"
              />
              Müşteri onayı alındı
            </label>
            {(job.paymentStatus === "pending" || job.paymentStatus === "partial") && (
              <PrimaryButton href={paymentReminderLink(customer, job, settings)} variant="outline">
                Ödeme Hatırlatması Gönder
              </PrimaryButton>
            )}
          </div>
        </SectionCard>
        </div>

        {canUseMaintenanceReminders && job.status === "completed" && !job.nextServiceDate ? (
          <section className="rounded-lg border border-[var(--line)] bg-white p-4 shadow-sm">
            <h2 className="text-lg font-bold">Sonraki bakım planlansın mı?</h2>
            <p className="mt-2 text-sm leading-6 text-[var(--ink-muted)]">
              Bu müşteri için sonraki bakım tarihi planlamak ister misiniz?
            </p>
            <div className="mt-4 grid grid-cols-2 gap-2">
              <button type="button" onClick={() => saveNextService(getSuggestedMaintenanceMonths(job))} className={smallActionButton}>
                {getSuggestedMaintenanceMonths(job)} ay sonra
              </button>
              <button type="button" onClick={() => setMaintenanceMessage("Daha sonra planlayabilirsiniz.")} className={smallActionButton}>
                Daha sonra
              </button>
            </div>
          </section>
        ) : null}

        <SectionCard title="Sonraki Bakım / Takip" eyebrow="05">
          {!canUseMaintenanceReminders ? (
            <UpgradePrompt
              title="Bakım Hatırlatıcı Servis Pro paketinde"
              description="Geçmiş müşterilerin bakım zamanını unutmayıp tekrar iş fırsatı yakalamak için Servis Pro'ya geçebilirsiniz."
              recommendedPlanId="pro"
            />
          ) : (
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-2">
              <button type="button" onClick={() => saveNextService(3)} className={smallActionButton}>
                3 Ay Sonra
              </button>
              <button type="button" onClick={() => saveNextService(6)} className={smallActionButton}>
                6 Ay Sonra
              </button>
              <button type="button" onClick={() => saveNextService(12)} className={smallActionButton}>
                1 Yıl Sonra
              </button>
            </div>
            <label className="block text-sm font-bold text-[var(--foreground)]">
              Özel Tarih
              <input
                type="date"
                className={fieldClassName}
                value={job.nextServiceDate ?? ""}
                onChange={(event) =>
                  patch({ nextServiceDate: event.target.value, reminderStatus: "scheduled" })
                }
              />
            </label>
            <EditableTextArea
              label="Bakım Notu"
              value={job.nextServiceNote ?? ""}
              onChange={(value) => patch({ nextServiceNote: value })}
            />
            <label className="block text-sm font-bold text-[var(--foreground)]">
              Hatırlatma Durumu
              <select
                className={fieldClassName}
                value={job.reminderStatus ?? "none"}
                onChange={(event) => patch({ reminderStatus: event.target.value as ReminderStatus })}
              >
                <option value="none">Yok</option>
                <option value="scheduled">Planlandı</option>
                <option value="sent">Gönderildi</option>
                <option value="done">Tamamlandı</option>
                <option value="ignored">Yok sayıldı</option>
              </select>
            </label>
            <button type="button" onClick={() => saveNextService()} className={nextButtonClass}>
              Özel Tarih Kaydet
            </button>
            {job.nextServiceDate ? (
              <p className="text-sm text-[var(--ink-muted)]">
                Planlanan bakım: {formatReminderDate(job.nextServiceDate)} ·{" "}
                {reminderStatusLabels[job.reminderStatus ?? "scheduled"]}
              </p>
            ) : null}
            {maintenanceMessage ? (
              <p className="text-sm font-bold text-[var(--accent-dark)]">{maintenanceMessage}</p>
            ) : null}
          </div>
          )}
        </SectionCard>

        <div id="rapor" className="scroll-mt-4">
        <SectionCard title="Rapor" eyebrow="06">
          <p className="mb-4 rounded-md bg-[var(--surface-muted)] p-3 text-sm leading-6 text-[var(--ink-muted)]">
            Müşteriye daha profesyonel görünmek için raporu WhatsApp'tan paylaşın.
          </p>
          <div className="mb-4 grid gap-2 sm:grid-cols-2">
            <Link
              href={`/reports/${job.id}`}
              className="inline-flex min-h-11 items-center justify-center rounded-md border border-[var(--accent)] bg-[var(--accent)] px-4 py-2 text-center text-sm font-bold text-white shadow-sm"
            >
              Tam Raporu Aç
            </Link>
            <Link
              href={reportUrlMessageLink(customer, reportUrl || `/reports/${job.id}`)}
              className="inline-flex min-h-11 items-center justify-center rounded-md border border-[var(--line)] bg-white px-4 py-2 text-center text-sm font-bold text-[var(--accent-dark)] shadow-sm"
            >
              Rapor Linkini WhatsApp'ta Gönder
            </Link>
          </div>
          <article className="rounded-lg border border-[var(--line)] bg-[var(--surface-muted)] p-4">
            <div className="border-b border-[var(--line)] pb-3">
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-[var(--accent)]">
                Servis Raporu Önizleme
              </p>
              <h3 className="mt-1 text-xl font-bold">{settings.companyName}</h3>
              <p className="mt-1 text-sm text-[var(--ink-muted)]">{settings.phone}</p>
            </div>
            <div className="mt-4 space-y-3">
              <InfoRow label="Müşteri" value={`${customer.name} - ${customer.phone}`} />
              <InfoRow label="Adres" value={job.address || "Adres bekleniyor"} />
              <InfoRow label="İş" value={`${job.title} / ${job.serviceType}`} />
              <InfoRow label="Sorun" value={job.issueDescription} />
              <InfoRow label="Yapılan İş" value={job.workPerformed || "Henüz yazılmadı"} />
              <InfoRow label="Kullanılan Parça" value={job.usedParts || "Yok"} />
              <InfoRow
                label="Önce/Sonra Fotoğraf"
                value={`${job.beforePhotos.length} / ${job.afterPhotos.length}`}
              />
              <ReportPhotoPreview beforePhotos={job.beforePhotos} afterPhotos={job.afterPhotos} />
              <InfoRow label="Müşteri Notu" value={job.customerNote || "Not yok"} />
              <InfoRow
                label="Ödeme"
                value={`${paymentLabels[job.paymentStatus]}${
                  job.paymentAmount ? ` - ${job.paymentAmount} TL` : ""
                }`}
              />
              <InfoRow
                label="Onay"
                value={job.customerApproval ? "Müşteri onayı alındı" : "Müşteri onayı bekliyor"}
              />
            </div>
            <p className="mt-5 border-t border-[var(--line)] pt-3 text-xs leading-5 text-[var(--ink-muted)]">
              {settings.reportFooterText}
            </p>
          </article>
        </SectionCard>
        </div>
      </div>
    </AppShell>
  );
}

const fieldClassName =
  "mt-2 w-full rounded-md border border-[var(--line)] bg-white px-3 py-3 text-sm outline-none focus:border-[var(--accent)]";

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs font-bold uppercase tracking-[0.12em] text-[var(--ink-muted)]">
        {label}
      </p>
      <p className="mt-1 text-sm leading-6 text-[var(--foreground)]">{value}</p>
    </div>
  );
}

function Checklist({
  title,
  items,
  inputValue,
  placeholder,
  onInputChange,
  onToggle,
  onAdd,
}: {
  title: string;
  items: ChecklistItem[];
  inputValue: string;
  placeholder: string;
  onInputChange: (value: string) => void;
  onToggle: (itemId: string) => void;
  onAdd: (event: FormEvent<HTMLFormElement>) => void;
}) {
  return (
    <div>
      <h3 className="mb-2 text-sm font-bold">{title}</h3>
      <div className="space-y-2">
        {items.map((item) => (
          <button
            type="button"
            key={item.id}
            onClick={() => onToggle(item.id)}
            className="flex w-full items-center gap-3 rounded-md border border-[var(--line)] bg-[var(--surface-muted)] p-3 text-left"
          >
            <span
              className={`grid size-5 shrink-0 place-items-center rounded border text-xs font-bold ${
                item.checked
                  ? "border-[var(--accent)] bg-[var(--accent)] text-white"
                  : "border-[var(--line)] bg-white text-transparent"
              }`}
            >
              ✓
            </span>
            <span className="text-sm font-semibold text-[var(--foreground)]">{item.label}</span>
          </button>
        ))}
      </div>
      <form className="mt-3 flex gap-2" onSubmit={onAdd}>
        <input
          className="min-w-0 flex-1 rounded-md border border-[var(--line)] bg-white px-3 py-2 text-sm outline-none focus:border-[var(--accent)]"
          placeholder={placeholder}
          value={inputValue}
          onChange={(event) => onInputChange(event.target.value)}
        />
        <button
          type="submit"
          className="rounded-md bg-[var(--accent-dark)] px-3 py-2 text-sm font-bold text-white"
        >
          Ekle
        </button>
      </form>
    </div>
  );
}

function EditableTextArea({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="block text-sm font-bold text-[var(--foreground)]">
      {label}
      <textarea
        className={fieldClassName}
        rows={3}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </label>
  );
}

function getNextStepDescription(readiness: ReturnType<typeof getJobReadinessState>) {
  const descriptions = {
    missing_info: "Bu iş için bazı bilgiler eksik.",
    bag_not_ready: "Servis çantasında kontrol edilmemiş hazırlıklar var.",
    ready_to_go: "Bu iş servise gitmeye hazır.",
    in_service: "Servis devam ediyor. İşlem kanıtını tamamla.",
    report_needed: "Servis tamamlandı. Raporu kontrol edip paylaşabilirsin.",
    payment_pending: "Bu iş için ödeme bekleniyor.",
    closed: "Bu iş kapandı.",
  };

  return descriptions[readiness];
}

function isUsableToken(token: FormShareToken) {
  return token.status === "active" && (!token.expiresAt || new Date(token.expiresAt).getTime() > Date.now());
}

function tokenStatusLabel(token: FormShareToken) {
  if (token.status === "active" && token.expiresAt && new Date(token.expiresAt).getTime() <= Date.now()) {
    return "Süresi doldu";
  }

  const labels: Record<FormShareToken["status"], string> = {
    active: "Aktif",
    used: "Kullanıldı",
    expired: "Süresi doldu",
    revoked: "İptal edildi",
  };
  return labels[token.status];
}

function createFallbackCustomer(id: string): Customer {
  return {
    id,
    name: "Müşteri bulunamadı",
    phone: "",
    address: "",
    note: "Bilgi yok",
    createdAt: new Date().toISOString(),
  };
}

function formatDateText(value: string) {
  return new Intl.DateTimeFormat("tr-TR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

function NextStepAction({
  readiness,
  jobId,
  customer,
  formUrl,
  reportUrl,
  paymentHref,
  onClick,
}: {
  readiness: ReturnType<typeof getJobReadinessState>;
  jobId: string;
  customer: Customer;
  formUrl: string;
  reportUrl: string;
  paymentHref: string;
  onClick: () => void;
}) {
  if (readiness === "missing_info") {
    if (!formUrl) {
      return (
        <>
          <p className="mt-4 text-sm font-bold text-[var(--ink-muted)]">
            Müşteriye form göndermek için önce güvenli bağlantı oluşturun.
          </p>
          <a href="#gitmeden-bil" className={`${nextButtonClass} mt-2`}>
            Güvenli Bağlantı Oluştur
          </a>
        </>
      );
    }
    return (
      <Link
        href={preServiceFormLink(customer, formUrl)}
        className={`${nextButtonClass} mt-4`}
      >
        Formu WhatsApp'tan Gönder
      </Link>
    );
  }

  if (readiness === "bag_not_ready") {
    return (
      <a href="#servis-cantasi" className={`${nextButtonClass} mt-4`}>
        Servis Çantasına Git
      </a>
    );
  }

  if (readiness === "ready_to_go") {
    return (
      <button type="button" onClick={onClick} className={`${nextButtonClass} mt-4`}>
        Servise Başla
      </button>
    );
  }

  if (readiness === "in_service") {
    return (
      <button type="button" onClick={onClick} className={`${nextButtonClass} mt-4`}>
        Servisi Tamamla
      </button>
    );
  }

  if (readiness === "payment_pending") {
    return (
      <Link href={paymentHref} className={`${nextButtonClass} mt-4`}>
        Ödeme Hatırlatması Gönder
      </Link>
    );
  }

  return (
    <Link href={`/reports/${jobId}`} className={`${nextButtonClass} mt-4`}>
      {readiness === "closed" ? "Raporu Gör" : "Tam Raporu Aç"}
    </Link>
  );
}

const nextButtonClass =
  "inline-flex min-h-11 w-full items-center justify-center rounded-md border border-[var(--accent)] bg-[var(--accent)] px-4 py-2 text-center text-sm font-bold text-white shadow-sm";
const smallActionButton =
  "inline-flex min-h-10 items-center justify-center rounded-md border border-[var(--line)] bg-white px-3 py-2 text-center text-sm font-bold text-[var(--accent-dark)]";

function ReportPhotoPreview({
  beforePhotos,
  afterPhotos,
}: {
  beforePhotos: ServiceJob["beforePhotos"];
  afterPhotos: ServiceJob["afterPhotos"];
}) {
  const photos = [...beforePhotos, ...afterPhotos];

  if (!photos.length) {
    return <p className="text-sm text-[var(--ink-muted)]">Fotoğraf eklenmedi.</p>;
  }

  return (
    <div className="grid grid-cols-3 gap-2">
      {photos.slice(0, 6).map((photo, index) => {
        const imageSource = typeof photo === "string" ? "" : getPhotoImageSource(photo);
        const label = typeof photo === "string" ? photo : photo.label;

        return (
          <div
            key={typeof photo === "string" ? `${photo}-${index}` : photo.id}
            className="flex aspect-[4/3] items-center justify-center overflow-hidden rounded border border-[var(--line)] bg-white text-center text-[10px] font-bold text-[var(--ink-muted)]"
          >
            {imageSource ? (
              <img src={imageSource} alt={label} className="h-full w-full object-cover" />
            ) : (
              <span className="p-1">{label}</span>
            )}
          </div>
        );
      })}
    </div>
  );
}
