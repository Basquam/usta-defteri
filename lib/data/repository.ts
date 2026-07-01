import { getDataMode, type DataMode } from "@/lib/config";
import { hasSupabaseConfig } from "@/lib/supabase/client";
import { getSeedData, normalizeAppData } from "./defaults";
import type { DataAdapter } from "./data-adapter";
import { localStorageAdapter } from "./local-storage-adapter";
import { supabaseAdapter } from "./supabase-adapter";
import type {
  ResetDemoDataOptions,
  UpdateCustomerInput,
  UpdateServiceJobInput,
  UstaDefteriData,
} from "./types";

function getAdapter(): DataAdapter {
  const mode = getDataMode();

  if (mode === "supabase") {
    if (hasSupabaseConfig()) return supabaseAdapter;
    console.warn("Supabase env eksik veya geçersiz. LocalStorage moduna dönülüyor.");
  }

  return localStorageAdapter;
}

export function getActiveDataMode(): DataMode {
  return getDataMode() === "supabase" && hasSupabaseConfig() ? "supabase" : "local";
}

export async function getFullAppData() {
  return getAdapter().getFullAppData();
}

export async function replaceFullAppData(data: UstaDefteriData) {
  return getAdapter().replaceFullAppData(data);
}

export async function getCustomers() {
  return getAdapter().getCustomers();
}

export async function getCustomerById(id: string) {
  return getAdapter().getCustomerById(id);
}

export async function createCustomer(input: Parameters<DataAdapter["createCustomer"]>[0]) {
  return getAdapter().createCustomer(input);
}

export async function updateCustomer(id: string, updates: Parameters<DataAdapter["updateCustomer"]>[1]) {
  return getAdapter().updateCustomer(id, updates);
}

export async function deleteCustomer(id: string) {
  return getAdapter().deleteCustomer(id);
}

export async function getJobs() {
  return getAdapter().getJobs();
}

export async function getJobById(id: string) {
  return getAdapter().getJobById(id);
}

export async function createJob(input: Parameters<DataAdapter["createJob"]>[0]) {
  return getAdapter().createJob(input);
}

export async function updateJob(id: string, updates: Parameters<DataAdapter["updateJob"]>[1]) {
  return getAdapter().updateJob(id, updates);
}

export async function deleteJob(id: string) {
  return getAdapter().deleteJob(id);
}

export async function addJobPhoto(
  jobId: string,
  photoType: Parameters<DataAdapter["addJobPhoto"]>[1],
  file: File,
  source: Parameters<DataAdapter["addJobPhoto"]>[3]
) {
  return getAdapter().addJobPhoto(jobId, photoType, file, source);
}

export async function deleteJobPhoto(jobId: string, photoId: string) {
  return getAdapter().deleteJobPhoto(jobId, photoId);
}

export async function getCompanySettings() {
  return getAdapter().getCompanySettings();
}

export async function updateCompanySettings(updates: Parameters<DataAdapter["updateCompanySettings"]>[0]) {
  return getAdapter().updateCompanySettings(updates);
}

export async function getBetaLeads() {
  return getAdapter().getBetaLeads();
}

export async function getBetaLeadById(id: string) {
  return getAdapter().getBetaLeadById(id);
}

export async function createBetaLead(input: Parameters<DataAdapter["createBetaLead"]>[0]) {
  return getAdapter().createBetaLead(input);
}

export async function updateBetaLead(id: string, updates: Parameters<DataAdapter["updateBetaLead"]>[1]) {
  return getAdapter().updateBetaLead(id, updates);
}

export async function deleteBetaLead(id: string) {
  return getAdapter().deleteBetaLead(id);
}

export async function updateCustomerAndJob(
  customerId: string,
  customerUpdates: UpdateCustomerInput,
  jobId: string,
  jobUpdates: UpdateServiceJobInput
) {
  const adapter = getAdapter();
  const data = await adapter.getFullAppData();
  return adapter.replaceFullAppData({
    ...data,
    customers: data.customers.map((customer) =>
      customer.id === customerId ? { ...customer, ...customerUpdates } : customer
    ),
    serviceJobs: data.serviceJobs.map((job) =>
      job.id === jobId ? { ...job, ...jobUpdates, updatedAt: new Date().toISOString() } : job
    ),
  });
}

export async function resetDemoData(options: ResetDemoDataOptions = {}) {
  return getAdapter().resetDemoData(options);
}

export async function createFormShareToken(jobId: string, options?: Parameters<DataAdapter["createFormShareToken"]>[1]) {
  return getAdapter().createFormShareToken(jobId, options);
}

export async function getFormShareTokenByToken(token: string) {
  return getAdapter().getFormShareTokenByToken(token);
}

export async function revokeFormShareToken(tokenId: string) {
  return getAdapter().revokeFormShareToken(tokenId);
}

export async function markFormShareTokenUsed(tokenId: string) {
  return getAdapter().markFormShareTokenUsed(tokenId);
}

export async function getFormShareTokensForJob(jobId: string) {
  return getAdapter().getFormShareTokensForJob(jobId);
}

export { getSeedData, normalizeAppData };
