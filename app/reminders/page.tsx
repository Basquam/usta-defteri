"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AppShell } from "@/components/AppShell";
import { EmptyState } from "@/components/EmptyState";
import { PageHeader } from "@/components/PageHeader";
import { UpgradePrompt } from "@/components/UpgradePrompt";
import { createRepeatServiceJob } from "@/lib/data/defaults";
import {
  addDaysToDate,
  addMonthsToDate,
  formatReminderDate,
  getReminderBucket,
  getReminderBucketLabel,
  reminderStatusLabels,
  type ReminderBucket,
} from "@/lib/reminders";
import { getCurrentPlan } from "@/lib/plans";
import type { Customer, ServiceJob } from "@/lib/types";
import { useUstaDefteriStore } from "@/lib/use-usta-defteri-store";
import { maintenanceReminderLink } from "@/lib/whatsapp";

const buckets: ReminderBucket[] = ["overdue", "week", "month", "planned"];

export default function RemindersPage() {
  const router = useRouter();
  const { data, isReady, getCustomerForJob, updateServiceJob, addServiceJob } = useUstaDefteriStore();
  const [deferJobId, setDeferJobId] = useState("");
  const jobs = data?.serviceJobs ?? [];
  const settings = data?.companySettings;
  const plan = getCurrentPlan(settings);

  function markSent(job: ServiceJob) {
    updateServiceJob(job.id, {
      reminderStatus: "sent",
      lastReminderSentAt: new Date().toISOString(),
    });
  }

  function markDone(job: ServiceJob) {
    updateServiceJob(job.id, { reminderStatus: "done" });
  }

  function defer(job: ServiceJob, mode: "week" | "month") {
    const date = mode === "week" ? addDaysToDate(new Date(), 7) : addMonthsToDate(new Date(), 1);
    updateServiceJob(job.id, { nextServiceDate: date, reminderStatus: "scheduled" });
    setDeferJobId("");
  }

  function createRepeatJob(job: ServiceJob) {
    const repeatJob = createRepeatServiceJob(job);
    addServiceJob(repeatJob);
    router.push(`/jobs/${repeatJob.id}`);
  }

  return (
    <AppShell>
      <PageHeader
        title="Bakım Hatırlatıcı"
        description="Geciken ve yaklaşan bakım fırsatlarını takip et, müşteriye hızlıca WhatsApp hatırlatması gönder."
      />

      {!isReady ? (
        <EmptyState title="Yükleniyor" description="Bakım hatırlatıcı hazırlanıyor." />
      ) : !plan.canUseMaintenanceReminders ? (
        <div className="space-y-4">
          <p className="rounded-md bg-[var(--surface-muted)] p-3 text-sm leading-6 text-[var(--ink-muted)]">
            Geçmiş müşterilerin bakım zamanını unutmayın, tekrar iş fırsatı yakalayın.
          </p>
          <UpgradePrompt
            title="Bakım Hatırlatıcı Servis Pro paketinde"
            description="Geçmiş müşterilerin bakım zamanını unutmayıp tekrar iş fırsatı yakalamak için Servis Pro'ya geçebilirsiniz."
            recommendedPlanId="pro"
          />
        </div>
      ) : jobs.filter((job) => getReminderBucket(job) !== "none").length === 0 ? (
        <EmptyState
          title="Yaklaşan bakım yok"
          description="Tamamlanan işlerde sonraki bakım tarihi planladığında burada görünür."
          actionHref="/jobs"
          actionLabel="İşleri İncele"
        />
      ) : (
        <div className="space-y-6">
          {buckets.map((bucket) => {
            const bucketJobs = jobs.filter((job) => getReminderBucket(job) === bucket);
            return (
              <section key={bucket}>
                <div className="mb-3 flex items-center justify-between">
                  <h2 className="text-lg font-bold">{getReminderBucketLabel(bucket)}</h2>
                  <span className="text-sm font-semibold text-[var(--ink-muted)]">{bucketJobs.length}</span>
                </div>
                {bucketJobs.length === 0 ? (
                  <EmptyState title="Kayıt yok" description="Bu grupta bakım hatırlatması bulunmuyor." />
                ) : (
                  <div className="space-y-3">
                    {bucketJobs.map((job) => {
                      const customer = getCustomerForJob(job);
                      return (
                        <article key={job.id} className="rounded-lg border border-[var(--line)] bg-white p-4 shadow-sm">
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <p className="text-sm font-bold text-[var(--accent)]">{customer?.name ?? "Müşteri bulunamadı"}</p>
                              <h3 className="mt-1 text-base font-bold">{job.title}</h3>
                              <p className="mt-1 text-sm text-[var(--ink-muted)]">{job.serviceType}</p>
                            </div>
                            <span className="rounded bg-[var(--surface-muted)] px-2.5 py-1 text-xs font-bold text-[var(--accent-dark)]">
                              {reminderStatusLabels[job.reminderStatus ?? "scheduled"]}
                            </span>
                          </div>
                          <div className="mt-3 space-y-1 text-sm text-[var(--foreground)]">
                            <p>Telefon: {customer?.phone ?? "Yok"}</p>
                            <p>Son servis: {formatReminderDate(job.updatedAt || job.createdAt)}</p>
                            <p>Sonraki bakım: {formatReminderDate(job.nextServiceDate)}</p>
                            {job.nextServiceNote ? <p>Not: {job.nextServiceNote}</p> : null}
                          </div>
                          <div className="mt-4 grid gap-2 sm:grid-cols-2">
                            <Link
                              href={
                                customer && settings
                                  ? maintenanceReminderLink(customer, job, settings)
                                  : "#"
                              }
                              onClick={() => markSent(job)}
                              className={primaryButton}
                            >
                              WhatsApp Hatırlatması Gönder
                            </Link>
                            <button type="button" onClick={() => markDone(job)} className={outlineButton}>
                              Tamamlandı İşaretle
                            </button>
                            <button type="button" onClick={() => setDeferJobId(deferJobId === job.id ? "" : job.id)} className={outlineButton}>
                              Ertele
                            </button>
                            <Link href={`/jobs/${job.id}`} className={outlineButton}>
                              İşi Aç
                            </Link>
                            <button type="button" onClick={() => createRepeatJob(job)} className={outlineButton}>
                              Yeni İş Olarak Aç
                            </button>
                          </div>
                          {deferJobId === job.id ? (
                            <div className="mt-3 grid grid-cols-2 gap-2 rounded-md bg-[var(--surface-muted)] p-3">
                              <button type="button" onClick={() => defer(job, "week")} className={outlineButton}>
                                1 hafta ertele
                              </button>
                              <button type="button" onClick={() => defer(job, "month")} className={outlineButton}>
                                1 ay ertele
                              </button>
                            </div>
                          ) : null}
                        </article>
                      );
                    })}
                  </div>
                )}
              </section>
            );
          })}
        </div>
      )}
    </AppShell>
  );
}

const primaryButton =
  "inline-flex min-h-10 items-center justify-center rounded-md bg-[var(--accent)] px-3 py-2 text-center text-sm font-bold text-white";
const outlineButton =
  "inline-flex min-h-10 items-center justify-center rounded-md border border-[var(--line)] bg-white px-3 py-2 text-center text-sm font-bold text-[var(--accent-dark)]";
