"use client";

import { useEffect, useMemo, useState } from "react";
import {
  createBetaLead as repositoryCreateBetaLead,
  createCustomer as repositoryCreateCustomer,
  createFormShareToken as repositoryCreateFormShareToken,
  createJob as repositoryCreateJob,
  addJobPhoto as repositoryAddJobPhoto,
  deleteJobPhoto as repositoryDeleteJobPhoto,
  getFullAppData,
  getFormShareTokensForJob as repositoryGetFormShareTokensForJob,
  markFormShareTokenUsed as repositoryMarkFormShareTokenUsed,
  replaceFullAppData,
  revokeFormShareToken as repositoryRevokeFormShareToken,
  resetDemoData as repositoryResetDemoData,
  updateCompanySettings as repositoryUpdateCompanySettings,
  updateBetaLead as repositoryUpdateBetaLead,
  updateCustomer as repositoryUpdateCustomer,
  updateCustomerAndJob,
  updateJob as repositoryUpdateJob,
} from "./data/repository";
import type { UstaDefteriData } from "./data/types";
import type { BetaLead, CompanySettings, Customer, ServiceJob } from "./types";

export function useUstaDefteriStore() {
  const [data, setData] = useState<UstaDefteriData | null>(null);
  const [savedAt, setSavedAt] = useState<number | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    getFullAppData()
      .then((nextData) => {
        setData(nextData);
        setError("");
      })
      .catch((loadError) => {
        console.error("Veriler yüklenirken bir sorun oluştu.", loadError);
        setError("Veriler yüklenirken bir sorun oluştu.");
      });
  }, []);

  async function persist(nextData: UstaDefteriData) {
    try {
      const storedData = await replaceFullAppData(nextData);
      setData(storedData);
      setSavedAt(Date.now());
      setError("");
    } catch (saveError) {
      console.error("Kayıt yapılırken bir sorun oluştu.", saveError);
      setError(
        saveError instanceof DOMException && saveError.name === "QuotaExceededError"
          ? "Demo depolama alanı doldu. Fotoğraf boyutunu azaltın veya bazı fotoğrafları silin."
          : "Kayıt yapılırken bir sorun oluştu."
      );
    }
  }

  function replaceData(nextData: UstaDefteriData) {
    void persist(nextData);
  }

  function addCustomer(customer: Customer) {
    repositoryCreateCustomer(customer)
      .then((nextData) => {
        setData(nextData);
        setSavedAt(Date.now());
        setError("");
      })
      .catch((saveError) => {
        console.error("Kayıt yapılırken bir sorun oluştu.", saveError);
        setError("Kayıt yapılırken bir sorun oluştu.");
      });
  }

  function updateCustomer(customerId: string, updates: Partial<Customer>) {
    repositoryUpdateCustomer(customerId, updates)
      .then((nextData) => {
        setData(nextData);
        setSavedAt(Date.now());
        setError("");
      })
      .catch((saveError) => {
        console.error("Kayıt yapılırken bir sorun oluştu.", saveError);
        setError("Kayıt yapılırken bir sorun oluştu.");
      });
  }

  function addServiceJob(job: ServiceJob) {
    repositoryCreateJob(job)
      .then((nextData) => {
        setData(nextData);
        setSavedAt(Date.now());
        setError("");
      })
      .catch((saveError) => {
        console.error("Kayıt yapılırken bir sorun oluştu.", saveError);
        setError("Kayıt yapılırken bir sorun oluştu.");
      });
  }

  function updateServiceJob(jobId: string, updates: Partial<ServiceJob>) {
    repositoryUpdateJob(jobId, updates)
      .then((nextData) => {
        setData(nextData);
        setSavedAt(Date.now());
        setError("");
      })
      .catch((saveError) => {
        console.error("Kayıt yapılırken bir sorun oluştu.", saveError);
        setError("Kayıt yapılırken bir sorun oluştu.");
      });
  }

  function addJobPhoto(jobId: string, photoType: "before" | "after", file: File, source: "business" | "customer") {
    return repositoryAddJobPhoto(jobId, photoType, file, source)
      .then((nextData) => {
        setData(nextData);
        setSavedAt(Date.now());
        setError("");
        return nextData;
      })
      .catch((saveError) => {
        console.error("Fotoğraf yüklenirken bir sorun oluştu.", saveError);
        setError(
          saveError instanceof DOMException && saveError.name === "QuotaExceededError"
            ? "Demo depolama alanı doldu. Fotoğraf boyutunu azaltın veya bazı fotoğrafları silin."
            : "Fotoğraf yüklenirken bir sorun oluştu."
        );
        throw saveError;
      });
  }

  function deleteJobPhoto(jobId: string, photoId: string) {
    return repositoryDeleteJobPhoto(jobId, photoId)
      .then((nextData) => {
        setData(nextData);
        setSavedAt(Date.now());
        setError("");
        return nextData;
      })
      .catch((saveError) => {
        console.error("Fotoğraf silinirken bir sorun oluştu.", saveError);
        setError("Fotoğraf silinirken bir sorun oluştu.");
        throw saveError;
      });
  }

  function updateCustomerAndServiceJob(
    customerId: string,
    customerUpdates: Partial<Customer>,
    jobId: string,
    jobUpdates: Partial<ServiceJob>
  ) {
    updateCustomerAndJob(customerId, customerUpdates, jobId, jobUpdates)
      .then((nextData) => {
        setData(nextData);
        setSavedAt(Date.now());
        setError("");
      })
      .catch((saveError) => {
        console.error("Kayıt yapılırken bir sorun oluştu.", saveError);
        setError("Kayıt yapılırken bir sorun oluştu.");
      });
  }

  function updateCompanySettings(settings: CompanySettings) {
    repositoryUpdateCompanySettings(settings)
      .then((nextData) => {
        setData(nextData);
        setSavedAt(Date.now());
        setError("");
      })
      .catch((saveError) => {
        console.error("Kayıt yapılırken bir sorun oluştu.", saveError);
        setError("Kayıt yapılırken bir sorun oluştu.");
      });
  }

  function addBetaLead(lead: BetaLead) {
    return repositoryCreateBetaLead(lead)
      .then((nextData) => {
        setData(nextData);
        setSavedAt(Date.now());
        setError("");
        return nextData;
      })
      .catch((saveError) => {
        console.error("Beta adayı kaydedilirken bir sorun oluştu.", saveError);
        setError("Beta adayı kaydedilirken bir sorun oluştu.");
        throw saveError;
      });
  }

  function updateBetaLead(leadId: string, updates: Partial<BetaLead>) {
    return repositoryUpdateBetaLead(leadId, updates)
      .then((nextData) => {
        setData(nextData);
        setSavedAt(Date.now());
        setError("");
        return nextData;
      })
      .catch((saveError) => {
        console.error("Beta adayı güncellenirken bir sorun oluştu.", saveError);
        setError("Beta adayı güncellenirken bir sorun oluştu.");
        throw saveError;
      });
  }

  function restartOnboarding() {
    if (!data) return;
    persist({
      ...data,
      companySettings: {
        ...data.companySettings,
        hasCompletedOnboarding: false,
      },
    });
  }

  function resetDemoData() {
    repositoryResetDemoData({
      preserveCompanySettings: true,
      preserveOnboardingState: true,
    })
      .then((nextData) => {
        setData(nextData);
        setSavedAt(Date.now());
        setError("");
      })
      .catch((saveError) => {
        console.error("Kayıt yapılırken bir sorun oluştu.", saveError);
        setError("Kayıt yapılırken bir sorun oluştu.");
      });
  }

  function createFormShareToken(jobId: string) {
    return repositoryCreateFormShareToken(jobId, { expiresInDays: 7 }).then((token) => {
      setData((current) =>
        current
          ? { ...current, formShareTokens: [token, ...current.formShareTokens] }
          : current
      );
      setSavedAt(Date.now());
      return token;
    });
  }

  function revokeFormShareToken(tokenId: string) {
    return repositoryRevokeFormShareToken(tokenId).then((nextData) => {
      setData(nextData);
      setSavedAt(Date.now());
      return nextData;
    });
  }

  function markFormShareTokenUsed(tokenId: string) {
    return repositoryMarkFormShareTokenUsed(tokenId).then((nextData) => {
      setData(nextData);
      setSavedAt(Date.now());
      return nextData;
    });
  }

  function getFormShareTokensForJob(jobId: string) {
    return repositoryGetFormShareTokensForJob(jobId);
  }

  const helpers = useMemo(() => {
    const customers = data?.customers ?? [];
    const serviceJobs = data?.serviceJobs ?? [];
    const betaLeads = data?.betaLeads ?? [];

    return {
      getCustomerById: (id: string) => customers.find((customer) => customer.id === id),
      getJobById: (id: string) => serviceJobs.find((job) => job.id === id),
      getBetaLeadById: (id: string) => betaLeads.find((lead) => lead.id === id),
      getCustomerForJob: (job: ServiceJob) =>
        customers.find((customer) => customer.id === job.customerId),
    };
  }, [data]);

  return {
    data,
    isReady: data !== null,
    savedAt,
    error,
    replaceData,
    addCustomer,
    updateCustomer,
    addServiceJob,
    updateServiceJob,
    addJobPhoto,
    deleteJobPhoto,
    updateCustomerAndServiceJob,
    updateCompanySettings,
    addBetaLead,
    updateBetaLead,
    restartOnboarding,
    resetDemoData,
    createFormShareToken,
    revokeFormShareToken,
    markFormShareTokenUsed,
    getFormShareTokensForJob,
    ...helpers,
  };
}
