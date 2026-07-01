import type { ServiceJob } from "./types";

export type ReminderBucket = "overdue" | "week" | "month" | "planned" | "none";

export const reminderStatusLabels = {
  none: "Yok",
  scheduled: "Planlandı",
  sent: "Gönderildi",
  done: "Tamamlandı",
  ignored: "Yok sayıldı",
} as const;

function startOfDay(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function daysUntil(dateText: string) {
  const today = startOfDay(new Date()).getTime();
  const target = startOfDay(new Date(dateText)).getTime();
  return Math.ceil((target - today) / 86400000);
}

export function addMonthsToDate(date: Date, months: number) {
  const next = new Date(date);
  next.setMonth(next.getMonth() + months);
  return next.toISOString().slice(0, 10);
}

export function addDaysToDate(date: Date, days: number) {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next.toISOString().slice(0, 10);
}

export function formatReminderDate(dateText?: string) {
  if (!dateText) return "Tarih yok";
  return new Intl.DateTimeFormat("tr-TR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(new Date(dateText));
}

export function isReminderClosed(job: ServiceJob) {
  return job.reminderStatus === "done" || job.reminderStatus === "ignored";
}

export function isOverdueReminder(job: ServiceJob) {
  return Boolean(job.nextServiceDate && daysUntil(job.nextServiceDate) < 0 && !isReminderClosed(job));
}

export function isReminderWithinDays(job: ServiceJob, days: number) {
  if (!job.nextServiceDate || isReminderClosed(job)) return false;
  const diff = daysUntil(job.nextServiceDate);
  return diff >= 0 && diff <= days;
}

export function getReminderBucket(job: ServiceJob): ReminderBucket {
  if (!job.nextServiceDate || isReminderClosed(job)) return "none";
  const diff = daysUntil(job.nextServiceDate);
  if (diff < 0) return "overdue";
  if (diff <= 7) return "week";
  if (diff <= 30) return "month";
  return "planned";
}

export function getUpcomingReminderJobs(jobs: ServiceJob[]) {
  const bucketOrder: Record<ReminderBucket, number> = {
    overdue: 0,
    week: 1,
    month: 2,
    planned: 3,
    none: 4,
  };

  return jobs
    .filter((job) => getReminderBucket(job) !== "none")
    .sort((a, b) => {
      const bucketDiff = bucketOrder[getReminderBucket(a)] - bucketOrder[getReminderBucket(b)];
      if (bucketDiff !== 0) return bucketDiff;
      return String(a.nextServiceDate).localeCompare(String(b.nextServiceDate));
    });
}

export function getSuggestedMaintenanceMonths(job: ServiceJob) {
  const text = `${job.serviceType} ${job.deviceCategory}`.toLocaleLowerCase("tr-TR");
  if (text.includes("klima")) return 6;
  if (text.includes("kombi")) return 12;
  return 3;
}

export function getReminderBucketLabel(bucket: ReminderBucket) {
  const labels: Record<ReminderBucket, string> = {
    overdue: "Gecikenler",
    week: "Bu Hafta",
    month: "Bu Ay",
    planned: "Planlananlar",
    none: "Hatırlatma yok",
  };
  return labels[bucket];
}
