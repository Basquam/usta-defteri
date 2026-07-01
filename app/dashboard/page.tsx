"use client";

import Link from "next/link";
import { AppShell } from "@/components/AppShell";
import { EmptyState } from "@/components/EmptyState";
import { PageHeader } from "@/components/PageHeader";
import { StatCard } from "@/components/StatCard";
import {
  getChecklistProgress,
  getJobReadinessState,
  getMissingPreServiceFields,
  getNextRecommendedAction,
  needsReportCompletion,
  readinessLabels,
  readinessStyles,
  sortJobsForToday,
} from "@/lib/job-workflow";
import { paymentLabels } from "@/lib/labels";
import { getCurrentPlan, getUsageStats, isNearLimit } from "@/lib/plans";
import {
  formatReminderDate,
  getReminderBucket,
  getReminderBucketLabel,
  getUpcomingReminderJobs,
} from "@/lib/reminders";
import { useUstaDefteriStore } from "@/lib/use-usta-defteri-store";

function isToday(isoDate: string) {
  return new Date(isoDate).toDateString() === new Date().toDateString();
}

export default function DashboardPage() {
  const { data, isReady, getCustomerForJob } = useUstaDefteriStore();
  const jobs = data?.serviceJobs ?? [];
  const betaLeads = data?.betaLeads ?? [];
  const plan = getCurrentPlan(data?.companySettings);
  const usage = getUsageStats(data?.customers ?? [], jobs);
  const todaysJobs = jobs.filter((job) => isToday(job.createdAt));
  const missingInfoJobs = jobs.filter((job) => getMissingPreServiceFields(job, getCustomerForJob(job)).length > 0);
  const bagJobs = jobs.filter((job) => getChecklistProgress(job).unchecked > 0);
  const paymentJobs = jobs.filter(
    (job) =>
      job.status === "payment_pending" ||
      (job.status === "completed" && (job.paymentStatus === "pending" || job.paymentStatus === "partial"))
  );
  const todayPlan = sortJobsForToday(jobs, getCustomerForJob).filter((job) => job.status !== "closed");
  const reportPaymentJobs = jobs.filter(
    (job) =>
      needsReportCompletion(job) ||
      job.status === "payment_pending" ||
      (job.status === "completed" && job.paymentStatus === "partial")
  );
  const upcomingReminders = getUpcomingReminderJobs(jobs);
  const isNearUsageLimit =
    isNearLimit(usage.customerCount, plan.maxCustomers) ||
    isNearLimit(usage.jobsThisMonth, plan.maxJobsPerMonth);
  const missingDemoJob = jobs.find((job) => job.demoTag?.includes("Eksik Bilgi")) ?? missingInfoJobs[0];
  const reportDemoJob = jobs.find((job) => job.demoTag?.includes("Rapor")) ?? reportPaymentJobs[0];
  const betaDemoDoneCount = betaLeads.filter((lead) => lead.status === "demo_done").length;
  const betaPaidSignalCount = betaLeads.filter((lead) => lead.status === "paid" || lead.willingnessToPay === "yes").length;

  return (
    <AppShell>
      <PageHeader
        title="Servis Paneli"
        description="Bugünün işlerini, eksikleri ve sonraki adımı tek ekranda gör."
        actionHref="/jobs/new"
        actionLabel="Yeni İş"
      />

      <section className="mb-5 rounded-lg border border-[var(--line)] bg-white p-4 shadow-sm">
        <p className="text-sm font-bold text-[var(--accent)]">
          Merhaba, {data?.companySettings.companyName || "Usta Defteri"}
        </p>
        <p className="mt-2 text-sm leading-6 text-[var(--ink-muted)]">
          Bugünkü servis akışını buradan takip edebilirsin.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <span className="rounded bg-[var(--surface-muted)] px-3 py-1.5 text-xs font-bold text-[var(--accent-dark)]">
            Paket: {plan.label}
          </span>
          {isNearUsageLimit ? (
            <span className="rounded bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-800">
              Limitinize yaklaşıyorsunuz.
            </span>
          ) : null}
        </div>
        {data?.companySettings.primaryServiceType ? (
          <p className="mt-2 rounded-md bg-[var(--surface-muted)] px-3 py-2 text-xs font-bold text-[var(--accent-dark)]">
            Varsayılan servis şablonun: {data.companySettings.primaryServiceType}
          </p>
        ) : null}
      </section>

      <section className="mb-5 rounded-lg border border-[var(--line)] bg-white p-4 shadow-sm">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-sm font-bold text-[var(--accent-dark)]">3 dakikalık demo turu</p>
            <p className="mt-1 text-xs leading-5 text-[var(--ink-muted)]">
              Form, çanta, kanıt, rapor ve bakım fırsatını tek akışta göster.
            </p>
          </div>
          <Link href="/demo" className="rounded bg-[var(--surface-muted)] px-2 py-1 text-xs font-bold text-[var(--accent-dark)]">
            Demo Akışı
          </Link>
        </div>
        <ol className="mt-4 grid gap-2 text-sm sm:grid-cols-2">
          {["Eksik bilgili işi aç", "Müşteri form linkini oluştur", "Servis çantasını kontrol et", "Servis kanıtını tamamla", "Raporu aç", "Bakım hatırlatmasını gönder"].map(
            (step, index) => (
              <li key={step} className="flex items-center gap-2 rounded-md bg-[var(--surface-muted)] px-3 py-2">
                <span className="grid size-6 shrink-0 place-items-center rounded bg-white text-xs font-bold text-[var(--accent-dark)]">
                  {index + 1}
                </span>
                <span className="font-semibold">{step}</span>
              </li>
            )
          )}
        </ol>
        <div className="mt-4 grid gap-2 sm:grid-cols-3">
          <Link className={outlineButton} href={missingDemoJob ? `/jobs/${missingDemoJob.id}` : "/jobs"}>
            Eksik Bilgili İşi Aç
          </Link>
          <Link className={outlineButton} href={reportDemoJob ? `/reports/${reportDemoJob.id}` : "/jobs"}>
            Örnek Raporu Aç
          </Link>
          <Link className={outlineButton} href="/reminders">
            Bakım Hatırlatıcıya Git
          </Link>
        </div>
        <Link href="/demo/sales" className="mt-3 inline-flex text-xs font-bold text-[var(--accent-dark)]">
          Beta Satış Rehberi
        </Link>
      </section>

      <section className="grid grid-cols-2 gap-3">
        <StatCard label="Bugünkü İşler" value={todaysJobs.length} tone="success" />
        <StatCard label="Eksik Bilgili" value={missingInfoJobs.length} tone="warning" />
        <StatCard label="Çanta Hazırlığı" value={bagJobs.length} />
        <StatCard label="Yaklaşan Bakım" value={upcomingReminders.length} tone="danger" />
      </section>

      <section className="mt-5 rounded-lg border border-[var(--line)] bg-white p-4 shadow-sm">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-sm font-bold text-[var(--accent-dark)]">Beta Validasyon</p>
            <p className="mt-1 text-xs leading-5 text-[var(--ink-muted)]">
              {betaLeads.length} aday / {betaDemoDoneCount} demo / {betaPaidSignalCount} ödeme sinyali
            </p>
          </div>
          <Link href="/beta" className="rounded bg-[var(--surface-muted)] px-2 py-1 text-xs font-bold text-[var(--accent-dark)]">
            Beta Takibi
          </Link>
        </div>
      </section>

      <DashboardSection title="Yaklaşan Bakımlar" count={upcomingReminders.length}>
        {upcomingReminders.length === 0 ? (
          <EmptyState
            title="Yaklaşan bakım yok"
            description="Tamamlanan işlerde sonraki bakım tarihi planladığında burada görünür."
            actionHref="/jobs"
            actionLabel="İşleri İncele"
          />
        ) : (
          <div className="space-y-3">
            {upcomingReminders.slice(0, 3).map((job) => {
              const customer = getCustomerForJob(job);
              const bucket = getReminderBucket(job);
              return (
                <article key={job.id} className="rounded-lg border border-[var(--line)] bg-white p-4 shadow-sm">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-bold text-[var(--accent)]">
                        {customer?.name ?? "Müşteri bulunamadı"}
                      </p>
                      <h3 className="mt-1 font-bold">{job.serviceType}</h3>
                      <p className="mt-1 text-sm text-[var(--ink-muted)]">
                        {formatReminderDate(job.nextServiceDate)}
                      </p>
                    </div>
                    <span className="rounded bg-[var(--surface-muted)] px-2.5 py-1 text-xs font-bold text-[var(--accent-dark)]">
                      {getReminderBucketLabel(bucket)}
                    </span>
                  </div>
                  <Link className={`${primaryButton} mt-3 w-full`} href="/reminders">
                    Hatırlat
                  </Link>
                </article>
              );
            })}
          </div>
        )}
      </DashboardSection>

      <DashboardSection title="Bugün Ne Yapılacak?" count={todayPlan.length}>
        {!isReady ? (
          <EmptyState title="Yükleniyor" description="Servis akışı hazırlanıyor." />
        ) : todayPlan.length === 0 ? (
          <EmptyState
            title="Bugün için iş yok"
            description="WhatsApp'tan gelen işi kaybetmemek için ilk iş kartını oluştur."
            actionHref="/jobs/new"
            actionLabel="İş Oluştur"
          />
        ) : (
          <div className="space-y-3">
            {todayPlan.slice(0, 6).map((job) => (
              <WorkflowCard key={job.id} job={job} customer={getCustomerForJob(job)} />
            ))}
          </div>
        )}
      </DashboardSection>

      <DashboardSection title="Eksik Bilgi Bekleyenler" count={missingInfoJobs.length}>
        {missingInfoJobs.length === 0 ? (
          <EmptyState
            title="Eksik bilgi yok"
            description="Gitmeden gerekli bilgiler tamam görünüyor."
            actionHref="/jobs"
            actionLabel="Servis İşlerine Bak"
          />
        ) : (
          <div className="space-y-3">
            {missingInfoJobs.slice(0, 4).map((job) => {
              const customer = getCustomerForJob(job);
              return (
                <div key={job.id} className="rounded-lg border border-[var(--line)] bg-white p-4 shadow-sm">
                  <h3 className="font-bold">{job.title}</h3>
                  <p className="mt-1 text-sm text-[var(--ink-muted)]">
                    Eksik: {getMissingPreServiceFields(job, customer).join(", ")}
                  </p>
                  <div className="mt-3 grid grid-cols-2 gap-2">
                    <Link className={outlineButton} href={`/jobs/${job.id}#gitmeden-bil`}>
                      Form Linkini Gönder
                    </Link>
                    <Link className={primaryButton} href={`/jobs/${job.id}`}>
                      İşi Aç
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </DashboardSection>

      <DashboardSection title="Servis Çantası Hazır Değil" count={bagJobs.length}>
        {bagJobs.length === 0 ? (
          <EmptyState
            title="Çanta hazırlığı tamam"
            description="Kontrol bekleyen çanta kalemi yok."
            actionHref="/jobs/new"
            actionLabel="Yeni İş Aç"
          />
        ) : (
          <div className="space-y-3">
            {bagJobs.slice(0, 4).map((job) => {
              const progress = getChecklistProgress(job);
              return (
                <div key={job.id} className="rounded-lg border border-[var(--line)] bg-white p-4 shadow-sm">
                  <h3 className="font-bold">{job.title}</h3>
                  <ProgressBar percentage={progress.percentage} />
                  <p className="mt-2 text-sm text-[var(--ink-muted)]">
                    {progress.unchecked} kalem kontrol bekliyor
                  </p>
                  <Link className={`${primaryButton} mt-3`} href={`/jobs/${job.id}#servis-cantasi`}>
                    Çantayı Kontrol Et
                  </Link>
                </div>
              );
            })}
          </div>
        )}
      </DashboardSection>

      <DashboardSection title="Rapor / Ödeme Bekleyenler" count={reportPaymentJobs.length}>
        {reportPaymentJobs.length === 0 ? (
          <EmptyState
            title="Bekleyen rapor veya ödeme yok"
            description="Tamamlanan işler temiz görünüyor."
            actionHref="/jobs"
            actionLabel="İş Listesini Aç"
          />
        ) : (
          <div className="space-y-3">
            {reportPaymentJobs.slice(0, 4).map((job) => (
              <div key={job.id} className="rounded-lg border border-[var(--line)] bg-white p-4 shadow-sm">
                <h3 className="font-bold">{job.title}</h3>
                <p className="mt-1 text-sm text-[var(--ink-muted)]">
                  {needsReportCompletion(job) ? "Rapor Eksik" : paymentLabels[job.paymentStatus]}
                </p>
                <Link className={`${primaryButton} mt-3`} href={`/jobs/${job.id}#rapor`}>
                  İşi Aç
                </Link>
              </div>
            ))}
          </div>
        )}
      </DashboardSection>
    </AppShell>
  );
}

const primaryButton =
  "inline-flex min-h-10 items-center justify-center rounded-md bg-[var(--accent)] px-3 py-2 text-center text-sm font-bold text-white";
const outlineButton =
  "inline-flex min-h-10 items-center justify-center rounded-md border border-[var(--line)] bg-white px-3 py-2 text-center text-sm font-bold text-[var(--accent-dark)]";

function DashboardSection({ title, count, children }: { title: string; count: number; children: React.ReactNode }) {
  return (
    <section className="mt-6">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-lg font-bold">{title}</h2>
        <span className="text-sm font-semibold text-[var(--ink-muted)]">{count}</span>
      </div>
      {children}
    </section>
  );
}

function WorkflowCard({ job, customer }: { job: Parameters<typeof getJobReadinessState>[0]; customer: Parameters<typeof getJobReadinessState>[1] }) {
  const readiness = getJobReadinessState(job, customer);
  const progress = getChecklistProgress(job);

  return (
    <article className="rounded-lg border border-[var(--line)] bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-bold text-[var(--accent)]">{customer?.name ?? "Müşteri bulunamadı"}</p>
          <h3 className="mt-1 font-bold">{job.title}</h3>
          <p className="mt-1 text-sm text-[var(--ink-muted)]">{job.serviceType}</p>
        </div>
        <span className={`shrink-0 rounded px-2.5 py-1 text-xs font-bold ${readinessStyles[readiness]}`}>
          {readinessLabels[readiness]}
        </span>
      </div>
      <p className="mt-3 text-sm font-semibold">{getNextRecommendedAction(job, customer)}</p>
      {progress.total > 0 ? <ProgressBar percentage={progress.percentage} /> : null}
      <Link className={`${primaryButton} mt-3 w-full`} href={`/jobs/${job.id}`}>
        İşe Git
      </Link>
    </article>
  );
}

function ProgressBar({ percentage }: { percentage: number }) {
  return (
    <div className="mt-3 h-2 overflow-hidden rounded-full bg-[var(--surface-muted)]">
      <div className="h-full rounded-full bg-[var(--accent)]" style={{ width: `${percentage}%` }} />
    </div>
  );
}
