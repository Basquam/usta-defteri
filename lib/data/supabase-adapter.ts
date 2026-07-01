import { getSupabaseClient } from "@/lib/supabase/client";
import { getCurrentUser } from "@/lib/supabase/auth";
import { createCompanyForUser } from "@/lib/supabase/company";
import type { BetaLead, ChecklistItem, CompanySettings, Customer, FormShareToken, ServiceJob, ServicePhoto, ServicePhotoEntry } from "@/lib/types";
import { createDefaultBetaLead, createDefaultCustomer, createDefaultFormShareToken, createDefaultServiceJob, getSeedData } from "./defaults";
import { makeId } from "./id";
import type { DataAdapter } from "./data-adapter";
import type {
  CreateCustomerInput,
  CreateBetaLeadInput,
  CreateServiceJobInput,
  ResetDemoDataOptions,
  UpdateCompanySettingsInput,
  UpdateBetaLeadInput,
  UpdateCustomerInput,
  UpdateServiceJobInput,
  UstaDefteriData,
} from "./types";

type CompanyRow = {
  id: string;
  owner_user_id: string | null;
  name: string;
  phone: string | null;
  logo_url: string | null;
  iban: string | null;
  report_footer_text: string | null;
  business_type: string | null;
  primary_service_type: string | null;
  primary_template_id?: string | null;
  preferred_start_mode?: "demo" | "empty" | null;
  current_plan_id?: string | null;
  has_completed_onboarding: boolean | null;
};

type CustomerRow = {
  id: string;
  name: string;
  phone: string;
  address: string | null;
  note: string | null;
  created_at: string | null;
};

type JobRow = {
  id: string;
  customer_id: string | null;
  title: string;
  demo_tag: string | null;
  service_type: string | null;
  device_category: string | null;
  brand: string | null;
  model: string | null;
  issue_description: string | null;
  address: string | null;
  access_note: string | null;
  warranty_status: ServiceJob["warrantyStatus"] | null;
  urgency: ServiceJob["urgency"] | null;
  preferred_time: string | null;
  status: ServiceJob["status"] | null;
  template_id: string | null;
  template_name: string | null;
  work_performed: string | null;
  used_parts: string | null;
  payment_status: ServiceJob["paymentStatus"] | null;
  payment_amount: number | null;
  customer_approval: boolean | null;
  customer_note: string | null;
  next_service_date: string | null;
  next_service_note: string | null;
  reminder_status: ServiceJob["reminderStatus"] | null;
  last_reminder_sent_at: string | null;
  created_at: string | null;
  updated_at: string | null;
};

type ChecklistRow = {
  id: string;
  job_id: string;
  type: "tool" | "part";
  label: string;
  checked: boolean | null;
};

type PhotoRow = {
  id: string;
  job_id: string;
  type: "before" | "after";
  label: string | null;
  storage_path: string | null;
  data_url: string | null;
  source: ServicePhoto["source"] | null;
  created_at: string | null;
  signed_url?: string | null;
};

type FormShareTokenRow = {
  id: string;
  job_id: string;
  token: string;
  expires_at: string | null;
  used_at: string | null;
  status: FormShareToken["status"];
  created_at: string | null;
};

type BetaLeadRow = {
  id: string;
  business_name: string;
  contact_name: string | null;
  phone: string | null;
  instagram_or_website: string | null;
  city: string | null;
  sector: string | null;
  source: BetaLead["source"] | null;
  status: BetaLead["status"] | null;
  current_tool: string | null;
  weekly_job_count: number | null;
  biggest_pain: string | null;
  interested_feature: string | null;
  price_feedback: string | null;
  willingness_to_pay: BetaLead["willingnessToPay"] | null;
  follow_up_date: string | null;
  notes: string | null;
  demo_checklist: ChecklistItem[] | null;
  created_at: string | null;
  updated_at: string | null;
};

const PHOTO_BUCKET = "job-photos";

function clientOrThrow() {
  const client = getSupabaseClient();
  if (!client) throw new Error("Supabase client is not configured.");
  return client;
}

export async function getActiveCompanyForCurrentUser(options: { createIfMissing?: boolean } = {}) {
  const client = clientOrThrow();
  const user = await getCurrentUser();
  if (!user) return null;

  const { data: membership, error: membershipError } = await client
    .from("company_members")
    .select("company_id, companies(*)")
    .eq("user_id", user.id)
    .limit(1)
    .maybeSingle();

  if (membershipError) throw membershipError;
  const company = Array.isArray(membership?.companies) ? membership.companies[0] : membership?.companies;
  if (company) return company as CompanyRow;

  if (!options.createIfMissing) return null;

  const companyId = await createCompanyForUser(user, getSeedData().companySettings.companyName);
  const { data, error } = await client.from("companies").select("*").eq("id", companyId).single();
  if (error) throw error;
  return data as CompanyRow;
}

async function companyOrThrow(options: { createIfMissing?: boolean } = {}) {
  const company = await getActiveCompanyForCurrentUser(options);
  if (!company) throw new Error("Bu işlem için giriş yapmanız gerekiyor.");
  return company;
}

function emptySupabaseData(): UstaDefteriData {
  return {
    customers: [],
    serviceJobs: [],
    formShareTokens: [],
    betaLeads: [],
    companySettings: {
      ...getSeedData().companySettings,
      hasCompletedOnboarding: false,
    },
  };
}

function companySettingsFromRow(row: CompanyRow): CompanySettings {
  return {
    companyName: row.name,
    phone: row.phone ?? "",
    logoUrl: row.logo_url ?? "",
    iban: row.iban ?? "",
    reportFooterText: row.report_footer_text ?? "",
    hasCompletedOnboarding: Boolean(row.has_completed_onboarding),
    businessType: row.business_type ?? undefined,
    primaryServiceType: row.primary_service_type ?? undefined,
    primaryTemplateId: row.primary_template_id ?? undefined,
    preferredStartMode: row.preferred_start_mode ?? undefined,
    currentPlanId: row.current_plan_id === "starter" || row.current_plan_id === "pro" || row.current_plan_id === "team" ? row.current_plan_id : "free",
  };
}

function companySettingsToRow(settings: CompanySettings) {
  return {
    name: settings.companyName,
    phone: settings.phone,
    logo_url: settings.logoUrl,
    iban: settings.iban,
    report_footer_text: settings.reportFooterText,
    business_type: settings.businessType ?? null,
    primary_service_type: settings.primaryServiceType ?? null,
    primary_template_id: settings.primaryTemplateId ?? null,
    preferred_start_mode: settings.preferredStartMode ?? null,
    current_plan_id: settings.currentPlanId ?? "free",
    has_completed_onboarding: settings.hasCompletedOnboarding ?? false,
  };
}

function customerFromRow(row: CustomerRow): Customer {
  return {
    id: row.id,
    name: row.name,
    phone: row.phone,
    address: row.address ?? "",
    note: row.note ?? "",
    createdAt: row.created_at ?? new Date().toISOString(),
  };
}

function customerToRow(customer: CreateCustomerInput | Customer, companyId: string) {
  return {
    id: ensureUuid(customer.id),
    company_id: companyId,
    name: customer.name,
    phone: customer.phone,
    address: customer.address ?? "",
    note: customer.note ?? "",
    created_at: customer.createdAt,
  };
}

function customerUpdatesToRow(updates: UpdateCustomerInput) {
  return {
    ...(updates.name !== undefined ? { name: updates.name } : {}),
    ...(updates.phone !== undefined ? { phone: updates.phone } : {}),
    ...(updates.address !== undefined ? { address: updates.address } : {}),
    ...(updates.note !== undefined ? { note: updates.note } : {}),
    ...(updates.createdAt !== undefined ? { created_at: updates.createdAt } : {}),
  };
}

function jobFromRow(row: JobRow, checklists: ChecklistRow[], photos: PhotoRow[]): ServiceJob {
  return createDefaultServiceJob({
    id: row.id,
    customerId: row.customer_id ?? "",
    title: row.title,
    demoTag: row.demo_tag ?? undefined,
    serviceType: row.service_type ?? "",
    deviceCategory: row.device_category ?? "",
    brand: row.brand ?? "",
    model: row.model ?? "",
    issueDescription: row.issue_description ?? "",
    address: row.address ?? "",
    accessNote: row.access_note ?? "",
    warrantyStatus: row.warranty_status ?? "unknown",
    urgency: row.urgency ?? "normal",
    preferredTime: row.preferred_time ?? "",
    status: row.status ?? "new",
    templateId: row.template_id ?? undefined,
    templateName: row.template_name ?? undefined,
    beforePhotos: photos.filter((photo) => photo.type === "before").map(photoFromRow),
    afterPhotos: photos.filter((photo) => photo.type === "after").map(photoFromRow),
    toolChecklist: checklists.filter((item) => item.type === "tool").map(checklistFromRow),
    partChecklist: checklists.filter((item) => item.type === "part").map(checklistFromRow),
    workPerformed: row.work_performed ?? "",
    usedParts: row.used_parts ?? "",
    paymentStatus: row.payment_status ?? "pending",
    paymentAmount: Number(row.payment_amount ?? 0),
    customerApproval: Boolean(row.customer_approval),
    customerNote: row.customer_note ?? "",
    nextServiceDate: row.next_service_date ?? undefined,
    nextServiceNote: row.next_service_note ?? undefined,
    reminderStatus: row.reminder_status ?? "none",
    lastReminderSentAt: row.last_reminder_sent_at ?? undefined,
    createdAt: row.created_at ?? new Date().toISOString(),
    updatedAt: row.updated_at ?? new Date().toISOString(),
  });
}

function jobToRow(job: CreateServiceJobInput | ServiceJob, companyId: string) {
  return {
    id: ensureUuid(job.id),
    company_id: companyId,
    customer_id: job.customerId || null,
    title: job.title,
    demo_tag: job.demoTag ?? null,
    service_type: job.serviceType ?? "",
    device_category: job.deviceCategory ?? "",
    brand: job.brand ?? "",
    model: job.model ?? "",
    issue_description: job.issueDescription ?? "",
    address: job.address ?? "",
    access_note: job.accessNote ?? "",
    warranty_status: job.warrantyStatus ?? "unknown",
    urgency: job.urgency ?? "normal",
    preferred_time: job.preferredTime ?? "",
    status: job.status ?? "new",
    template_id: job.templateId ?? null,
    template_name: job.templateName ?? null,
    work_performed: job.workPerformed ?? "",
    used_parts: job.usedParts ?? "",
    payment_status: job.paymentStatus ?? "pending",
    payment_amount: job.paymentAmount ?? 0,
    customer_approval: job.customerApproval ?? false,
    customer_note: job.customerNote ?? "",
    next_service_date: job.nextServiceDate ?? null,
    next_service_note: job.nextServiceNote ?? null,
    reminder_status: job.reminderStatus ?? "none",
    last_reminder_sent_at: job.lastReminderSentAt ?? null,
    created_at: job.createdAt,
    updated_at: "updatedAt" in job ? job.updatedAt : new Date().toISOString(),
  };
}

function checklistFromRow(row: ChecklistRow): ChecklistItem {
  return { id: row.id, label: row.label, checked: Boolean(row.checked) };
}

function checklistToRows(jobId: string, type: "tool" | "part", items: ChecklistItem[]) {
  return items.map((item) => ({
    id: ensureUuid(item.id),
    job_id: jobId,
    type,
    label: item.label,
    checked: item.checked,
  }));
}

function photoFromRow(row: PhotoRow): ServicePhotoEntry {
  return {
    id: row.id,
    label: row.label ?? "Servis fotoğrafı",
    dataUrl: row.data_url ?? undefined,
    storagePath: row.storage_path ?? undefined,
    signedUrl: row.signed_url ?? undefined,
    createdAt: row.created_at ?? new Date().toISOString(),
    source: row.source ?? "business",
  };
}

function formShareTokenFromRow(row: FormShareTokenRow): FormShareToken {
  const expired = row.expires_at && new Date(row.expires_at).getTime() < Date.now();
  return {
    id: row.id,
    jobId: row.job_id,
    token: row.token,
    expiresAt: row.expires_at ?? undefined,
    usedAt: row.used_at ?? undefined,
    status: expired && row.status === "active" ? "expired" : row.status,
    createdAt: row.created_at ?? new Date().toISOString(),
  };
}

function betaLeadFromRow(row: BetaLeadRow): BetaLead {
  return createDefaultBetaLead({
    id: row.id,
    businessName: row.business_name,
    contactName: row.contact_name ?? "",
    phone: row.phone ?? "",
    instagramOrWebsite: row.instagram_or_website ?? "",
    city: row.city ?? "",
    sector: row.sector ?? "",
    source: row.source ?? "other",
    status: row.status ?? "to_contact",
    currentTool: row.current_tool ?? "",
    weeklyJobCount: row.weekly_job_count ?? undefined,
    biggestPain: row.biggest_pain ?? "",
    interestedFeature: row.interested_feature ?? "",
    priceFeedback: row.price_feedback ?? "",
    willingnessToPay: row.willingness_to_pay ?? "unknown",
    followUpDate: row.follow_up_date ?? undefined,
    notes: row.notes ?? "",
    demoChecklist: Array.isArray(row.demo_checklist) ? row.demo_checklist : undefined,
    createdAt: row.created_at ?? new Date().toISOString(),
    updatedAt: row.updated_at ?? new Date().toISOString(),
  });
}

function betaLeadToRow(lead: CreateBetaLeadInput | BetaLead, companyId: string) {
  return {
    id: ensureUuid(lead.id),
    company_id: companyId,
    business_name: lead.businessName,
    contact_name: lead.contactName ?? "",
    phone: lead.phone ?? "",
    instagram_or_website: lead.instagramOrWebsite ?? "",
    city: lead.city ?? "",
    sector: lead.sector ?? "",
    source: lead.source ?? "other",
    status: lead.status ?? "to_contact",
    current_tool: lead.currentTool ?? "",
    weekly_job_count: lead.weeklyJobCount ?? null,
    biggest_pain: lead.biggestPain ?? "",
    interested_feature: lead.interestedFeature ?? "",
    price_feedback: lead.priceFeedback ?? "",
    willingness_to_pay: lead.willingnessToPay ?? "unknown",
    follow_up_date: lead.followUpDate ?? null,
    notes: lead.notes ?? "",
    demo_checklist: lead.demoChecklist ?? [],
    created_at: lead.createdAt,
    updated_at: "updatedAt" in lead ? lead.updatedAt : new Date().toISOString(),
  };
}

function betaLeadUpdatesToRow(updates: UpdateBetaLeadInput) {
  return {
    ...(updates.businessName !== undefined ? { business_name: updates.businessName } : {}),
    ...(updates.contactName !== undefined ? { contact_name: updates.contactName } : {}),
    ...(updates.phone !== undefined ? { phone: updates.phone } : {}),
    ...(updates.instagramOrWebsite !== undefined ? { instagram_or_website: updates.instagramOrWebsite } : {}),
    ...(updates.city !== undefined ? { city: updates.city } : {}),
    ...(updates.sector !== undefined ? { sector: updates.sector } : {}),
    ...(updates.source !== undefined ? { source: updates.source } : {}),
    ...(updates.status !== undefined ? { status: updates.status } : {}),
    ...(updates.currentTool !== undefined ? { current_tool: updates.currentTool } : {}),
    ...(updates.weeklyJobCount !== undefined ? { weekly_job_count: updates.weeklyJobCount } : {}),
    ...(updates.biggestPain !== undefined ? { biggest_pain: updates.biggestPain } : {}),
    ...(updates.interestedFeature !== undefined ? { interested_feature: updates.interestedFeature } : {}),
    ...(updates.priceFeedback !== undefined ? { price_feedback: updates.priceFeedback } : {}),
    ...(updates.willingnessToPay !== undefined ? { willingness_to_pay: updates.willingnessToPay } : {}),
    ...(updates.followUpDate !== undefined ? { follow_up_date: updates.followUpDate || null } : {}),
    ...(updates.notes !== undefined ? { notes: updates.notes } : {}),
    ...(updates.demoChecklist !== undefined ? { demo_checklist: updates.demoChecklist } : {}),
    updated_at: new Date().toISOString(),
  };
}

function photoToRows(jobId: string, type: "before" | "after", photos: ServicePhotoEntry[]) {
  return photos.map((photo, index) => {
    const isObject = typeof photo !== "string";
    return {
      id: ensureUuid(isObject ? photo.id : undefined),
      job_id: jobId,
      type,
      label: isObject ? photo.label : photo || `${type === "before" ? "Önce" : "Sonra"} Fotoğraf ${index + 1}`,
      data_url: isObject ? photo.dataUrl : null,
      source: isObject ? photo.source : "business",
      created_at: isObject ? photo.createdAt : new Date().toISOString(),
    };
  });
}

async function fetchFullData(): Promise<UstaDefteriData> {
  const client = clientOrThrow();
  const company = await getActiveCompanyForCurrentUser();
  if (!company) return emptySupabaseData();

  const [
    { data: customers, error: customersError },
    { data: jobs, error: jobsError },
    { data: tokens, error: tokensError },
    { data: betaLeads, error: betaLeadsError },
  ] = await Promise.all([
    client.from("customers").select("*").eq("company_id", company.id).order("created_at", { ascending: false }),
    client.from("service_jobs").select("*").eq("company_id", company.id).order("created_at", { ascending: false }),
    client.from("form_share_tokens").select("id, job_id, token, expires_at, used_at, status, created_at").eq("company_id", company.id).order("created_at", { ascending: false }),
    client.from("beta_leads").select("*").eq("company_id", company.id).order("updated_at", { ascending: false }),
  ]);
  if (customersError) throw customersError;
  if (jobsError) throw jobsError;
  if (tokensError) throw tokensError;
  if (betaLeadsError) throw betaLeadsError;

  const jobIds = (jobs ?? []).map((job) => job.id);
  let checklists: ChecklistRow[] = [];
  let photos: PhotoRow[] = [];

  if (jobIds.length) {
    const [{ data: checklistRows, error: checklistError }, { data: photoRows, error: photoError }] = await Promise.all([
      client.from("job_checklist_items").select("*").in("job_id", jobIds),
      client.from("job_photos").select("*").in("job_id", jobIds),
    ]);
    if (checklistError) throw checklistError;
    if (photoError) throw photoError;
    checklists = (checklistRows ?? []) as ChecklistRow[];
    photos = await withSignedPhotoUrls((photoRows ?? []) as PhotoRow[]);
  }

  return {
    customers: ((customers ?? []) as CustomerRow[]).map(customerFromRow),
    serviceJobs: ((jobs ?? []) as JobRow[]).map((job) =>
      jobFromRow(
        job,
        checklists.filter((item) => item.job_id === job.id),
        photos.filter((photo) => photo.job_id === job.id)
      )
    ),
    formShareTokens: ((tokens ?? []) as FormShareTokenRow[]).map(formShareTokenFromRow),
    betaLeads: ((betaLeads ?? []) as BetaLeadRow[]).map(betaLeadFromRow),
    companySettings: companySettingsFromRow(company),
  };
}

async function withSignedPhotoUrls(rows: PhotoRow[]) {
  const client = clientOrThrow();
  const output: PhotoRow[] = [];

  for (const row of rows) {
    if (!row.storage_path) {
      output.push(row);
      continue;
    }

    const { data, error } = await client.storage.from(PHOTO_BUCKET).createSignedUrl(row.storage_path, 60 * 60);
    output.push({ ...row, signed_url: error ? null : data.signedUrl });
  }

  return output;
}

async function replaceChecklistRows(job: ServiceJob) {
  const client = clientOrThrow();
  await client.from("job_checklist_items").delete().eq("job_id", job.id);
  const rows = [
    ...checklistToRows(job.id, "tool", job.toolChecklist),
    ...checklistToRows(job.id, "part", job.partChecklist),
  ];
  if (rows.length) {
    const { error } = await client.from("job_checklist_items").insert(rows);
    if (error) throw error;
  }
}

async function replacePhotoRows(job: ServiceJob, types: Array<"before" | "after"> = ["before", "after"]) {
  const client = clientOrThrow();
  for (const type of types) {
    await client.from("job_photos").delete().eq("job_id", job.id).eq("type", type);
  }
  const rows = [
    ...(types.includes("before") ? photoToRows(job.id, "before", job.beforePhotos) : []),
    ...(types.includes("after") ? photoToRows(job.id, "after", job.afterPhotos) : []),
  ];
  if (rows.length) {
    const { error } = await client.from("job_photos").insert(rows);
    if (error) throw error;
  }
}

async function replaceAllData(data: UstaDefteriData) {
  const client = clientOrThrow();
  const company = await companyOrThrow({ createIfMissing: true });
  const remapped = remapDataForSupabase(data);

  const { error: companyError } = await client.from("companies").update(companySettingsToRow(remapped.companySettings)).eq("id", company.id);
  if (companyError) throw companyError;

  await client.from("service_jobs").delete().eq("company_id", company.id);
  await client.from("customers").delete().eq("company_id", company.id);
  await client.from("beta_leads").delete().eq("company_id", company.id);

  if (remapped.customers.length) {
    const { error } = await client.from("customers").insert(remapped.customers.map((customer) => customerToRow(customer, company.id)));
    if (error) throw error;
  }

  for (const job of remapped.serviceJobs) {
    const { error } = await client.from("service_jobs").insert(jobToRow(job, company.id));
    if (error) throw error;
    await replaceChecklistRows(job);
    await replacePhotoRows(job);
  }

  if (remapped.betaLeads.length) {
    const { error } = await client.from("beta_leads").insert(remapped.betaLeads.map((lead) => betaLeadToRow(lead, company.id)));
    if (error) throw error;
  }

  return fetchFullData();
}

function remapDataForSupabase(data: UstaDefteriData): UstaDefteriData {
  const customerIds = new Map<string, string>();
  const customers = data.customers.map((customer) => {
    const id = ensureUuid(customer.id);
    customerIds.set(customer.id, id);
    return { ...customer, id };
  });

  return {
    companySettings: data.companySettings,
    customers,
    formShareTokens: data.formShareTokens,
    betaLeads: data.betaLeads.map((lead) => ({
      ...lead,
      id: ensureUuid(lead.id),
      demoChecklist: lead.demoChecklist.map((item) => ({ ...item, id: ensureUuid(item.id) })),
    })),
    serviceJobs: data.serviceJobs.map((job) => ({
      ...job,
      id: ensureUuid(job.id),
      customerId: customerIds.get(job.customerId) ?? job.customerId,
      toolChecklist: job.toolChecklist.map((item) => ({ ...item, id: ensureUuid(item.id) })),
      partChecklist: job.partChecklist.map((item) => ({ ...item, id: ensureUuid(item.id) })),
      beforePhotos: job.beforePhotos.map(remapPhoto),
      afterPhotos: job.afterPhotos.map(remapPhoto),
    })),
  };
}

function remapPhoto(photo: ServicePhotoEntry): ServicePhotoEntry {
  return typeof photo === "string" ? photo : { ...photo, id: ensureUuid(photo.id) };
}

function ensureUuid(value?: string) {
  return value && isUuid(value) ? value : makeId("id");
}

function isUuid(value: string) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
}

export const supabaseAdapter: DataAdapter = {
  async getCustomers() {
    return (await fetchFullData()).customers;
  },
  async getCustomerById(id: string) {
    return (await this.getCustomers()).find((customer) => customer.id === id);
  },
  async createCustomer(input: CreateCustomerInput) {
    const client = clientOrThrow();
    const company = await companyOrThrow();
    const customer = createDefaultCustomer({ ...input, id: ensureUuid(input.id) });
    const { error } = await client.from("customers").insert(customerToRow(customer, company.id));
    if (error) throw error;
    return fetchFullData();
  },
  async updateCustomer(id: string, updates: UpdateCustomerInput) {
    const client = clientOrThrow();
    const { error } = await client.from("customers").update(customerUpdatesToRow(updates)).eq("id", id);
    if (error) throw error;
    return fetchFullData();
  },
  async deleteCustomer(id: string) {
    const client = clientOrThrow();
    const { error } = await client.from("customers").delete().eq("id", id);
    if (error) throw error;
    return fetchFullData();
  },
  async getJobs() {
    return (await fetchFullData()).serviceJobs;
  },
  async getJobById(id: string) {
    return (await this.getJobs()).find((job) => job.id === id);
  },
  async createJob(input: CreateServiceJobInput) {
    const client = clientOrThrow();
    const company = await companyOrThrow();
    const job = createDefaultServiceJob({ ...input, id: ensureUuid(input.id) });
    const { error } = await client.from("service_jobs").insert(jobToRow(job, company.id));
    if (error) throw error;
    await replaceChecklistRows(job);
    await replacePhotoRows(job);
    return fetchFullData();
  },
  async updateJob(id: string, updates: UpdateServiceJobInput) {
    const data = await fetchFullData();
    const existing = data.serviceJobs.find((job) => job.id === id);
    if (!existing) return data;

    const client = clientOrThrow();
    const company = await companyOrThrow();
    const nextJob = { ...existing, ...updates, updatedAt: new Date().toISOString() };
    const { error } = await client.from("service_jobs").update(jobToRow(nextJob, company.id)).eq("id", id);
    if (error) throw error;

    if (updates.toolChecklist || updates.partChecklist) await replaceChecklistRows(nextJob);
    const photoTypes: Array<"before" | "after"> = [];
    if (updates.beforePhotos) photoTypes.push("before");
    if (updates.afterPhotos) photoTypes.push("after");
    if (photoTypes.length) await replacePhotoRows(nextJob, photoTypes);

    return fetchFullData();
  },
  async deleteJob(id: string) {
    const client = clientOrThrow();
    const { error } = await client.from("service_jobs").delete().eq("id", id);
    if (error) throw error;
    return fetchFullData();
  },
  async addJobPhoto(jobId, photoType, file, source) {
    const client = clientOrThrow();
    const company = await companyOrThrow();
    const { data: job, error: jobError } = await client
      .from("service_jobs")
      .select("id, company_id")
      .eq("id", jobId)
      .eq("company_id", company.id)
      .single();
    if (jobError || !job) throw jobError ?? new Error("İş bulunamadı.");

    const photoId = makeId("photo");
    const safeName = sanitizeFileName(file.name || "foto.jpg");
    const storagePath = `company-${company.id}/jobs/${jobId}/${photoType}/${photoId}-${safeName}`;

    const { error: uploadError } = await client.storage
      .from(PHOTO_BUCKET)
      .upload(storagePath, file, { upsert: false, contentType: file.type || "image/jpeg" });
    if (uploadError) throw uploadError;

    const { error: insertError } = await client.from("job_photos").insert({
      id: photoId,
      job_id: jobId,
      type: photoType,
      label: `${photoType === "before" ? "Önce" : "Sonra"} Fotoğraf`,
      storage_path: storagePath,
      data_url: null,
      source,
    });
    if (insertError) throw insertError;

    return fetchFullData();
  },
  async deleteJobPhoto(jobId, photoId) {
    const client = clientOrThrow();
    const { data: photo, error: photoError } = await client
      .from("job_photos")
      .select("storage_path")
      .eq("id", photoId)
      .eq("job_id", jobId)
      .maybeSingle();
    if (photoError) throw photoError;

    if (photo?.storage_path) {
      const { error: removeError } = await client.storage.from(PHOTO_BUCKET).remove([photo.storage_path]);
      if (removeError) console.warn("Storage fotoğrafı silinemedi.", removeError);
    }

    const { error } = await client.from("job_photos").delete().eq("id", photoId).eq("job_id", jobId);
    if (error) throw error;
    return fetchFullData();
  },
  async getCompanySettings() {
    const company = await getActiveCompanyForCurrentUser();
    return company ? companySettingsFromRow(company) : emptySupabaseData().companySettings;
  },
  async updateCompanySettings(updates: UpdateCompanySettingsInput) {
    const client = clientOrThrow();
    const company = await companyOrThrow({ createIfMissing: true });
    const current = companySettingsFromRow(company);
    const { error } = await client.from("companies").update(companySettingsToRow({ ...current, ...updates })).eq("id", company.id);
    if (error) throw error;
    return fetchFullData();
  },
  async getBetaLeads() {
    return (await fetchFullData()).betaLeads;
  },
  async getBetaLeadById(id: string) {
    return (await this.getBetaLeads()).find((lead) => lead.id === id);
  },
  async createBetaLead(input: CreateBetaLeadInput) {
    const client = clientOrThrow();
    const company = await companyOrThrow();
    const lead = createDefaultBetaLead({ ...input, id: ensureUuid(input.id) });
    const { error } = await client.from("beta_leads").insert(betaLeadToRow(lead, company.id));
    if (error) throw error;
    return fetchFullData();
  },
  async updateBetaLead(id: string, updates: UpdateBetaLeadInput) {
    const client = clientOrThrow();
    const { error } = await client.from("beta_leads").update(betaLeadUpdatesToRow(updates)).eq("id", id);
    if (error) throw error;
    return fetchFullData();
  },
  async deleteBetaLead(id: string) {
    const client = clientOrThrow();
    const { error } = await client.from("beta_leads").delete().eq("id", id);
    if (error) throw error;
    return fetchFullData();
  },
  getFullAppData: fetchFullData,
  replaceFullAppData: replaceAllData,
  async resetDemoData(options: ResetDemoDataOptions = {}) {
    const current = await fetchFullData();
    const seed = getSeedData();
    const companySettings = options.preserveCompanySettings ?? true
      ? {
          ...current.companySettings,
          hasCompletedOnboarding: options.preserveOnboardingState ?? true
            ? current.companySettings.hasCompletedOnboarding
            : seed.companySettings.hasCompletedOnboarding,
        }
      : seed.companySettings;
    return replaceAllData({ ...seed, companySettings, formShareTokens: [], betaLeads: current.betaLeads });
  },
  async createFormShareToken(jobId, options) {
    const client = clientOrThrow();
    const company = await companyOrThrow();
    const token = createDefaultFormShareToken(jobId, options);
    const { error } = await client.from("form_share_tokens").insert({
      id: token.id,
      company_id: company.id,
      job_id: jobId,
      token: token.token,
      expires_at: token.expiresAt ?? null,
      status: token.status,
      created_at: token.createdAt,
    });
    if (error) throw error;
    return token;
  },
  async getFormShareTokenByToken(tokenText) {
    const client = clientOrThrow();
    const { data, error } = await client
      .from("form_share_tokens")
      .select("id, job_id, token, expires_at, used_at, status, created_at")
      .eq("token", tokenText)
      .maybeSingle();
    if (error) {
      console.warn("Form bağlantısı doğrulanamadı.", error);
      return undefined;
    }
    return data ? formShareTokenFromRow(data as FormShareTokenRow) : undefined;
  },
  async revokeFormShareToken(tokenId) {
    const client = clientOrThrow();
    const { error } = await client.from("form_share_tokens").update({ status: "revoked" }).eq("id", tokenId);
    if (error) throw error;
    return fetchFullData();
  },
  async markFormShareTokenUsed(tokenId) {
    const client = clientOrThrow();
    const { error } = await client
      .from("form_share_tokens")
      .update({ used_at: new Date().toISOString() })
      .eq("id", tokenId)
      .eq("status", "active");
    if (error) throw error;
    return fetchFullData();
  },
  async getFormShareTokensForJob(jobId) {
    const client = clientOrThrow();
    const company = await companyOrThrow();
    const { data, error } = await client
      .from("form_share_tokens")
      .select("id, job_id, token, expires_at, used_at, status, created_at")
      .eq("company_id", company.id)
      .eq("job_id", jobId)
      .order("created_at", { ascending: false });
    if (error) throw error;
    return ((data ?? []) as FormShareTokenRow[]).map(formShareTokenFromRow);
  },
};

function sanitizeFileName(fileName: string) {
  const ascii = fileName
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9._-]+/g, "-")
    .replace(/-+/g, "-")
    .toLowerCase();
  return ascii || "foto.jpg";
}
