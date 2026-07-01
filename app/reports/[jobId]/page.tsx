"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { EmptyState } from "@/components/EmptyState";
import { formatDate, formatDateTime } from "@/lib/format";
import { paymentLabels, statusLabels, urgencyLabels, warrantyLabels } from "@/lib/labels";
import { getPhotoImageSource, getPhotoLabel, isServicePhoto } from "@/lib/photos";
import { getCurrentPlan } from "@/lib/plans";
import { formatReminderDate } from "@/lib/reminders";
import type { ChecklistItem, Customer, ServicePhotoEntry } from "@/lib/types";
import { useUstaDefteriStore } from "@/lib/use-usta-defteri-store";

export default function ServiceReportPage() {
  const params = useParams<{ jobId: string }>();
  const { data, isReady, getJobById, getCustomerById } = useUstaDefteriStore();
  const job = getJobById(params.jobId);
  const customer = job ? getCustomerById(job.customerId) ?? createFallbackCustomer(job.customerId) : undefined;
  const settings = data?.companySettings;
  const plan = getCurrentPlan(settings);

  if (!isReady) {
    return (
      <ReportShell>
        <EmptyState title="Yükleniyor" description="Servis raporu hazırlanıyor." />
      </ReportShell>
    );
  }

  if (!job || !settings) {
    return (
      <ReportShell>
        <EmptyState title="Servis raporu bulunamadı." description="Rapor kaydı yerel defterde bulunamadı." />
      </ReportShell>
    );
  }

  const reportCustomer = customer ?? createFallbackCustomer(job.customerId);
  const checkedTools = job.toolChecklist.filter((item) => item.checked);
  const uncheckedTools = job.toolChecklist.filter((item) => !item.checked);
  const checkedParts = job.partChecklist.filter((item) => item.checked);
  const uncheckedParts = job.partChecklist.filter((item) => !item.checked);

  return (
    <ReportShell>
      <div className="print-hidden mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-end">
        <button
          type="button"
          onClick={() => window.print()}
          className="min-h-11 rounded-md bg-[var(--accent)] px-4 py-2 text-sm font-bold text-white shadow-sm"
        >
          PDF Olarak Kaydet / Yazdır
        </button>
        <Link
          href={`/jobs/${job.id}`}
          className="inline-flex min-h-11 items-center justify-center rounded-md border border-[var(--line)] bg-white px-4 py-2 text-sm font-bold text-[var(--accent-dark)]"
        >
          İş Detayına Dön
        </Link>
      </div>

      <article className="print-surface overflow-hidden break-words rounded-lg border border-[var(--line)] bg-white p-5 shadow-sm sm:p-8">
        <header className="print-section border-b border-[var(--line)] pb-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex items-start gap-4">
              {settings.logoUrl ? (
                <div className="grid size-16 place-items-center overflow-hidden rounded-md border border-[var(--line)] bg-white">
                  {/* Local-only MVP: this uses a plain img so user-saved logo URLs work without Next image config. */}
                  <img src={settings.logoUrl} alt={settings.companyName} className="max-h-full max-w-full object-contain" />
                </div>
              ) : (
                <div className="grid size-16 place-items-center rounded-md border border-[var(--line)] bg-[var(--surface-muted)] text-lg font-bold text-[var(--accent-dark)]">
                  UD
                </div>
              )}
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-[var(--accent)]">
                  {settings.companyName}
                </p>
                <h1 className="mt-1 text-3xl font-bold text-[var(--foreground)]">Servis Raporu</h1>
                <p className="mt-2 text-sm text-[var(--ink-muted)]">{settings.phone}</p>
              </div>
            </div>
            <div className="rounded-md border border-[var(--line)] bg-[var(--surface-muted)] p-3 text-sm sm:text-right">
              <p className="font-bold">{formatDate(new Date())}</p>
              <p className="mt-1 text-[var(--ink-muted)]">Kayıt: {formatDateTime(job.createdAt)}</p>
              <p className="mt-2 inline-flex rounded border border-[var(--line)] bg-white px-2 py-1 text-xs font-bold">
                {statusLabels[job.status]}
              </p>
            </div>
          </div>
        </header>

        <div className="mt-6 grid gap-4 lg:grid-cols-2">
          <ReportSection title="Müşteri Bilgileri">
            <ReportRow label="Ad Soyad" value={reportCustomer.name} />
            <ReportRow label="Telefon" value={reportCustomer.phone || "Telefon numarası yok"} />
            <ReportRow label="Adres" value={job.address || reportCustomer.address || "Belirtilmedi"} />
            <ReportRow label="Erişim Notu" value={job.accessNote || "Belirtilmedi"} />
          </ReportSection>

          <ReportSection title="Servis Bilgileri">
            <ReportRow label="İş Başlığı" value={job.title} />
            <ReportRow label="Servis Tipi" value={job.serviceType} />
            <ReportRow label="Cihaz / Kategori" value={job.deviceCategory || "Belirtilmedi"} />
            <ReportRow label="Marka" value={job.brand || "Belirtilmedi"} />
            <ReportRow label="Model" value={job.model || "Belirtilmedi"} />
            <ReportRow label="Garanti" value={warrantyLabels[job.warrantyStatus]} />
            <ReportRow label="Aciliyet" value={urgencyLabels[job.urgency]} />
            <ReportRow label="Tercih Edilen Zaman" value={job.preferredTime || "Belirtilmedi"} />
          </ReportSection>
        </div>

        <ReportSection title="Servis Öncesi Arıza Bilgisi">
          <ReportRow label="Sorun Açıklaması" value={job.issueDescription || "Belirtilmedi"} />
          <ReportRow label="Müşteri Notu" value={job.customerNote || "Not yok"} />
          <ReportRow
            label="Önce Fotoğrafları"
            value={
              job.beforePhotos.length
                ? job.beforePhotos
                    .map((photo, index) => getPhotoLabel(photo, `Önce Fotoğraf ${index + 1}`))
                    .join(", ")
                : "Fotoğraf eklenmedi."
            }
          />
        </ReportSection>

        <ReportSection title="Yapılan Servis İşlemi">
          <ReportRow label="Yapılan İş" value={job.workPerformed || "Henüz yazılmadı"} />
          <ReportRow label="Kullanılan Parçalar" value={job.usedParts || "Yok"} />
          <ChecklistSummary title="Takım Kontrolü" checked={checkedTools} unchecked={uncheckedTools} />
          <ChecklistSummary title="Parça Kontrolü" checked={checkedParts} unchecked={uncheckedParts} />
        </ReportSection>

        <ReportSection title="Fotoğraf Kanıtı" loose>
          <PhotoProof title="Önce" photos={job.beforePhotos} />
          <PhotoProof title="Sonra" photos={job.afterPhotos} />
        </ReportSection>

        <div className="grid gap-4 lg:grid-cols-2">
          <ReportSection title="Ödeme Bilgisi">
            <ReportRow label="Ödeme Durumu" value={paymentLabels[job.paymentStatus]} />
            <ReportRow
              label="Tutar"
              value={job.paymentAmount ? `${job.paymentAmount} TL` : "Tutar girilmedi"}
            />
            {job.paymentStatus === "partial" ? (
              <p className="rounded-md border border-[var(--line)] bg-[var(--surface-muted)] p-3 text-sm font-bold text-[var(--warning)]">
                Kısmi ödeme alındı. Kalan tutar işletme kaydına göre takip edilir.
              </p>
            ) : null}
          </ReportSection>

          <ReportSection title="Müşteri Onayı">
            <ReportRow
              label="Onay Durumu"
              value={job.customerApproval ? "Müşteri onayı alındı" : "Müşteri onayı bekleniyor"}
            />
            <ReportRow label="Müşteri Notu" value={job.customerNote || "Not yok"} />
            <div className="mt-4 grid grid-cols-2 gap-3">
              <SignatureBox label="Müşteri İmzası" />
              <SignatureBox label="Servis Yetkilisi" />
            </div>
          </ReportSection>
        </div>

        {job.nextServiceDate ? (
          <ReportSection title="Önerilen Sonraki Bakım">
            <ReportRow label="Tarih" value={formatReminderDate(job.nextServiceDate)} />
            <ReportRow label="Not" value={job.nextServiceNote || "Not eklenmedi"} />
          </ReportSection>
        ) : null}

        <footer className="print-section mt-6 border-t border-[var(--line)] pt-4 text-xs leading-5 text-[var(--ink-muted)]">
          <p>{settings.reportFooterText}</p>
          {plan.reportWatermark ? (
            <p className="mt-2 font-bold">Usta Defteri Demo ile oluşturuldu.</p>
          ) : null}
          <p className="mt-2 font-semibold">Bu rapor Usta Defteri üzerinden oluşturulmuştur.</p>
        </footer>
      </article>
    </ReportShell>
  );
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

function ReportShell({ children }: { children: React.ReactNode }) {
  return (
    <main className="print-page mx-auto min-h-dvh max-w-5xl overflow-x-hidden px-4 py-5 sm:px-6 sm:py-8">
      {children}
    </main>
  );
}

function ReportSection({
  title,
  children,
  loose,
}: {
  title: string;
  children: React.ReactNode;
  loose?: boolean;
}) {
  return (
    <section
      className={`${loose ? "print-section-loose" : "print-section"} mt-4 rounded-lg border border-[var(--line)] bg-white p-4`}
    >
      <h2 className="border-b border-[var(--line)] pb-2 text-base font-bold text-[var(--foreground)]">
        {title}
      </h2>
      <div className="mt-3 space-y-3">{children}</div>
    </section>
  );
}

function ReportRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="grid gap-1 sm:grid-cols-[170px_1fr]">
      <p className="text-xs font-bold uppercase tracking-[0.1em] text-[var(--ink-muted)]">{label}</p>
      <p className="min-w-0 text-sm leading-6 text-[var(--foreground)]">{value}</p>
    </div>
  );
}

function ChecklistSummary({
  title,
  checked,
  unchecked,
}: {
  title: string;
  checked: ChecklistItem[];
  unchecked: ChecklistItem[];
}) {
  return (
    <div className="rounded-md border border-[var(--line)] p-3">
      <h3 className="text-sm font-bold">{title}</h3>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <ChecklistList title="Kontrol Edildi" items={checked} empty="İşaretli kayıt yok." />
        <ChecklistList title="Bekleyen" items={unchecked} empty="Bekleyen kayıt yok." />
      </div>
    </div>
  );
}

function ChecklistList({ title, items, empty }: { title: string; items: ChecklistItem[]; empty: string }) {
  return (
    <div>
      <p className="text-xs font-bold uppercase tracking-[0.1em] text-[var(--ink-muted)]">{title}</p>
      {items.length ? (
        <ul className="mt-2 list-inside list-disc space-y-1 text-sm">
          {items.map((item) => (
            <li key={item.id}>{item.label}</li>
          ))}
        </ul>
      ) : (
        <p className="mt-2 text-sm text-[var(--ink-muted)]">{empty}</p>
      )}
    </div>
  );
}

function PhotoProof({ title, photos }: { title: "Önce" | "Sonra"; photos: ServicePhotoEntry[] }) {
  return (
    <div>
      <h3 className="mb-2 text-sm font-bold">{title} Fotoğrafları</h3>
      {photos.length ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {photos.map((photo, index) => {
            const label = getPhotoLabel(photo, `${title} Fotoğraf ${index + 1}`);

            return (
              <figure
                key={isServicePhoto(photo) ? photo.id : `${photo}-${index}`}
                className="print-photo break-inside-avoid overflow-hidden rounded-md border border-[var(--line)] bg-white"
              >
                <div className="flex aspect-[4/3] items-center justify-center bg-[var(--surface-muted)]">
                  {isServicePhoto(photo) && getPhotoImageSource(photo) ? (
                    <img src={getPhotoImageSource(photo)} alt={label} className="h-full w-full object-cover" />
                  ) : (
                    <span className="p-3 text-center text-xs font-bold text-[var(--ink-muted)]">
                      {label}
                    </span>
                  )}
                </div>
                <figcaption className="border-t border-[var(--line)] px-2 py-1.5 text-center text-xs font-bold text-[var(--foreground)]">
                  {label}
                </figcaption>
              </figure>
            );
          })}
        </div>
      ) : (
        <p className="rounded-md border border-dashed border-[var(--line)] bg-[var(--surface-muted)] p-3 text-sm text-[var(--ink-muted)]">
          Fotoğraf eklenmedi.
        </p>
      )}
    </div>
  );
}

function SignatureBox({ label }: { label: string }) {
  return (
    <div className="flex h-24 items-end justify-center rounded-md border border-dashed border-[var(--line)] bg-white p-3 text-sm font-bold text-[var(--ink-muted)]">
      {label}
    </div>
  );
}
