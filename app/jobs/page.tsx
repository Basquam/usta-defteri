"use client";

import { useState } from "react";
import { AppShell } from "@/components/AppShell";
import { EmptyState } from "@/components/EmptyState";
import { JobCard } from "@/components/JobCard";
import { PageHeader } from "@/components/PageHeader";
import {
  getChecklistProgress,
  getJobReadinessState,
  needsReportCompletion,
} from "@/lib/job-workflow";
import { normalizeSearch } from "@/lib/format";
import { useUstaDefteriStore } from "@/lib/use-usta-defteri-store";

type JobFilter =
  | "all"
  | "today"
  | "missing_info"
  | "bag_not_ready"
  | "ready_to_go"
  | "in_service"
  | "report_needed"
  | "payment_pending"
  | "closed";

const filters: Array<{ label: string; value: JobFilter }> = [
  { label: "Tümü", value: "all" },
  { label: "Bugün", value: "today" },
  { label: "Eksik Bilgi", value: "missing_info" },
  { label: "Çanta Hazır Değil", value: "bag_not_ready" },
  { label: "Gitmeye Hazır", value: "ready_to_go" },
  { label: "Serviste", value: "in_service" },
  { label: "Rapor Bekliyor", value: "report_needed" },
  { label: "Ödeme Bekliyor", value: "payment_pending" },
  { label: "Kapandı", value: "closed" },
];

function isToday(isoDate: string) {
  return new Date(isoDate).toDateString() === new Date().toDateString();
}

export default function JobsPage() {
  const { data, isReady, getCustomerForJob } = useUstaDefteriStore();
  const [activeFilter, setActiveFilter] = useState<JobFilter>("all");
  const [search, setSearch] = useState("");
  const jobs = data?.serviceJobs ?? [];
  const query = normalizeSearch(search);
  const filteredJobs = jobs.filter((job) => {
    const customer = getCustomerForJob(job);
    const readiness = getJobReadinessState(job, customer);

    if (activeFilter === "all") {
      // pass
    } else if (activeFilter === "today") {
      if (!isToday(job.createdAt)) return false;
    } else if (activeFilter === "report_needed") {
      if (!needsReportCompletion(job)) return false;
    } else if (activeFilter === "bag_not_ready") {
      if (getChecklistProgress(job).unchecked === 0) return false;
    } else if (readiness !== activeFilter) {
      return false;
    }

    if (!query) return true;

    return [
      job.title,
      job.serviceType,
      job.deviceCategory,
      job.brand,
      job.model,
      job.issueDescription,
      job.customerNote,
      job.address,
      customer?.name,
      customer?.phone,
    ].some((field) => normalizeSearch(field ?? "").includes(query));
  });

  return (
    <AppShell>
      <PageHeader
        title="Servis İşleri"
        description="Günlük akışta hangi işin neye ihtiyacı olduğunu hızlıca gör."
        actionHref="/jobs/new"
        actionLabel="Yeni İş"
      />

      <div className="mb-4">
        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="İş, müşteri, cihaz veya adres ara"
          className="min-h-12 w-full rounded-md border border-[var(--line)] bg-white px-3 py-3 text-base outline-none focus:border-[var(--accent)] sm:text-sm"
        />
        {query ? (
          <p className="mt-2 text-xs font-bold text-[var(--ink-muted)]">{filteredJobs.length} sonuç</p>
        ) : null}
      </div>

      <div className="mb-4 flex gap-2 overflow-x-auto pb-1">
        {filters.map((filter) => (
          <button
            key={filter.value}
            type="button"
            onClick={() => setActiveFilter(filter.value)}
            className={`shrink-0 rounded-md border px-3 py-2 text-sm font-bold ${
              activeFilter === filter.value
                ? "border-[var(--accent)] bg-[var(--accent)] text-white"
                : "border-[var(--line)] bg-white text-[var(--ink-muted)]"
            }`}
          >
            {filter.label}
          </button>
        ))}
      </div>

      {!isReady ? (
        <EmptyState title="Yükleniyor" description="Servis defteri hazırlanıyor." />
      ) : filteredJobs.length === 0 && query ? (
        <EmptyState title="Sonuç yok" description="Aramanızla eşleşen servis işi bulunamadı." />
      ) : filteredJobs.length === 0 ? (
        <EmptyState
          title={activeFilter === "all" ? "Henüz servis işi yok" : "Bu filtrede iş yok"}
          description={
            activeFilter === "all"
              ? "WhatsApp'tan gelen işi kaybetmemek için ilk iş kartını oluştur."
              : "Günlük servis akışına uygun işler burada listelenir."
          }
          actionHref="/jobs/new"
          actionLabel="İş Oluştur"
        />
      ) : (
        <div className="space-y-3">
          {filteredJobs.map((job) => (
            <JobCard key={job.id} job={job} customer={getCustomerForJob(job)} />
          ))}
        </div>
      )}
    </AppShell>
  );
}
