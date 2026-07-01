import { companySettings, customers, serviceJobs } from "@/lib/mock-data";
import { createDefaultDemoChecklist } from "@/lib/beta-leads";
import { getDefaultPartChecklist, getDefaultToolChecklist, decideInitialStatus } from "@/lib/job-defaults";
import { isPlanId } from "@/lib/plans";
import { getServiceTemplateById } from "@/lib/service-templates";
import type {
  BetaLead,
  BetaLeadSource,
  BetaLeadStatus,
  CompanySettings,
  Customer,
  FormShareToken,
  FormShareTokenStatus,
  PaymentStatus,
  ReminderStatus,
  ServiceJob,
  ServiceJobStatus,
  ServicePhotoEntry,
  Urgency,
  WarrantyStatus,
  WillingnessToPay,
} from "@/lib/types";
import { makeId } from "./id";
import type { CreateBetaLeadInput, CreateCustomerInput, CreateFormShareTokenOptions, CreateServiceJobInput, UstaDefteriData } from "./types";

export function createDefaultCompanySettings(input: Partial<CompanySettings> = {}): CompanySettings {
  return {
    ...companySettings,
    ...input,
    currentPlanId: isPlanId(input.currentPlanId) ? input.currentPlanId : companySettings.currentPlanId ?? "free",
  };
}

export function getSeedData(): UstaDefteriData {
  return normalizeAppData({
    customers,
    serviceJobs,
    companySettings,
    formShareTokens: [],
    betaLeads: [],
  });
}

export function createDefaultFormShareToken(
  jobId: string,
  options: CreateFormShareTokenOptions = {}
): FormShareToken {
  const createdAt = new Date().toISOString();
  const expiresAt = new Date(Date.now() + (options.expiresInDays ?? 7) * 86400000).toISOString();

  return {
    id: makeId("token"),
    jobId,
    token: generateShareToken(),
    expiresAt,
    createdAt,
    status: "active",
  };
}

export function createDefaultCustomer(input: CreateCustomerInput): Customer {
  return {
    id: input.id ?? makeId("cus"),
    name: input.name.trim(),
    phone: input.phone.trim(),
    address: input.address?.trim() ?? "",
    note: input.note?.trim() ?? "",
    createdAt: input.createdAt ?? new Date().toISOString(),
  };
}

export function createDefaultBetaLead(input: CreateBetaLeadInput): BetaLead {
  const now = new Date().toISOString();
  return {
    id: input.id ?? makeId("beta"),
    businessName: input.businessName.trim(),
    contactName: input.contactName?.trim() ?? "",
    phone: input.phone?.trim() ?? "",
    instagramOrWebsite: input.instagramOrWebsite?.trim() ?? "",
    city: input.city?.trim() ?? "",
    sector: input.sector?.trim() ?? "",
    source: input.source ?? "other",
    status: input.status ?? "to_contact",
    currentTool: input.currentTool?.trim() ?? "",
    weeklyJobCount: input.weeklyJobCount,
    biggestPain: input.biggestPain?.trim() ?? "",
    interestedFeature: input.interestedFeature?.trim() ?? "",
    priceFeedback: input.priceFeedback?.trim() ?? "",
    willingnessToPay: input.willingnessToPay ?? "unknown",
    followUpDate: input.followUpDate?.trim() || undefined,
    notes: input.notes?.trim() ?? "",
    demoChecklist: input.demoChecklist ?? createDefaultDemoChecklist(),
    createdAt: input.createdAt ?? now,
    updatedAt: input.updatedAt ?? now,
  };
}

export function createDefaultServiceJob(input: CreateServiceJobInput): ServiceJob {
  const now = new Date().toISOString();
  const serviceType = input.serviceType.trim();
  const deviceCategory = input.deviceCategory?.trim() ?? "";
  const status = input.status ?? decideInitialStatus({
    address: input.address ?? "",
    accessNote: input.accessNote ?? "",
    brand: input.brand ?? "",
    model: input.model ?? "",
    preferredTime: input.preferredTime ?? "",
  });

  return {
    id: input.id ?? makeId("job"),
    customerId: input.customerId,
    templateId: input.templateId,
    templateName: input.templateName,
    demoTag: input.demoTag,
    title: input.title.trim(),
    serviceType,
    deviceCategory,
    brand: input.brand?.trim() ?? "",
    model: input.model?.trim() ?? "",
    issueDescription: input.issueDescription.trim(),
    address: input.address?.trim() ?? "",
    accessNote: input.accessNote?.trim() ?? "",
    warrantyStatus: input.warrantyStatus ?? "unknown",
    urgency: input.urgency ?? "normal",
    preferredTime: input.preferredTime?.trim() ?? "",
    status,
    beforePhotos: input.beforePhotos ?? [],
    afterPhotos: input.afterPhotos ?? [],
    toolChecklist: input.toolChecklist ?? getDefaultToolChecklist(serviceType, deviceCategory),
    partChecklist: input.partChecklist ?? getDefaultPartChecklist(serviceType, deviceCategory),
    workPerformed: input.workPerformed ?? "",
    usedParts: input.usedParts ?? "",
    paymentStatus: input.paymentStatus ?? "pending",
    paymentAmount: input.paymentAmount ?? 0,
    customerApproval: input.customerApproval ?? false,
    customerNote: input.customerNote ?? "",
    nextServiceDate: input.nextServiceDate,
    nextServiceNote: input.nextServiceNote,
    reminderStatus: input.reminderStatus ?? "none",
    lastReminderSentAt: input.lastReminderSentAt,
    createdAt: input.createdAt ?? now,
    updatedAt: input.updatedAt ?? now,
  };
}

export function createServiceJobFromTemplate(input: CreateServiceJobInput): ServiceJob {
  const template = getServiceTemplateById(input.templateId);
  return createDefaultServiceJob({
    ...input,
    templateId: template?.id ?? input.templateId,
    templateName: template?.name ?? input.templateName,
    serviceType: input.serviceType || template?.name || "",
    deviceCategory: input.deviceCategory || template?.deviceCategory || "",
  });
}

export function createRepeatServiceJob(job: ServiceJob): ServiceJob {
  const draft = {
    address: job.address,
    accessNote: job.accessNote,
    brand: job.brand,
    model: job.model,
    preferredTime: "",
  };

  return createDefaultServiceJob({
    ...job,
    id: makeId("job"),
    title: `Tekrar Bakım - ${job.serviceType}`,
    issueDescription: job.issueDescription || "Tekrar bakım kaydı.",
    status: decideInitialStatus(draft),
    toolChecklist: getDefaultToolChecklist(job.serviceType, job.deviceCategory),
    partChecklist: getDefaultPartChecklist(job.serviceType, job.deviceCategory),
    beforePhotos: [],
    afterPhotos: [],
    workPerformed: "",
    usedParts: "",
    paymentStatus: "pending",
    paymentAmount: 0,
    customerApproval: false,
    customerNote: "",
    preferredTime: "",
    nextServiceDate: undefined,
    nextServiceNote: undefined,
    reminderStatus: "none",
    lastReminderSentAt: undefined,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  });
}

export function normalizeAppData(value: unknown): UstaDefteriData {
  const seed = {
    customers,
    serviceJobs,
    companySettings,
  };
  const input = isRecord(value) ? value : {};
  const inputCustomers = Array.isArray(input.customers) ? input.customers : seed.customers;
  const inputJobs = Array.isArray(input.serviceJobs)
    ? input.serviceJobs
    : Array.isArray(input.jobs)
      ? input.jobs
      : seed.serviceJobs;
  const inputSettings = isRecord(input.companySettings) ? input.companySettings : {};
  const inputTokens = Array.isArray(input.formShareTokens) ? input.formShareTokens : [];
  const inputBetaLeads = Array.isArray(input.betaLeads) ? input.betaLeads : [];

  return {
    customers: inputCustomers.map(normalizeCustomer),
    serviceJobs: inputJobs.map(normalizeServiceJob),
    companySettings: createDefaultCompanySettings(inputSettings),
    formShareTokens: inputTokens.map(normalizeFormShareToken),
    betaLeads: inputBetaLeads.map(normalizeBetaLead),
  };
}

function normalizeBetaLead(value: unknown): BetaLead {
  const item = isRecord(value) ? value : {};
  return createDefaultBetaLead({
    ...item,
    id: stringValue(item.id, makeId("beta")),
    businessName: stringValue(item.businessName, "İsimsiz İşletme"),
    contactName: stringValue(item.contactName, ""),
    phone: stringValue(item.phone, ""),
    instagramOrWebsite: stringValue(item.instagramOrWebsite, ""),
    city: stringValue(item.city, ""),
    sector: stringValue(item.sector, ""),
    source: normalizeBetaLeadSource(item.source),
    status: normalizeBetaLeadStatus(item.status),
    currentTool: stringValue(item.currentTool, ""),
    weeklyJobCount: typeof item.weeklyJobCount === "number" ? numberValue(item.weeklyJobCount, 0) : undefined,
    biggestPain: stringValue(item.biggestPain, ""),
    interestedFeature: stringValue(item.interestedFeature, ""),
    priceFeedback: stringValue(item.priceFeedback, ""),
    willingnessToPay: normalizeWillingnessToPay(item.willingnessToPay),
    followUpDate: typeof item.followUpDate === "string" ? item.followUpDate : undefined,
    notes: stringValue(item.notes, ""),
    demoChecklist: Array.isArray(item.demoChecklist)
      ? item.demoChecklist.map(normalizeChecklistItem)
      : createDefaultDemoChecklist(),
    createdAt: stringValue(item.createdAt, new Date().toISOString()),
    updatedAt: stringValue(item.updatedAt, new Date().toISOString()),
  });
}

function normalizeFormShareToken(value: unknown): FormShareToken {
  const item = isRecord(value) ? value : {};
  return {
    id: stringValue(item.id, makeId("token")),
    jobId: stringValue(item.jobId, ""),
    token: stringValue(item.token, generateShareToken()),
    expiresAt: typeof item.expiresAt === "string" ? item.expiresAt : undefined,
    createdAt: stringValue(item.createdAt, new Date().toISOString()),
    usedAt: typeof item.usedAt === "string" ? item.usedAt : undefined,
    status: normalizeFormShareTokenStatus(item.status),
  };
}

function normalizeCustomer(value: unknown): Customer {
  const item = isRecord(value) ? value : {};
  return createDefaultCustomer({
    id: stringValue(item.id, makeId("cus")),
    name: stringValue(item.name, "İsimsiz Müşteri"),
    phone: stringValue(item.phone, ""),
    address: stringValue(item.address, ""),
    note: stringValue(item.note, ""),
    createdAt: stringValue(item.createdAt, new Date().toISOString()),
  });
}

function normalizeServiceJob(value: unknown): ServiceJob {
  const item = isRecord(value) ? value : {};
  return createDefaultServiceJob({
    ...item,
    id: stringValue(item.id, makeId("job")),
    customerId: stringValue(item.customerId, ""),
    title: stringValue(item.title, "Servis işi"),
    serviceType: stringValue(item.serviceType, "Genel Teknik Servis"),
    issueDescription: stringValue(item.issueDescription, ""),
    warrantyStatus: normalizeWarrantyStatus(item.warrantyStatus),
    urgency: normalizeUrgency(item.urgency),
    status: normalizeServiceJobStatus(item.status),
    beforePhotos: Array.isArray(item.beforePhotos) ? item.beforePhotos.map(normalizePhotoEntry) : [],
    afterPhotos: Array.isArray(item.afterPhotos) ? item.afterPhotos.map(normalizePhotoEntry) : [],
    toolChecklist: Array.isArray(item.toolChecklist) ? item.toolChecklist.map(normalizeChecklistItem) : undefined,
    partChecklist: Array.isArray(item.partChecklist) ? item.partChecklist.map(normalizeChecklistItem) : undefined,
    paymentStatus: normalizePaymentStatus(item.paymentStatus),
    paymentAmount: numberValue(item.paymentAmount, 0),
    customerApproval: Boolean(item.customerApproval),
    reminderStatus: normalizeReminderStatus(item.reminderStatus),
    createdAt: stringValue(item.createdAt, new Date().toISOString()),
    updatedAt: stringValue(item.updatedAt, new Date().toISOString()),
  });
}

function normalizePhotoEntry(value: unknown): ServicePhotoEntry {
  if (typeof value === "string") return value;
  if (!isRecord(value)) return "";

  return {
    id: stringValue(value.id, makeId("photo")),
    label: stringValue(value.label, "Servis fotoğrafı"),
    dataUrl: typeof value.dataUrl === "string" ? value.dataUrl : undefined,
    storagePath: typeof value.storagePath === "string" ? value.storagePath : undefined,
    signedUrl: typeof value.signedUrl === "string" ? value.signedUrl : undefined,
    createdAt: stringValue(value.createdAt, new Date().toISOString()),
    source: value.source === "customer" ? "customer" : "business",
  };
}

function normalizeChecklistItem(value: unknown) {
  const item = isRecord(value) ? value : {};
  return {
    id: stringValue(item.id, makeId("check")),
    label: stringValue(item.label, "Kontrol kalemi"),
    checked: Boolean(item.checked),
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value && typeof value === "object" && !Array.isArray(value));
}

function stringValue(value: unknown, fallback: string) {
  return typeof value === "string" ? value : fallback;
}

function numberValue(value: unknown, fallback: number) {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}

function normalizeWarrantyStatus(value: unknown): WarrantyStatus {
  return value === "yes" || value === "no" || value === "unknown" ? value : "unknown";
}

function normalizeUrgency(value: unknown): Urgency {
  return value === "low" || value === "high" || value === "normal" ? value : "normal";
}

function normalizeServiceJobStatus(value: unknown): ServiceJobStatus {
  return value === "new" ||
    value === "info_missing" ||
    value === "ready_to_go" ||
    value === "in_progress" ||
    value === "completed" ||
    value === "payment_pending" ||
    value === "closed"
    ? value
    : "new";
}

function normalizePaymentStatus(value: unknown): PaymentStatus {
  return value === "not_required" || value === "pending" || value === "paid" || value === "partial"
    ? value
    : "pending";
}

function normalizeReminderStatus(value: unknown): ReminderStatus {
  return value === "scheduled" || value === "sent" || value === "done" || value === "ignored" || value === "none"
    ? value
    : "none";
}

function normalizeFormShareTokenStatus(value: unknown): FormShareTokenStatus {
  return value === "active" || value === "used" || value === "expired" || value === "revoked"
    ? value
    : "active";
}

function normalizeBetaLeadSource(value: unknown): BetaLeadSource {
  return value === "google_maps" || value === "instagram" || value === "referral" || value === "whatsapp" || value === "other"
    ? value
    : "other";
}

function normalizeBetaLeadStatus(value: unknown): BetaLeadStatus {
  return value === "to_contact" ||
    value === "contacted" ||
    value === "replied" ||
    value === "demo_scheduled" ||
    value === "demo_done" ||
    value === "trial_started" ||
    value === "paid" ||
    value === "not_interested"
    ? value
    : "to_contact";
}

function normalizeWillingnessToPay(value: unknown): WillingnessToPay {
  return value === "no" || value === "maybe" || value === "yes" || value === "unknown" ? value : "unknown";
}

function generateShareToken() {
  const randomPart =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random()}`;

  return randomPart.replace(/[^a-zA-Z0-9]/g, "");
}
