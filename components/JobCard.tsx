import Link from "next/link";
import { StatusBadge } from "./StatusBadge";
import type { Customer, ServiceJob } from "@/lib/types";
import {
  getChecklistProgress,
  getJobReadinessState,
  getMissingPreServiceFields,
  getNextRecommendedAction,
  readinessLabels,
  readinessStyles,
} from "@/lib/job-workflow";
import { formatReminderDate } from "@/lib/reminders";

type JobCardProps = {
  job: ServiceJob;
  customer?: Customer;
};

export function JobCard({ job, customer }: JobCardProps) {
  const readiness = getJobReadinessState(job, customer);
  const progress = getChecklistProgress(job);
  const missingFields = getMissingPreServiceFields(job, customer);

  return (
    <article className="rounded-lg border border-[var(--line)] bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-bold text-[var(--accent)]">
            {customer?.name ?? "Müşteri bulunamadı"}
          </p>
          <h2 className="mt-1 text-lg font-bold text-[var(--foreground)]">{job.title}</h2>
          <p className="mt-1 text-sm text-[var(--ink-muted)]">{job.serviceType}</p>
          {job.demoTag ? (
            <p className="mt-2 inline-flex rounded bg-[var(--surface-muted)] px-2 py-1 text-xs font-bold text-[var(--accent-dark)]">
              {job.demoTag}
            </p>
          ) : null}
        </div>
        <StatusBadge type="urgency" value={job.urgency} />
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        <StatusBadge type="status" value={job.status} />
        <span className={`inline-flex rounded px-2.5 py-1 text-xs font-bold ${readinessStyles[readiness]}`}>
          {readinessLabels[readiness]}
        </span>
        <span className="rounded bg-[var(--surface-muted)] px-2.5 py-1 text-xs font-bold text-[var(--ink-muted)]">
          {job.preferredTime || "Saat bekleniyor"}
        </span>
      </div>
      <div className="mt-4 space-y-2">
        <p className="text-sm font-semibold text-[var(--foreground)]">
          {getNextRecommendedAction(job, customer)}
        </p>
        {progress.total > 0 ? (
          <div>
            <div className="h-2 overflow-hidden rounded-full bg-[var(--surface-muted)]">
              <div
                className="h-full rounded-full bg-[var(--accent)]"
                style={{ width: `${progress.percentage}%` }}
              />
            </div>
            <p className="mt-1 text-xs text-[var(--ink-muted)]">
              Çanta: {progress.checked}/{progress.total}
            </p>
          </div>
        ) : null}
        {missingFields.length > 0 ? (
          <p className="text-xs font-bold text-amber-800">
            {missingFields.length} eksik bilgi
          </p>
        ) : null}
        {job.nextServiceDate ? (
          <p className="text-xs font-bold text-[var(--accent-dark)]">
            Sonraki bakım: {formatReminderDate(job.nextServiceDate)}
          </p>
        ) : null}
      </div>
      <div className="mt-4 flex items-center justify-between gap-3">
        {customer?.phone ? (
          <a href={`tel:${customer.phone.replace(/\s/g, "")}`} className="text-sm font-bold text-[var(--accent-dark)]">
            {customer.phone}
          </a>
        ) : (
          <span className="text-sm font-bold text-[var(--ink-muted)]">Telefon numarası yok</span>
        )}
        <Link
          href={`/jobs/${job.id}`}
          className="rounded-md bg-[var(--accent)] px-4 py-2 text-sm font-bold text-white"
        >
          Detay
        </Link>
      </div>
    </article>
  );
}
