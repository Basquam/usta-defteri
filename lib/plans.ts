import type { CompanySettings, ServiceJob } from "./types";

export type PlanId = "free" | "starter" | "pro" | "team";
export type LimitValue = number | "unlimited";
export type PlanFeature =
  | "preServiceForm"
  | "photoProof"
  | "printReport"
  | "maintenanceReminders"
  | "teamFeatures"
  | "backup";

export type PlanDefinition = {
  id: PlanId;
  label: string;
  price: string;
  recommended?: boolean;
  maxCustomers: LimitValue;
  maxJobsPerMonth: LimitValue;
  canUsePreServiceForm: boolean;
  canUsePhotoProof: boolean | "limited";
  maxPhotosPerJob: number;
  canUsePrintReport: boolean;
  reportWatermark: boolean;
  canUseMaintenanceReminders: boolean;
  canUseTeamFeatures: boolean;
  canUseBackup: boolean;
  summary: string[];
};

export type UsageStats = {
  customerCount: number;
  jobsThisMonth: number;
};

export const planDefinitions: PlanDefinition[] = [
  {
    id: "free",
    label: "Demo",
    price: "Ücretsiz",
    maxCustomers: 5,
    maxJobsPerMonth: 10,
    canUsePreServiceForm: true,
    canUsePhotoProof: "limited",
    maxPhotosPerJob: 2,
    canUsePrintReport: true,
    reportWatermark: true,
    canUseMaintenanceReminders: false,
    canUseTeamFeatures: false,
    canUseBackup: true,
    summary: ["5 müşteri", "Ayda 10 iş", "İş başına 2 fotoğraf", "Demo filigranı"],
  },
  {
    id: "starter",
    label: "Başlangıç",
    price: "199 TL / ay",
    maxCustomers: 50,
    maxJobsPerMonth: 30,
    canUsePreServiceForm: true,
    canUsePhotoProof: true,
    maxPhotosPerJob: 5,
    canUsePrintReport: true,
    reportWatermark: true,
    canUseMaintenanceReminders: false,
    canUseTeamFeatures: false,
    canUseBackup: true,
    summary: ["50 müşteri", "Ayda 30 iş", "Servis öncesi form", "Temel rapor"],
  },
  {
    id: "pro",
    label: "Servis Pro",
    price: "499 TL / ay",
    recommended: true,
    maxCustomers: "unlimited",
    maxJobsPerMonth: "unlimited",
    canUsePreServiceForm: true,
    canUsePhotoProof: true,
    maxPhotosPerJob: 20,
    canUsePrintReport: true,
    reportWatermark: false,
    canUseMaintenanceReminders: true,
    canUseTeamFeatures: false,
    canUseBackup: true,
    summary: ["Sınırsız müşteri", "Sınırsız iş", "Fotoğraflı servis kanıtı", "Bakım hatırlatıcı"],
  },
  {
    id: "team",
    label: "Ekip",
    price: "899 TL / ay",
    maxCustomers: "unlimited",
    maxJobsPerMonth: "unlimited",
    canUsePreServiceForm: true,
    canUsePhotoProof: true,
    maxPhotosPerJob: 50,
    canUsePrintReport: true,
    reportWatermark: false,
    canUseMaintenanceReminders: true,
    canUseTeamFeatures: true,
    canUseBackup: true,
    summary: ["Ekip kullanımına hazır", "Geniş fotoğraf limiti", "Firma raporları", "Öncelikli destek"],
  },
];

export function isPlanId(value: unknown): value is PlanId {
  return value === "free" || value === "starter" || value === "pro" || value === "team";
}

export function getPlanById(planId?: string): PlanDefinition {
  return planDefinitions.find((plan) => plan.id === planId) ?? planDefinitions[0];
}

export function getCurrentPlan(settings?: Pick<CompanySettings, "currentPlanId">): PlanDefinition {
  return getPlanById(settings?.currentPlanId);
}

export function isUnlimited(value: LimitValue): value is "unlimited" {
  return value === "unlimited";
}

export function formatLimit(value: LimitValue) {
  return isUnlimited(value) ? "Sınırsız" : String(value);
}

export function getUsageStats(customers: unknown[], jobs: Pick<ServiceJob, "createdAt">[]): UsageStats {
  const now = new Date();
  return {
    customerCount: customers.length,
    jobsThisMonth: jobs.filter((job) => {
      const created = new Date(job.createdAt);
      return created.getFullYear() === now.getFullYear() && created.getMonth() === now.getMonth();
    }).length,
  };
}

export function canCreateCustomer(plan: PlanDefinition, usage: UsageStats) {
  return isUnlimited(plan.maxCustomers) || usage.customerCount < plan.maxCustomers;
}

export function canCreateJob(plan: PlanDefinition, usage: UsageStats) {
  return isUnlimited(plan.maxJobsPerMonth) || usage.jobsThisMonth < plan.maxJobsPerMonth;
}

export function canAddPhotoToJob(plan: PlanDefinition, job: Pick<ServiceJob, "beforePhotos" | "afterPhotos">, addCount = 1) {
  return job.beforePhotos.length + job.afterPhotos.length + addCount <= plan.maxPhotosPerJob;
}

export function canUseFeature(plan: PlanDefinition, feature: PlanFeature) {
  switch (feature) {
    case "preServiceForm":
      return plan.canUsePreServiceForm;
    case "photoProof":
      return Boolean(plan.canUsePhotoProof);
    case "printReport":
      return plan.canUsePrintReport;
    case "maintenanceReminders":
      return plan.canUseMaintenanceReminders;
    case "teamFeatures":
      return plan.canUseTeamFeatures;
    case "backup":
      return plan.canUseBackup;
  }
}

export function isNearLimit(current: number, limit: LimitValue) {
  return !isUnlimited(limit) && limit > 0 && current / limit >= 0.8;
}

export function getUpgradeMessage(feature: PlanFeature) {
  if (feature === "maintenanceReminders") {
    return "Bu özellik Servis Pro paketinde.";
  }
  if (feature === "photoProof") {
    return "Daha fazla fotoğraf için Servis Pro paketine geçebilirsiniz.";
  }
  return "Bu kullanım için paketinizi yükseltebilirsiniz.";
}
