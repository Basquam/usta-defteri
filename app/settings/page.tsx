"use client";

import { ChangeEvent, FormEvent, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AppShell } from "@/components/AppShell";
import { EmptyState } from "@/components/EmptyState";
import { PageHeader } from "@/components/PageHeader";
import { SectionCard } from "@/components/SectionCard";
import {
  createBackupPayload,
  downloadBackupFile,
  restoreBackupPayload,
  validateBackupPayload,
} from "@/lib/backup";
import { getDataMode } from "@/lib/config";
import { getLocalStorageUsageBytes } from "@/lib/data/keys";
import { getActiveDataMode } from "@/lib/data/repository";
import { demoScenarios, type DemoScenarioId, getDemoScenarioById } from "@/lib/demo-scenarios";
import { formatDateTime } from "@/lib/format";
import { isServicePhoto } from "@/lib/photos";
import { formatLimit, getCurrentPlan, getUsageStats, planDefinitions, type PlanId } from "@/lib/plans";
import { useAuth } from "@/lib/use-auth";
import { useUstaDefteriStore } from "@/lib/use-usta-defteri-store";
import { betaContactLink } from "@/lib/whatsapp";

export default function SettingsPage() {
  const router = useRouter();
  const { user, isAuthenticated, isSupabaseMode, signOut } = useAuth();
  const {
    data,
    isReady,
    savedAt,
    replaceData,
    updateCompanySettings,
    restartOnboarding,
    resetDemoData,
  } = useUstaDefteriStore();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    companyName: "",
    phone: "",
    logoUrl: "",
    iban: "",
    reportFooterText: "",
  });

  useEffect(() => {
    if (data?.companySettings) {
      setForm({
        companyName: data.companySettings.companyName,
        phone: data.companySettings.phone,
        logoUrl: data.companySettings.logoUrl,
        iban: data.companySettings.iban,
        reportFooterText: data.companySettings.reportFooterText,
      });
    }
  }, [data?.companySettings]);

  function updateField(field: keyof typeof form, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (!form.companyName.trim() || !form.phone.trim()) {
      setMessage("Eksik alanları kontrol edin.");
      return;
    }

    if (!data) return;
    updateCompanySettings({
      ...data.companySettings,
      companyName: form.companyName.trim(),
      phone: form.phone.trim(),
      logoUrl: form.logoUrl.trim(),
      iban: form.iban.trim(),
      reportFooterText: form.reportFooterText.trim(),
    });
    setMessage("Kaydedildi.");
  }

  function handleRestartOnboarding() {
    setError("");
    restartOnboarding();
    router.push("/onboarding");
  }

  function handleExportBackup() {
    if (!data) return;

    setError("");
    const exportedAt = new Date().toISOString();
    const nextData = {
      ...data,
      companySettings: {
        ...data.companySettings,
        lastBackupAt: exportedAt,
      },
    };
    replaceData(nextData);
    downloadBackupFile(createBackupPayload(nextData, exportedAt));
    setMessage("Yedek dosyası indirildi.");
  }

  async function handleImportBackup(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setMessage("");
    setError("");

    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as unknown;
      if (!validateBackupPayload(parsed)) {
        setError("Bu dosya geçerli bir Usta Defteri yedeği gibi görünmüyor.");
        return;
      }

      if (activeDataMode === "local") {
        const projectedMb = text.length / (1024 * 1024);
        if (projectedMb > 5) {
          setError(
            "Bu yedek dosyası demo depolama limitini aşabilir. Daha küçük bir yedek dosyası deneyin veya Supabase modunu kullanın."
          );
          return;
        }
        if (projectedMb > 3) {
          const acceptedSizeWarning = window.confirm(
            "Bu yedek dosyası demo depolama alanını doldurabilir. İçe aktarmadan önce mevcut verinizi dışa aktardığınızdan emin olun. Devam etmek istiyor musunuz?"
          );
          if (!acceptedSizeWarning) return;
        }
      }

      const confirmed = window.confirm(
        "Bu işlem mevcut müşteri, iş ve ayar verilerini yedekten gelen verilerle değiştirecek. Devam etmek istiyor musunuz?"
      );
      if (!confirmed) return;

      replaceData(restoreBackupPayload(parsed));
      setMessage(
        "Yedek başarıyla geri yüklendi. Fotoğraflar yedek dosyasının içinde saklanır; çok büyük yedek dosyaları tarayıcı sınırlarına takılabilir."
      );
      window.setTimeout(() => router.push("/dashboard"), 800);
    } catch {
      setError("Bu dosya geçerli bir Usta Defteri yedeği gibi görünmüyor.");
    }
  }

  function handleResetDemoData() {
    setError("");
    const confirmed = window.confirm(
      "Örnek müşteri ve servis işleri geri yüklenecek. Firma bilgileriniz ve kurulum durumunuz korunacak. Devam edilsin mi?"
    );

    if (!confirmed) return;
    resetDemoData();
    setMessage("Demo verileri yenilendi. Firma ayarları korundu.");
    window.setTimeout(() => router.push("/dashboard"), 500);
  }

  function handleLoadDemoScenario(scenarioId: DemoScenarioId) {
    if (!data) return;
    const scenario = getDemoScenarioById(scenarioId);
    const confirmed = window.confirm(
      `${scenario.label} yüklenecek. Mevcut müşteri, iş, hatırlatma ve form bağlantıları değiştirilecek. Devam edilsin mi?`
    );

    if (!confirmed) return;

    replaceData({
      customers: scenario.customers,
      serviceJobs: scenario.serviceJobs,
      formShareTokens: [],
      betaLeads: data.betaLeads,
      companySettings: {
        ...data.companySettings,
        currentPlanId: scenario.planId ?? data.companySettings.currentPlanId ?? "free",
      },
    });
    setMessage("Demo senaryosu yüklendi.");
    window.setTimeout(() => router.push("/dashboard"), 500);
  }

  async function handleSignOut() {
    await signOut();
    router.push("/auth/login");
  }

  function handlePlanChange(planId: PlanId) {
    if (!data) return;
    updateCompanySettings({
      ...data.companySettings,
      currentPlanId: planId,
    });
    setMessage("Paket güncellendi.");
  }

  const betaHref = betaContactLink(data?.companySettings);
  const activeDataMode = getActiveDataMode();
  const requestedDataMode = getDataMode();
  const isSupabaseFallback = requestedDataMode === "supabase" && activeDataMode === "local";

  return (
    <AppShell>
      <PageHeader
        title="Ayarlar"
        description="Firma bilgileri rapor önizlemesinde ve WhatsApp mesajlarında kullanılır."
      />

      {!isReady || !data ? (
        <EmptyState title="Yükleniyor" description="Firma ayarları hazırlanıyor." />
      ) : (
        <div className="space-y-4">
          <SectionCard title="Paket" eyebrow="Beta" id="plan">
            <div className="space-y-4">
              <p className="rounded-md bg-[var(--surface-muted)] p-3 text-sm leading-6 text-[var(--ink-muted)]">
                Beta/demo sürecinde paket seçimi manuel yapılır. Bu sınırlar satış paketi doğrulaması içindir.
              </p>
              <div className="grid gap-3 sm:grid-cols-3">
                <ReadOnlyRow label="Mevcut paket" value={getCurrentPlan(data.companySettings).label} />
                <ReadOnlyRow
                  label="Müşteri kullanımı"
                  value={`${data.customers.length} / ${formatLimit(getCurrentPlan(data.companySettings).maxCustomers)}`}
                />
                <ReadOnlyRow
                  label="Bu ay açılan iş"
                  value={`${getUsageStats(data.customers, data.serviceJobs).jobsThisMonth} / ${formatLimit(getCurrentPlan(data.companySettings).maxJobsPerMonth)}`}
                />
              </div>
              <label className="block text-sm font-bold text-[var(--foreground)]">
                Paket Seçimi
                <select
                  className="mt-2 min-h-12 w-full rounded-md border border-[var(--line)] bg-white px-3 py-3 text-base outline-none focus:border-[var(--accent)] sm:text-sm"
                  value={data.companySettings.currentPlanId ?? "free"}
                  onChange={(event) => handlePlanChange(event.target.value as PlanId)}
                >
                  {planDefinitions.map((plan) => (
                    <option key={plan.id} value={plan.id}>
                      {plan.label}
                    </option>
                  ))}
                </select>
              </label>
              <div className="grid gap-3 lg:grid-cols-4">
                {planDefinitions.map((plan) => (
                  <article
                    key={plan.id}
                    className={`rounded-lg border bg-white p-4 shadow-sm ${
                      plan.id === (data.companySettings.currentPlanId ?? "free")
                        ? "border-[var(--accent)]"
                        : "border-[var(--line)]"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-bold text-[var(--accent)]">{plan.label}</p>
                        <h3 className="mt-1 text-xl font-black">{plan.price}</h3>
                      </div>
                      {plan.recommended ? (
                        <span className="rounded bg-[var(--surface-muted)] px-2 py-1 text-xs font-bold text-[var(--accent-dark)]">
                          Önerilen
                        </span>
                      ) : null}
                    </div>
                    <ul className="mt-3 space-y-1 text-sm leading-6 text-[var(--ink-muted)]">
                      {plan.summary.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </article>
                ))}
              </div>
              <div className="rounded-lg border border-[var(--line)] bg-white p-4 shadow-sm">
                <h3 className="text-base font-bold">Beta kullanıma katılın</h3>
                <p className="mt-2 text-sm leading-6 text-[var(--ink-muted)]">
                  Beta kullanıma katılmak için işletme bilgilerinizi paylaşabilirsiniz.
                </p>
                {betaHref ? (
                  <a
                    href={betaHref}
                    className="mt-4 inline-flex min-h-10 w-full items-center justify-center rounded-md border border-[var(--accent)] bg-[var(--accent)] px-3 py-2 text-sm font-bold text-white"
                  >
                    WhatsApp'tan Bilgi Al
                  </a>
                ) : (
                  <p className="mt-4 rounded-md bg-[var(--surface-muted)] p-3 text-sm font-bold text-[var(--ink-muted)]">
                    Beta iletişim numarası henüz tanımlanmadı.
                  </p>
                )}
              </div>
            </div>
          </SectionCard>

          <SectionCard title="Beta Satış Notu">
            <div className="space-y-3">
              <ReadOnlyRow label="Mevcut paket" value={getCurrentPlan(data.companySettings).label} />
              <p className="rounded-md bg-[var(--surface-muted)] p-3 text-sm leading-6 text-[var(--ink-muted)]">
                İlk 10 işletme için 299 TL/ay erken kullanıcı teklifi. Servis Pro hedef fiyatı: 499 TL/ay.
                İlk 20 işletmeyle görüşme notlarını burada takip edebilirsiniz.
              </p>
              <div className="grid gap-2 sm:grid-cols-2">
                <Link
                  href="/beta"
                  className="inline-flex min-h-10 w-full items-center justify-center rounded-md border border-[var(--accent)] bg-[var(--accent)] px-3 py-2 text-sm font-bold text-white"
                >
                  Beta Takip Paneli
                </Link>
                <Link
                  href="/demo/sales"
                  className="inline-flex min-h-10 w-full items-center justify-center rounded-md border border-[var(--line)] bg-white px-3 py-2 text-sm font-bold text-[var(--accent-dark)]"
                >
                  Beta Satış Rehberi
                </Link>
              </div>
            </div>
          </SectionCard>

          {message ? (
            <p className="rounded-md border border-[var(--line)] bg-white p-3 text-sm font-bold text-[var(--accent-dark)]">
              {message}
            </p>
          ) : null}
          {error ? (
            <p className="rounded-md border border-[var(--danger)] bg-white p-3 text-sm font-bold text-[var(--danger)]">
              {error}
            </p>
          ) : null}

          <SectionCard title="Telefona Ekle">
            <p className="text-sm leading-6 text-[var(--ink-muted)]">
              Telefonda ana ekrana ekleyerek uygulama gibi kullanabilirsiniz. Chrome/Safari menüsünden
              &ldquo;Ana ekrana ekle&rdquo; seçeneğini kullanın.
            </p>
          </SectionCard>

          <SectionCard title="Kurulum Durumu">
            <div className="space-y-3">
              <ReadOnlyRow label="Firma" value={data.companySettings.companyName} />
              <ReadOnlyRow label="İşletme Türü" value={data.companySettings.businessType || "Belirtilmedi"} />
              <ReadOnlyRow label="Servis Şablonu" value={data.companySettings.primaryServiceType || "Belirtilmedi"} />
              <ReadOnlyRow
                label="Kurulum"
                value={data.companySettings.hasCompletedOnboarding ? "Tamamlandı" : "Tamamlanmadı"}
              />
              <button type="button" onClick={handleRestartOnboarding} className={outlineButton}>
                Kurulumu Tekrar Başlat
              </button>
            </div>
          </SectionCard>

          <SectionCard title="Veri Modu">
            <div className="space-y-2">
              <p className="text-base font-bold">
                {activeDataMode === "supabase" ? "Supabase Modu" : "Local Demo Modu"}
              </p>
              <p className="text-sm leading-6 text-[var(--ink-muted)]">
                {activeDataMode === "supabase"
                  ? "Veriler Supabase projenize kaydedilir."
                  : isSupabaseFallback
                    ? "Supabase ayarları bulunamadığı için local demo modu kullanılıyor."
                    : "Veriler bu tarayıcıda saklanır. Demo paylaşımı için uygundur."}
              </p>
              <ReadOnlyRow
                label="Auth Durumu"
                value={
                  isSupabaseMode
                    ? isAuthenticated
                      ? `Giriş yapıldı: ${user?.email ?? "E-posta yok"}`
                      : "Giriş yapılmadı"
                    : "Local Demo Modu"
                }
              />
              <ReadOnlyRow label="Firma" value={data.companySettings.companyName || "Belirtilmedi"} />
              <ReadOnlyRow
                label="Fotoğraf depolama"
                value={activeDataMode === "supabase" ? "Supabase Storage" : "Bu tarayıcı"}
              />
              {isSupabaseMode && isAuthenticated ? (
                <button type="button" onClick={handleSignOut} className={outlineButton}>
                  Çıkış Yap
                </button>
              ) : null}
            </div>
          </SectionCard>

          <SectionCard title="Demo Depolama Kullanımı">
            {activeDataMode === "supabase" ? (
              <p className="text-sm leading-6 text-[var(--ink-muted)]">
                Supabase modunda ana veri tarayıcı depolamasında tutulmaz.
              </p>
            ) : (
              <div className="space-y-2">
                <ReadOnlyRow label="Kullanım" value={formatStorageUsage(getLocalStorageUsageBytes())} />
                <p className={`rounded-md p-3 text-sm leading-6 ${storageUsageStyle(getLocalStorageUsageBytes())}`}>
                  {storageUsageMessage(getLocalStorageUsageBytes())}
                </p>
              </div>
            )}
          </SectionCard>

          <SectionCard title="Yedekleme">
            <div className="space-y-4">
              <p className="text-sm leading-6 text-[var(--ink-muted)]">
                Bu demo sürümünde veriler bu tarayıcıda saklanır. Verilerinizi kaybetmemek için yedek dosyası indirebilir, daha sonra geri yükleyebilirsiniz.
              </p>
              <p className="rounded-md bg-[var(--surface-muted)] p-3 text-sm leading-6 text-[var(--ink-muted)]">
                Form bağlantıları da yedek dosyasına dahil edilir.
              </p>
              {activeDataMode === "supabase" ? (
                <p className="rounded-md bg-[var(--surface-muted)] p-3 text-sm leading-6 text-[var(--ink-muted)]">
                  Supabase modunda fotoğraf dosyaları Storage alanında saklanır; JSON yedeği yalnızca kayıt bilgilerini içerir.
                </p>
              ) : null}
              <div className="grid gap-2 sm:grid-cols-2">
                <button type="button" onClick={handleExportBackup} className={primaryButton}>
                  Yedek Dosyası İndir
                </button>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className={outlineButton}
                >
                  Yedekten Geri Yükle
                </button>
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept=".json,application/json"
                className="hidden"
                onChange={handleImportBackup}
              />
            </div>
          </SectionCard>

          <SectionCard title="Yedek Bilgisi">
            <div className="grid gap-3 sm:grid-cols-2">
              <ReadOnlyRow label="Müşteri sayısı" value={String(data.customers.length)} />
              <ReadOnlyRow label="İş sayısı" value={String(data.serviceJobs.length)} />
              <ReadOnlyRow label="Beta adayı" value={String(data.betaLeads.length)} />
              <ReadOnlyRow
                label="Fotoğraf içeren iş sayısı"
                value={String(countJobsWithPhotos(data.serviceJobs))}
              />
              <ReadOnlyRow
                label="Son yedek"
                value={
                  data.companySettings.lastBackupAt
                    ? formatDateTime(data.companySettings.lastBackupAt)
                    : "Henüz yedek alınmadı"
                }
              />
            </div>
          </SectionCard>

          <SectionCard title="Demo Senaryosu Yükle">
            <div className="space-y-4">
              <p className="text-sm leading-6 text-[var(--ink-muted)]">
                Satış demosu için hazır akışlardan birini yükleyin. Firma ayarları, kurulum durumu ve mevcut paket korunur.
              </p>
              <div className="grid gap-3 lg:grid-cols-3">
                {demoScenarios.map((scenario) => (
                  <article key={scenario.id} className="rounded-lg border border-[var(--line)] bg-white p-4 shadow-sm">
                    <h3 className="text-base font-bold">{scenario.label}</h3>
                    <p className="mt-2 min-h-12 text-sm leading-6 text-[var(--ink-muted)]">
                      {scenario.description}
                    </p>
                    <button
                      type="button"
                      onClick={() =>
                        scenario.id === "standard" ? handleResetDemoData() : handleLoadDemoScenario(scenario.id)
                      }
                      className="mt-4 inline-flex min-h-10 w-full items-center justify-center rounded-md border border-[var(--accent)] bg-[var(--accent)] px-3 py-2 text-sm font-bold text-white"
                    >
                      Bu Demoyu Yükle
                    </button>
                  </article>
                ))}
              </div>
              <p className="rounded-md bg-[var(--surface-muted)] p-3 text-sm leading-6 text-[var(--warning)]">
                Senaryo yüklemeden önce gerçek verileriniz varsa yedek almanız önerilir.
              </p>
            </div>
          </SectionCard>

          <SectionCard title="Firma Bilgileri">
            <form className="space-y-4" onSubmit={handleSubmit}>
              <Field label="Firma Adı" value={form.companyName} required onChange={(value) => updateField("companyName", value)} />
              <Field label="Telefon" value={form.phone} required onChange={(value) => updateField("phone", value)} />
              <Field label="Logo URL" value={form.logoUrl} onChange={(value) => updateField("logoUrl", value)} />
              <Field label="IBAN" value={form.iban} onChange={(value) => updateField("iban", value)} />
              <Field label="Rapor Alt Metni" value={form.reportFooterText} textarea onChange={(value) => updateField("reportFooterText", value)} />
              {savedAt ? (
                <p className="text-sm font-bold text-[var(--accent-dark)]">Kaydedildi.</p>
              ) : null}
              <button type="submit" className={primaryButton}>
                Ayarları Kaydet
              </button>
            </form>
          </SectionCard>
        </div>
      )}
    </AppShell>
  );
}

const primaryButton =
  "inline-flex min-h-11 w-full items-center justify-center rounded-md border border-[var(--accent-dark)] bg-[var(--accent-dark)] px-4 py-2 text-center text-sm font-bold text-white shadow-sm";
const outlineButton =
  "inline-flex min-h-11 w-full items-center justify-center rounded-md border border-[var(--line)] bg-white px-4 py-2 text-center text-sm font-bold text-[var(--accent-dark)] shadow-sm";
const dangerButton =
  "inline-flex min-h-11 w-full items-center justify-center rounded-md border border-[var(--danger)] bg-white px-4 py-2 text-center text-sm font-bold text-[var(--danger)] shadow-sm";

function formatStorageUsage(bytes: number) {
  const mb = bytes / (1024 * 1024);
  if (mb < 1) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${mb.toFixed(1)} MB`;
}

function storageUsageMessage(bytes: number) {
  const mb = bytes / (1024 * 1024);
  const base =
    "Fotoğraflar demo modunda tarayıcıda saklanır. Çok fazla veya büyük fotoğraf depolama limitine takılabilir.";
  if (mb > 5) return `Depolama kullanımı yüksek. ${base}`;
  if (mb > 3) return `Depolama kullanımı artıyor. ${base}`;
  return base;
}

function storageUsageStyle(bytes: number) {
  const mb = bytes / (1024 * 1024);
  if (mb > 5) return "bg-red-50 text-[var(--danger)] font-bold";
  if (mb > 3) return "bg-[var(--surface-muted)] text-[var(--warning)] font-bold";
  return "bg-[var(--surface-muted)] text-[var(--ink-muted)]";
}

function countJobsWithPhotos(jobs: NonNullable<ReturnType<typeof useUstaDefteriStore>["data"]>["serviceJobs"]) {
  return jobs.filter((job) => {
    const photos = [...job.beforePhotos, ...job.afterPhotos];
    return photos.some((photo) => typeof photo === "string" || isServicePhoto(photo));
  }).length;
}

function ReadOnlyRow({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs font-bold uppercase tracking-[0.1em] text-[var(--ink-muted)]">{label}</p>
      <p className="mt-1 text-sm font-bold">{value}</p>
    </div>
  );
}

function Field({
  label,
  value,
  required,
  textarea,
  onChange,
}: {
  label: string;
  value: string;
  required?: boolean;
  textarea?: boolean;
  onChange: (value: string) => void;
}) {
  const className =
    "mt-2 min-h-12 w-full rounded-md border border-[var(--line)] bg-white px-3 py-3 text-base outline-none focus:border-[var(--accent)] sm:text-sm";

  return (
    <label className="block text-sm font-bold text-[var(--foreground)]">
      {label}
      {required ? <span className="text-[var(--danger)]"> *</span> : null}
      {textarea ? (
        <textarea className={className} rows={4} value={value} onChange={(event) => onChange(event.target.value)} />
      ) : (
        <input className={className} value={value} onChange={(event) => onChange(event.target.value)} />
      )}
    </label>
  );
}
