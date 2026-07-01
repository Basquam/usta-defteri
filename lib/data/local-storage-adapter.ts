import { USTA_DEFTERI_STORAGE_KEY } from "./keys";
import { createDefaultBetaLead, createDefaultCustomer, createDefaultFormShareToken, createDefaultServiceJob, getSeedData, normalizeAppData } from "./defaults";
import { fileToCompressedDataUrl } from "@/lib/photos";
import { makeId } from "./id";
import type { DataAdapter } from "./data-adapter";
import type {
  CreateCustomerInput,
  CreateBetaLeadInput,
  CreateServiceJobInput,
  JobPhotoSource,
  JobPhotoType,
  ResetDemoDataOptions,
  UpdateCompanySettingsInput,
  UpdateBetaLeadInput,
  UpdateCustomerInput,
  UpdateServiceJobInput,
  UstaDefteriData,
} from "./types";

export function readStoredData(): UstaDefteriData {
  if (typeof window === "undefined") {
    return getSeedData();
  }

  const stored = window.localStorage.getItem(USTA_DEFTERI_STORAGE_KEY);

  if (!stored) {
    const seed = getSeedData();
    writeStoredData(seed);
    return seed;
  }

  try {
    const normalized = normalizeAppData(JSON.parse(stored));
    writeStoredData(normalized);
    return normalized;
  } catch (error) {
    console.warn("Usta Defteri verisi okunamadı, demo veriye dönüldü.", error);
    const seed = getSeedData();
    writeStoredData(seed);
    return seed;
  }
}

export function writeStoredData(data: UstaDefteriData) {
  if (typeof window === "undefined") {
    return;
  }

  try {
    window.localStorage.setItem(USTA_DEFTERI_STORAGE_KEY, JSON.stringify(normalizeAppData(data)));
  } catch (error) {
    console.warn("Usta Defteri verisi tarayıcıya yazılamadı. Fotoğraf veya yedek boyutu çok büyük olabilir.", error);
    throw error;
  }
}

function persist(data: UstaDefteriData) {
  const normalized = normalizeAppData(data);
  writeStoredData(normalized);
  return normalized;
}

export const localStorageAdapter: DataAdapter = {
  getCustomers() {
    return readStoredData().customers;
  },

  getCustomerById(id: string) {
    return readStoredData().customers.find((customer) => customer.id === id);
  },

  createCustomer(input: CreateCustomerInput) {
    const data = readStoredData();
    const customer = createDefaultCustomer(input);
    return persist({ ...data, customers: [customer, ...data.customers] });
  },

  updateCustomer(id: string, updates: UpdateCustomerInput) {
    const data = readStoredData();
    return persist({
      ...data,
      customers: data.customers.map((customer) =>
        customer.id === id ? { ...customer, ...updates } : customer
      ),
    });
  },

  deleteCustomer(id: string) {
    const data = readStoredData();
    return persist({
      ...data,
      customers: data.customers.filter((customer) => customer.id !== id),
      serviceJobs: data.serviceJobs.filter((job) => job.customerId !== id),
    });
  },

  getJobs() {
    return readStoredData().serviceJobs;
  },

  getJobById(id: string) {
    return readStoredData().serviceJobs.find((job) => job.id === id);
  },

  createJob(input: CreateServiceJobInput) {
    const data = readStoredData();
    const job = createDefaultServiceJob(input);
    return persist({ ...data, serviceJobs: [job, ...data.serviceJobs] });
  },

  updateJob(id: string, updates: UpdateServiceJobInput) {
    const data = readStoredData();
    return persist({
      ...data,
      serviceJobs: data.serviceJobs.map((job) =>
        job.id === id ? { ...job, ...updates, updatedAt: new Date().toISOString() } : job
      ),
    });
  },

  deleteJob(id: string) {
    const data = readStoredData();
    return persist({
      ...data,
      serviceJobs: data.serviceJobs.filter((job) => job.id !== id),
    });
  },

  async addJobPhoto(jobId: string, photoType: JobPhotoType, file: File, source: JobPhotoSource) {
    const data = readStoredData();
    const dataUrl = await fileToCompressedDataUrl(file);
    const photo = {
      id: makeId("photo"),
      label: `${photoType === "before" ? "Önce" : "Sonra"} Fotoğraf`,
      dataUrl,
      createdAt: new Date().toISOString(),
      source,
    };
    const key = photoType === "before" ? "beforePhotos" : "afterPhotos";
    return persist({
      ...data,
      serviceJobs: data.serviceJobs.map((job) =>
        job.id === jobId
          ? { ...job, [key]: [...job[key], photo], updatedAt: new Date().toISOString() }
          : job
      ),
    });
  },

  deleteJobPhoto(jobId: string, photoId: string) {
    const data = readStoredData();
    return persist({
      ...data,
      serviceJobs: data.serviceJobs.map((job) =>
        job.id === jobId
          ? {
              ...job,
              beforePhotos: job.beforePhotos.filter((photo) => typeof photo === "string" || photo.id !== photoId),
              afterPhotos: job.afterPhotos.filter((photo) => typeof photo === "string" || photo.id !== photoId),
              updatedAt: new Date().toISOString(),
            }
          : job
      ),
    });
  },

  getCompanySettings() {
    return readStoredData().companySettings;
  },

  updateCompanySettings(updates: UpdateCompanySettingsInput) {
    const data = readStoredData();
    return persist({
      ...data,
      companySettings: {
        ...data.companySettings,
        ...updates,
      },
    });
  },

  getBetaLeads() {
    return readStoredData().betaLeads;
  },

  getBetaLeadById(id: string) {
    return readStoredData().betaLeads.find((lead) => lead.id === id);
  },

  createBetaLead(input: CreateBetaLeadInput) {
    const data = readStoredData();
    const lead = createDefaultBetaLead(input);
    return persist({ ...data, betaLeads: [lead, ...data.betaLeads] });
  },

  updateBetaLead(id: string, updates: UpdateBetaLeadInput) {
    const data = readStoredData();
    return persist({
      ...data,
      betaLeads: data.betaLeads.map((lead) =>
        lead.id === id ? { ...lead, ...updates, updatedAt: new Date().toISOString() } : lead
      ),
    });
  },

  deleteBetaLead(id: string) {
    const data = readStoredData();
    return persist({
      ...data,
      betaLeads: data.betaLeads.filter((lead) => lead.id !== id),
    });
  },

  getFullAppData() {
    return readStoredData();
  },

  replaceFullAppData(data: UstaDefteriData) {
    return persist(data);
  },

  resetDemoData(options: ResetDemoDataOptions = {}) {
    const current = readStoredData();
    const seed = getSeedData();
    const preserveCompanySettings = options.preserveCompanySettings ?? true;
    const preserveOnboardingState = options.preserveOnboardingState ?? true;
    const companySettings = preserveCompanySettings
      ? {
          ...current.companySettings,
          hasCompletedOnboarding: preserveOnboardingState
            ? current.companySettings.hasCompletedOnboarding
            : seed.companySettings.hasCompletedOnboarding,
        }
      : seed.companySettings;

    return persist({
      customers: seed.customers,
      serviceJobs: seed.serviceJobs,
      companySettings,
      formShareTokens: [],
      betaLeads: current.betaLeads,
    });
  },

  createFormShareToken(jobId, options) {
    const data = readStoredData();
    const token = createDefaultFormShareToken(jobId, options);
    persist({ ...data, formShareTokens: [token, ...data.formShareTokens] });
    return token;
  },

  getFormShareTokenByToken(tokenText) {
    const token = readStoredData().formShareTokens.find((item) => item.token === tokenText);
    if (!token) return undefined;
    if (token.status === "revoked") return token;
    if (token.expiresAt && new Date(token.expiresAt).getTime() < Date.now()) {
      return { ...token, status: "expired" };
    }
    return token;
  },

  revokeFormShareToken(tokenId) {
    const data = readStoredData();
    return persist({
      ...data,
      formShareTokens: data.formShareTokens.map((token) =>
        token.id === tokenId ? { ...token, status: "revoked" } : token
      ),
    });
  },

  markFormShareTokenUsed(tokenId) {
    const data = readStoredData();
    return persist({
      ...data,
      formShareTokens: data.formShareTokens.map((token) =>
        token.id === tokenId && token.status === "active"
          ? { ...token, usedAt: new Date().toISOString() }
          : token
      ),
    });
  },

  getFormShareTokensForJob(jobId) {
    return readStoredData().formShareTokens.filter((token) => token.jobId === jobId);
  },
};
