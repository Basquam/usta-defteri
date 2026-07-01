"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getSeedData } from "@/lib/storage";
import { serviceTemplates } from "@/lib/service-templates";
import { useAuth } from "@/lib/use-auth";
import { useUstaDefteriStore } from "@/lib/use-usta-defteri-store";
import type { CompanySettings } from "@/lib/types";

const businessTypes = [
  "Klima servisi",
  "Kombi servisi",
  "Beyaz eşya servisi",
  "Elektrikçi",
  "Tesisatçı",
  "Mobilya / montaj",
  "Cam / PVC / alüminyum",
  "Genel teknik servis",
];

type StartMode = "demo" | "empty";

export default function OnboardingPage() {
  const router = useRouter();
  const { isAuthenticated, isLoading: isAuthLoading, isSupabaseMode } = useAuth();
  const { data, isReady, replaceData } = useUstaDefteriStore();
  const [step, setStep] = useState(1);
  const [message, setMessage] = useState("");
  const [form, setForm] = useState({
    companyName: "",
    phone: "",
    iban: "",
    reportFooterText: "Servisimizle ilgili sorularınız için bizimle iletişime geçebilirsiniz.",
    businessType: "",
    primaryTemplateId: "",
    preferredStartMode: "demo" as StartMode,
  });

  const selectedTemplate = useMemo(
    () => serviceTemplates.find((template) => template.id === form.primaryTemplateId),
    [form.primaryTemplateId]
  );

  useEffect(() => {
    if (isSupabaseMode && !isAuthLoading && !isAuthenticated) {
      router.replace("/auth/login");
    }
  }, [isAuthenticated, isAuthLoading, isSupabaseMode, router]);

  useEffect(() => {
    if (data?.companySettings) {
      setForm((current) => ({
        ...current,
        companyName: data.companySettings.companyName || current.companyName,
        phone: data.companySettings.phone || current.phone,
        iban: data.companySettings.iban || current.iban,
        reportFooterText: data.companySettings.reportFooterText || current.reportFooterText,
        businessType: data.companySettings.businessType || current.businessType,
        primaryTemplateId: data.companySettings.primaryTemplateId || current.primaryTemplateId,
        preferredStartMode: data.companySettings.preferredStartMode || current.preferredStartMode,
      }));
    }
  }, [data?.companySettings]);

  function next() {
    if (step === 2 && (!form.companyName.trim() || !form.phone.trim())) {
      setMessage("Firma adı ve telefon zorunlu.");
      return;
    }
    setMessage("");
    setStep((current) => Math.min(current + 1, 6));
  }

  function back() {
    setMessage("");
    setStep((current) => Math.max(current - 1, 1));
  }

  function updateField<K extends keyof typeof form>(field: K, value: (typeof form)[K]) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function complete(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!data) return;

    const seed = getSeedData();
    const companySettings: CompanySettings = {
      ...data.companySettings,
      companyName: form.companyName.trim(),
      phone: form.phone.trim(),
      iban: form.iban.trim(),
      logoUrl: data.companySettings.logoUrl ?? "",
      reportFooterText: form.reportFooterText.trim(),
      hasCompletedOnboarding: true,
      businessType: form.businessType,
      primaryServiceType: selectedTemplate?.name,
      primaryTemplateId: selectedTemplate?.id,
      preferredStartMode: form.preferredStartMode,
    };

    replaceData({
      customers: form.preferredStartMode === "demo" ? seed.customers : [],
      serviceJobs: form.preferredStartMode === "demo" ? seed.serviceJobs : [],
      companySettings,
      formShareTokens: [],
      betaLeads: [],
    });
    router.push("/dashboard");
  }

  if (isAuthLoading || !isReady) {
    return <OnboardingShell step={step}>Kurulum hazırlanıyor.</OnboardingShell>;
  }

  if (isSupabaseMode && !isAuthenticated) {
    return <OnboardingShell step={step}>Giriş sayfasına yönlendiriliyorsunuz.</OnboardingShell>;
  }

  return (
    <form onSubmit={complete}>
      <OnboardingShell step={step}>
        {step === 1 ? (
          <Panel title="Usta Defteri'ne hoş geldiniz">
            <p className="text-sm leading-6 text-[var(--ink-muted)]">
              Önce firmanızı tanımlayın, sonra müşteri ve servis işlerinizi takip etmeye başlayın.
            </p>
            <button type="button" onClick={next} className={primaryButton}>
              Kuruluma Başla
            </button>
          </Panel>
        ) : null}

        {step === 2 ? (
          <Panel title="Firma bilgileri">
            <Field label="Firma adı" value={form.companyName} required onChange={(value) => updateField("companyName", value)} />
            <Field label="Telefon" value={form.phone} required onChange={(value) => updateField("phone", value)} />
            <Field label="IBAN" value={form.iban} onChange={(value) => updateField("iban", value)} />
            <Field label="Rapor alt metni" value={form.reportFooterText} textarea onChange={(value) => updateField("reportFooterText", value)} />
          </Panel>
        ) : null}

        {step === 3 ? (
          <Panel title="İşletme türü">
            <div className="grid gap-2">
              {businessTypes.map((item) => (
                <button
                  type="button"
                  key={item}
                  onClick={() => updateField("businessType", item)}
                  className={choiceClass(form.businessType === item)}
                >
                  {item}
                </button>
              ))}
            </div>
          </Panel>
        ) : null}

        {step === 4 ? (
          <Panel title="En sık yapılan iş">
            <div className="grid gap-2">
              {serviceTemplates.map((template) => (
                <button
                  type="button"
                  key={template.id}
                  onClick={() => updateField("primaryTemplateId", template.id)}
                  className={choiceClass(form.primaryTemplateId === template.id)}
                >
                  {template.name}
                </button>
              ))}
            </div>
            <p className="rounded-md bg-[var(--surface-muted)] p-3 text-sm leading-6 text-[var(--ink-muted)]">
              Bu seçime göre Servis Çantası önerileri hazırlanır.
            </p>
          </Panel>
        ) : null}

        {step === 5 ? (
          <Panel title="Başlangıç modu">
            <button type="button" onClick={() => updateField("preferredStartMode", "demo")} className={choiceClass(form.preferredStartMode === "demo")}>
              <strong>Demo verisiyle dene</strong>
              <span className="mt-1 block text-sm font-normal">Gerçek verilerinizi girmeden önce örnek müşteri ve servis işleriyle uygulamayı keşfedin.</span>
            </button>
            <button type="button" onClick={() => updateField("preferredStartMode", "empty")} className={choiceClass(form.preferredStartMode === "empty")}>
              <strong>Boş başla</strong>
              <span className="mt-1 block text-sm font-normal">Kendi müşterilerini ve işlerini sıfırdan ekle.</span>
            </button>
            <p className="rounded-md bg-[var(--surface-muted)] p-3 text-sm leading-6 text-[var(--ink-muted)]">
              Klima/kombi satış demosunu görmek isterseniz{" "}
              <Link href="/demo" className="font-bold text-[var(--accent-dark)] underline">
                demo sayfasından
              </Link>{" "}
              ayrıca başlatabilirsiniz.
            </p>
          </Panel>
        ) : null}

        {step === 6 ? (
          <Panel title="Kurulum özeti">
            <Summary label="Firma" value={form.companyName || "Belirtilmedi"} />
            <Summary label="İşletme türü" value={form.businessType || "Belirtilmedi"} />
            <Summary label="Servis şablonu" value={selectedTemplate?.name || "Belirtilmedi"} />
            <Summary label="Başlangıç" value={form.preferredStartMode === "demo" ? "Demo verileri" : "Boş başlangıç"} />
            <button type="submit" className={primaryButton}>
              Usta Defteri'ni Aç
            </button>
          </Panel>
        ) : null}

        {message ? <p className="text-sm font-bold text-[var(--danger)]">{message}</p> : null}
        {step > 1 ? (
          <div className="mt-5 grid grid-cols-2 gap-2">
            <button type="button" onClick={back} className={secondaryButton}>
              Geri
            </button>
            {step < 6 ? (
              <button type="button" onClick={next} className={primaryButton}>
                Devam Et
              </button>
            ) : null}
          </div>
        ) : null}
      </OnboardingShell>
    </form>
  );
}

function OnboardingShell({ step, children }: { step: number; children: React.ReactNode }) {
  return (
    <main className="mx-auto min-h-screen max-w-xl px-4 py-6">
      <p className="mb-4 text-sm font-bold text-[var(--accent)]">Adım {step}/6</p>
      {children}
    </main>
  );
}

function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-4 rounded-lg border border-[var(--line)] bg-white p-5 shadow-sm">
      <h1 className="text-2xl font-bold">{title}</h1>
      {children}
    </section>
  );
}

function Field({ label, value, required, textarea, onChange }: { label: string; value: string; required?: boolean; textarea?: boolean; onChange: (value: string) => void }) {
  const className = "mt-2 min-h-12 w-full rounded-md border border-[var(--line)] bg-white px-3 py-3 text-base outline-none focus:border-[var(--accent)] sm:text-sm";
  return (
    <label className="block text-sm font-bold">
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

function Summary({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md bg-[var(--surface-muted)] p-3">
      <p className="text-xs font-bold uppercase tracking-[0.1em] text-[var(--ink-muted)]">{label}</p>
      <p className="mt-1 text-sm font-bold">{value}</p>
    </div>
  );
}

function choiceClass(active: boolean) {
  return `rounded-md border px-4 py-3 text-left text-sm font-bold ${
    active
      ? "border-[var(--accent)] bg-emerald-50 text-[var(--accent-dark)]"
      : "border-[var(--line)] bg-white text-[var(--foreground)]"
  }`;
}

const primaryButton =
  "inline-flex min-h-11 items-center justify-center rounded-md border border-[var(--accent)] bg-[var(--accent)] px-4 py-2 text-center text-sm font-bold text-white";
const secondaryButton =
  "inline-flex min-h-11 items-center justify-center rounded-md border border-[var(--line)] bg-white px-4 py-2 text-center text-sm font-bold text-[var(--accent-dark)]";
