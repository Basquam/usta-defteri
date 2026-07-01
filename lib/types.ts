export type Customer = {
  id: string;
  name: string;
  phone: string;
  address: string;
  note: string;
  createdAt: string;
};

export type ChecklistItem = {
  id: string;
  label: string;
  checked: boolean;
};

export type ServicePhoto = {
  id: string;
  label: string;
  dataUrl?: string;
  storagePath?: string;
  signedUrl?: string;
  createdAt: string;
  source: "business" | "customer";
};

export type ServicePhotoEntry = string | ServicePhoto;

export type WarrantyStatus = "unknown" | "yes" | "no";
export type Urgency = "low" | "normal" | "high";
export type ServiceJobStatus =
  | "new"
  | "info_missing"
  | "ready_to_go"
  | "in_progress"
  | "completed"
  | "payment_pending"
  | "closed";
export type PaymentStatus = "not_required" | "pending" | "paid" | "partial";
export type ReminderStatus = "none" | "scheduled" | "sent" | "done" | "ignored";
export type FormShareTokenStatus = "active" | "used" | "expired" | "revoked";
export type PlanId = "free" | "starter" | "pro" | "team";
export type BetaLeadSource = "google_maps" | "instagram" | "referral" | "whatsapp" | "other";
export type BetaLeadStatus =
  | "to_contact"
  | "contacted"
  | "replied"
  | "demo_scheduled"
  | "demo_done"
  | "trial_started"
  | "paid"
  | "not_interested";
export type WillingnessToPay = "unknown" | "no" | "maybe" | "yes";

export type FormShareToken = {
  id: string;
  jobId: string;
  token: string;
  expiresAt?: string;
  createdAt: string;
  usedAt?: string;
  status: FormShareTokenStatus;
};

export type BetaLead = {
  id: string;
  businessName: string;
  contactName: string;
  phone: string;
  instagramOrWebsite: string;
  city: string;
  sector: string;
  source: BetaLeadSource;
  status: BetaLeadStatus;
  currentTool: string;
  weeklyJobCount?: number;
  biggestPain: string;
  interestedFeature: string;
  priceFeedback: string;
  willingnessToPay: WillingnessToPay;
  followUpDate?: string;
  notes: string;
  demoChecklist: ChecklistItem[];
  createdAt: string;
  updatedAt: string;
};

export type ServiceJob = {
  id: string;
  customerId: string;
  templateId?: string;
  templateName?: string;
  demoTag?: string;
  title: string;
  serviceType: string;
  deviceCategory: string;
  brand: string;
  model: string;
  issueDescription: string;
  address: string;
  accessNote: string;
  warrantyStatus: WarrantyStatus;
  urgency: Urgency;
  preferredTime: string;
  status: ServiceJobStatus;
  beforePhotos: ServicePhotoEntry[];
  afterPhotos: ServicePhotoEntry[];
  toolChecklist: ChecklistItem[];
  partChecklist: ChecklistItem[];
  workPerformed: string;
  usedParts: string;
  paymentStatus: PaymentStatus;
  paymentAmount: number;
  customerApproval: boolean;
  customerNote: string;
  nextServiceDate?: string;
  nextServiceNote?: string;
  reminderStatus?: ReminderStatus;
  lastReminderSentAt?: string;
  createdAt: string;
  updatedAt: string;
};

export type CompanySettings = {
  companyName: string;
  phone: string;
  logoUrl: string;
  iban: string;
  reportFooterText: string;
  hasCompletedOnboarding?: boolean;
  businessType?: string;
  primaryServiceType?: string;
  primaryTemplateId?: string;
  preferredStartMode?: "demo" | "empty";
  currentPlanId?: PlanId;
  lastBackupAt?: string;
};
