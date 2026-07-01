import type { BetaLead, CompanySettings, Customer, ServiceJob } from "@/lib/types";
import type { FormShareToken } from "@/lib/types";

export type UstaDefteriData = {
  customers: Customer[];
  serviceJobs: ServiceJob[];
  companySettings: CompanySettings;
  formShareTokens: FormShareToken[];
  betaLeads: BetaLead[];
};

export type CreateCustomerInput = Partial<Customer> & Pick<Customer, "name" | "phone">;
export type UpdateCustomerInput = Partial<Customer>;

export type CreateServiceJobInput = Partial<ServiceJob> &
  Pick<ServiceJob, "customerId" | "title" | "serviceType" | "issueDescription">;
export type UpdateServiceJobInput = Partial<ServiceJob>;

export type UpdateCompanySettingsInput = Partial<CompanySettings>;

export type CreateBetaLeadInput = Partial<BetaLead> & Pick<BetaLead, "businessName">;
export type UpdateBetaLeadInput = Partial<BetaLead>;

export type JobPhotoType = "before" | "after";
export type JobPhotoSource = "business" | "customer";

export type ResetDemoDataOptions = {
  preserveCompanySettings?: boolean;
  preserveOnboardingState?: boolean;
};

export type CreateFormShareTokenOptions = {
  expiresInDays?: number;
};
