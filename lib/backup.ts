import type { BetaLead, CompanySettings, Customer, FormShareToken, ServiceJob } from "./types";
import type { UstaDefteriData } from "./storage";
import { normalizeAppData } from "./data/defaults";

export type UstaDefteriBackup = {
  appName: "Usta Defteri";
  version: 1;
  exportedAt: string;
  customers: Customer[];
  jobs: ServiceJob[];
  companySettings: CompanySettings;
  formShareTokens: FormShareToken[];
  betaLeads: BetaLead[];
};

export function createBackupPayload(
  data: UstaDefteriData,
  exportedAt = new Date().toISOString()
): UstaDefteriBackup {
  return {
    appName: "Usta Defteri",
    version: 1,
    exportedAt,
    customers: data.customers,
    jobs: data.serviceJobs,
    companySettings: data.companySettings,
    formShareTokens: data.formShareTokens,
    betaLeads: data.betaLeads,
  };
}

export function getBackupFileName(date = new Date()) {
  const day = date.toISOString().slice(0, 10);
  return `usta-defteri-yedek-${day}.json`;
}

export function downloadBackupFile(payload: UstaDefteriBackup) {
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = getBackupFileName(new Date(payload.exportedAt));
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export function validateBackupPayload(value: unknown): value is UstaDefteriBackup {
  if (!value || typeof value !== "object") return false;

  const backup = value as Partial<UstaDefteriBackup>;
  return (
    backup.appName === "Usta Defteri" &&
    typeof backup.version === "number" &&
    Array.isArray(backup.customers) &&
    Array.isArray(backup.jobs) &&
    (backup.formShareTokens === undefined || Array.isArray(backup.formShareTokens)) &&
    (backup.betaLeads === undefined || Array.isArray(backup.betaLeads)) &&
    Boolean(backup.companySettings) &&
    typeof backup.companySettings === "object"
  );
}

export function restoreBackupPayload(payload: UstaDefteriBackup): UstaDefteriData {
  return normalizeAppData({
    customers: payload.customers,
    serviceJobs: payload.jobs,
    companySettings: payload.companySettings,
    formShareTokens: payload.formShareTokens ?? [],
    betaLeads: payload.betaLeads ?? [],
  });
}
