"use client";

import Link from "next/link";
import { AppShell } from "@/components/AppShell";
import { EmptyState } from "@/components/EmptyState";
import { PageHeader } from "@/components/PageHeader";
import { SectionCard } from "@/components/SectionCard";
import { getDemoScenarioById } from "@/lib/demo-scenarios";
import { useUstaDefteriStore } from "@/lib/use-usta-defteri-store";

export default function DemoPage() {
  const { data, isReady, replaceData } = useUstaDefteriStore();
  const jobs = data?.serviceJobs ?? [];
  const isKlimaKombiLoaded = jobs.some((job) => job.demoTag?.startsWith("Demo:"));
  const missingInfoJob = jobs.find((job) => job.demoTag?.includes("Eksik Bilgi")) ?? jobs.find((job) => job.status === "info_missing");
  const reportJob = jobs.find((job) => job.demoTag?.includes("Rapor")) ?? jobs.find((job) => job.status === "completed");
  const reminderJob = jobs.find((job) => job.demoTag?.includes("Bakım")) ?? jobs.find((job) => job.nextServiceDate);

  function loadKlimaKombiScenario() {
    if (!data) return;
    const scenario = getDemoScenarioById("klima-kombi");
    const confirmed = window.confirm(
      isKlimaKombiLoaded
        ? "Mevcut demo verileri silinip klima/kombi demo senaryosu yeniden yüklenecek. Devam edilsin mi?"
        : `${scenario.label} yüklenecek. Mevcut müşteri ve iş verileri değiştirilecek. Devam edilsin mi?`
    );
    if (!confirmed) return;

    replaceData({
      ...data,
      customers: scenario.customers,
      serviceJobs: scenario.serviceJobs,
      formShareTokens: [],
      companySettings: {
        ...data.companySettings,
        currentPlanId: scenario.planId ?? data.companySettings.currentPlanId ?? "free",
      },
    });
  }

  return (
    <AppShell>
      <PageHeader
        title="Usta Defteri Demo Akışı"
        description="3 dakikalık klima/kombi satış demosu. Küçük servis işletmesine gösterilecek ana değer akışı."
        actionHref="/settings#plan"
        actionLabel="Paketler"
      />

      {!isReady ? (
        <EmptyState title="Yükleniyor" description="Demo akışı hazırlanıyor." />
      ) : (
        <div className="space-y-4">
          <SectionCard title="0. Demo verisini yükle">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm leading-6 text-[var(--foreground)]">
                  Önce demo verisini yükleyin, sonra aşağıdaki adımlarla örnek işi açın.
                </p>
                <p className="mt-1 text-sm leading-6 text-[var(--ink-muted)]">
                  Bu akış Gitmeden Bil → Servis Çantası → Servis Kanıtı → Rapor → Bakım Hatırlatma değerini gösterir.
                </p>
                {isKlimaKombiLoaded ? (
                  <p className="mt-2 text-xs font-bold text-[var(--accent-dark)]">
                    Klima/kombi demo verisi hazır. Dashboard'dan akışı başlatabilirsiniz.
                  </p>
                ) : null}
              </div>
              <button
                type="button"
                onClick={loadKlimaKombiScenario}
                className="inline-flex min-h-10 shrink-0 items-center justify-center rounded-md border border-[var(--accent)] bg-[var(--accent)] px-4 py-2 text-sm font-bold text-white"
              >
                {isKlimaKombiLoaded ? "Demoyu Sıfırla" : "Klima/Kombi Demosunu Yükle"}
              </button>
            </div>
          </SectionCard>
          <SectionCard title="1. Dashboard">
            <DemoRow
              title="Günlük akışı göster"
              description="Açık işler, bekleyen raporlar ve bakım fırsatları tek ekranda görünür."
              href="/dashboard"
            />
          </SectionCard>
          <SectionCard title="2. Eksik bilgi problemi">
            <DemoRow
              title="Eksik bilgili işi aç"
              description="Müşteri WhatsApp'tan yazmıştır, ama marka/model veya uygun saat eksiktir."
              href={missingInfoJob ? `/jobs/${missingInfoJob.id}#gitmeden-bil` : "/jobs"}
            />
          </SectionCard>
          <SectionCard title="3. Gitmeden Bil formu">
            <DemoRow
              title="Müşteri form linkini oluştur"
              description="İşletme gitmeden önce bilgiyi toplar ve hazırlıksız servis çıkışını azaltır."
              href={missingInfoJob ? `/jobs/${missingInfoJob.id}#gitmeden-bil` : "/jobs"}
            />
          </SectionCard>
          <SectionCard title="4. Servis Çantası">
            <DemoRow
              title="Takım ve parça listesini kontrol et"
              description="İş tipine göre götürülecek takım ve parçalar önceden görünür."
              href={missingInfoJob ? `/jobs/${missingInfoJob.id}#servis-cantasi` : "/jobs"}
            />
          </SectionCard>
          <SectionCard title="5. Servis Kanıtı">
            <DemoRow
              title="Fotoğraf, işlem ve müşteri onayı"
              description="Servis sonrası kanıt ve notlar tek servis kaydında kalır."
              href={reportJob ? `/jobs/${reportJob.id}#servis-kaniti` : "/jobs"}
            />
          </SectionCard>
          <SectionCard title="6. Rapor">
            <DemoRow
              title="Yazdırılabilir raporu aç"
              description="Müşteriye profesyonel servis raporu WhatsApp'tan paylaşılabilir."
              href={reportJob ? `/reports/${reportJob.id}` : "/jobs"}
            />
          </SectionCard>
          <SectionCard title="7. Bakım Hatırlatma">
            <DemoRow
              title="Tekrar iş fırsatını yakala"
              description="Geçmiş müşterilerin bakım zamanı takip edilir ve WhatsApp hatırlatması hazırlanır."
              href={reminderJob ? "/reminders" : "/settings"}
            />
          </SectionCard>
          <SectionCard title="8. Beta takibi (opsiyonel)">
            <DemoRow
              title="Görüşme notunu kaydet"
              description="Demo sonrası işletmeyi ve fiyat geri bildirimini beta panelinde takip edin."
              href="/beta"
            />
          </SectionCard>
        </div>
      )}
    </AppShell>
  );
}

function DemoRow({ title, description, href }: { title: string; description: string; href: string }) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h3 className="text-base font-bold">{title}</h3>
        <p className="mt-1 text-sm leading-6 text-[var(--ink-muted)]">{description}</p>
      </div>
      <Link
        href={href}
        className="inline-flex min-h-10 shrink-0 items-center justify-center rounded-md border border-[var(--accent)] bg-[var(--accent)] px-4 py-2 text-sm font-bold text-white"
      >
        Aç
      </Link>
    </div>
  );
}
