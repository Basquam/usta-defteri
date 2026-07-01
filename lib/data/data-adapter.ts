import type { BetaLead, CompanySettings, Customer, FormShareToken, ServiceJob } from "@/lib/types";
import type {
  CreateBetaLeadInput,
  CreateCustomerInput,
  CreateServiceJobInput,
  CreateFormShareTokenOptions,
  JobPhotoSource,
  JobPhotoType,
  ResetDemoDataOptions,
  UpdateCompanySettingsInput,
  UpdateBetaLeadInput,
  UpdateCustomerInput,
  UpdateServiceJobInput,
  UstaDefteriData,
} from "./types";

type AdapterResult<T> = T | Promise<T>;

export type DataAdapter = {
  getCustomers(): AdapterResult<Customer[]>;
  getCustomerById(id: string): AdapterResult<Customer | undefined>;
  createCustomer(input: CreateCustomerInput): AdapterResult<UstaDefteriData>;
  updateCustomer(id: string, updates: UpdateCustomerInput): AdapterResult<UstaDefteriData>;
  deleteCustomer(id: string): AdapterResult<UstaDefteriData>;

  getJobs(): AdapterResult<ServiceJob[]>;
  getJobById(id: string): AdapterResult<ServiceJob | undefined>;
  createJob(input: CreateServiceJobInput): AdapterResult<UstaDefteriData>;
  updateJob(id: string, updates: UpdateServiceJobInput): AdapterResult<UstaDefteriData>;
  deleteJob(id: string): AdapterResult<UstaDefteriData>;
  addJobPhoto(jobId: string, photoType: JobPhotoType, file: File, source: JobPhotoSource): AdapterResult<UstaDefteriData>;
  deleteJobPhoto(jobId: string, photoId: string): AdapterResult<UstaDefteriData>;

  getCompanySettings(): AdapterResult<CompanySettings>;
  updateCompanySettings(updates: UpdateCompanySettingsInput): AdapterResult<UstaDefteriData>;

  getBetaLeads(): AdapterResult<BetaLead[]>;
  getBetaLeadById(id: string): AdapterResult<BetaLead | undefined>;
  createBetaLead(input: CreateBetaLeadInput): AdapterResult<UstaDefteriData>;
  updateBetaLead(id: string, updates: UpdateBetaLeadInput): AdapterResult<UstaDefteriData>;
  deleteBetaLead(id: string): AdapterResult<UstaDefteriData>;

  getFullAppData(): AdapterResult<UstaDefteriData>;
  replaceFullAppData(data: UstaDefteriData): AdapterResult<UstaDefteriData>;
  resetDemoData(options?: ResetDemoDataOptions): AdapterResult<UstaDefteriData>;

  createFormShareToken(jobId: string, options?: CreateFormShareTokenOptions): AdapterResult<FormShareToken>;
  getFormShareTokenByToken(token: string): AdapterResult<FormShareToken | undefined>;
  revokeFormShareToken(tokenId: string): AdapterResult<UstaDefteriData>;
  markFormShareTokenUsed(tokenId: string): AdapterResult<UstaDefteriData>;
  getFormShareTokensForJob(jobId: string): AdapterResult<FormShareToken[]>;
};
