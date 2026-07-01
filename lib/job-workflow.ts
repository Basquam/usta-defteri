import type { Customer, ServiceJob } from "./types";

export type JobReadinessState =
  | "missing_info"
  | "bag_not_ready"
  | "ready_to_go"
  | "in_service"
  | "report_needed"
  | "payment_pending"
  | "closed";

export const readinessLabels: Record<JobReadinessState, string> = {
  missing_info: "Eksik Bilgi",
  bag_not_ready: "Çanta Hazır Değil",
  ready_to_go: "Gitmeye Hazır",
  in_service: "Serviste",
  report_needed: "Rapor Eksik",
  payment_pending: "Ödeme Bekliyor",
  closed: "Kapandı",
};

export const readinessStyles: Record<JobReadinessState, string> = {
  missing_info: "bg-amber-100 text-amber-800",
  bag_not_ready: "bg-orange-100 text-orange-800",
  ready_to_go: "bg-emerald-100 text-emerald-800",
  in_service: "bg-blue-100 text-blue-800",
  report_needed: "bg-violet-100 text-violet-800",
  payment_pending: "bg-red-100 text-red-800",
  closed: "bg-neutral-200 text-neutral-700",
};

export function getMissingPreServiceFields(job: ServiceJob, customer?: Customer) {
  const fields: string[] = [];

  if (!customer?.name?.trim()) fields.push("Müşteri adı");
  if (!customer?.phone?.trim()) fields.push("Telefon");
  if (!job.address?.trim() && !customer?.address?.trim()) fields.push("Adres");
  if (!job.deviceCategory?.trim()) fields.push("Cihaz kategorisi");
  if (!job.issueDescription?.trim()) fields.push("Sorun açıklaması");
  if (!job.preferredTime?.trim()) fields.push("Tercih edilen saat");

  return fields;
}

export function getChecklistProgress(job: ServiceJob) {
  const items = [...job.toolChecklist, ...job.partChecklist];
  const total = items.length;
  const checked = items.filter((item) => item.checked).length;
  const unchecked = total - checked;
  const percentage = total === 0 ? 100 : Math.round((checked / total) * 100);

  return { total, checked, unchecked, percentage };
}

export function needsReportCompletion(job: ServiceJob) {
  return (
    (job.status === "completed" || job.status === "payment_pending") &&
    (!job.workPerformed.trim() || !job.customerApproval || job.afterPhotos.length === 0)
  );
}

export function getJobReadinessState(job: ServiceJob, customer?: Customer): JobReadinessState {
  if (job.status === "closed") return "closed";
  if (
    job.status === "payment_pending" ||
    (job.status === "completed" &&
      (job.paymentStatus === "pending" || job.paymentStatus === "partial"))
  ) {
    return "payment_pending";
  }
  if (needsReportCompletion(job)) return "report_needed";
  if (job.status === "completed") return "report_needed";
  if (job.status === "in_progress") return "in_service";
  if (getMissingPreServiceFields(job, customer).length > 0 || job.status === "info_missing") {
    return "missing_info";
  }
  if (getChecklistProgress(job).unchecked > 0) return "bag_not_ready";
  return "ready_to_go";
}

export function getNextRecommendedAction(job: ServiceJob, customer?: Customer) {
  const state = getJobReadinessState(job, customer);

  const actions: Record<JobReadinessState, string> = {
    missing_info: "Müşteri bilgi formunu gönder",
    bag_not_ready: "Servis çantasını kontrol et",
    ready_to_go: "Servise başla",
    in_service: "Servis kanıtını tamamla",
    report_needed: "Servis raporunu tamamla",
    payment_pending: "Ödeme hatırlatması gönder",
    closed: "İş kapandı",
  };

  return actions[state];
}

export function sortJobsForToday(jobs: ServiceJob[], getCustomer: (job: ServiceJob) => Customer | undefined) {
  const priority: Record<JobReadinessState, number> = {
    missing_info: 2,
    bag_not_ready: 3,
    ready_to_go: 4,
    in_service: 5,
    payment_pending: 6,
    report_needed: 7,
    closed: 8,
  };

  return [...jobs].sort((a, b) => {
    if (a.urgency === "high" && b.urgency !== "high") return -1;
    if (b.urgency === "high" && a.urgency !== "high") return 1;
    return (
      priority[getJobReadinessState(a, getCustomer(a))] -
      priority[getJobReadinessState(b, getCustomer(b))]
    );
  });
}
