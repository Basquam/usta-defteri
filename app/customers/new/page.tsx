"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { AppShell } from "@/components/AppShell";
import { PageHeader } from "@/components/PageHeader";
import { SectionCard } from "@/components/SectionCard";
import { UpgradePrompt } from "@/components/UpgradePrompt";
import { makeId } from "@/lib/data/id";
import { canCreateCustomer, getCurrentPlan, getUsageStats } from "@/lib/plans";
import { useUstaDefteriStore } from "@/lib/use-usta-defteri-store";

export default function NewCustomerPage() {
  const router = useRouter();
  const { data, addCustomer, isReady } = useUstaDefteriStore();
  const plan = getCurrentPlan(data?.companySettings);
  const usage = getUsageStats(data?.customers ?? [], data?.serviceJobs ?? []);
  const customerLimitReached = isReady && !canCreateCustomer(plan, usage);
  const [message, setMessage] = useState("");
  const [form, setForm] = useState({
    name: "",
    phone: "",
    address: "",
    note: "",
  });

  function updateField(field: keyof typeof form, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (customerLimitReached) {
      setMessage("Bu pakette müşteri limitine ulaştınız.");
      return;
    }

    if (!form.name.trim() || !form.phone.trim()) {
      setMessage("Eksik alanları kontrol edin.");
      return;
    }

    addCustomer({
      id: makeId("cus"),
      name: form.name.trim(),
      phone: form.phone.trim(),
      address: form.address.trim(),
      note: form.note.trim(),
      createdAt: new Date().toISOString(),
    });
    setMessage("Müşteri oluşturuldu.");
    router.push("/customers");
  }

  return (
    <AppShell>
      <PageHeader
        title="Yeni Müşteri"
        description="Servis adresi ve telefon bilgisini kaydet, sonraki işlerde hızlıca seç."
      />

      <SectionCard title="Müşteri Bilgisi">
        {customerLimitReached ? (
          <div className="mb-4">
            <UpgradePrompt
              title="Bu pakette müşteri limitine ulaştınız."
              description="Daha fazla müşteri kaydı açmak için paketinizi yükseltebilirsiniz."
              recommendedPlanId="starter"
            />
          </div>
        ) : null}
        <form className="space-y-4" onSubmit={handleSubmit}>
          <Field
            label="Ad Soyad"
            placeholder="Örn. Elif Yılmaz"
            value={form.name}
            required
            onChange={(value) => updateField("name", value)}
          />
          <Field
            label="Telefon"
            placeholder="+90 5xx xxx xx xx"
            value={form.phone}
            required
            onChange={(value) => updateField("phone", value)}
          />
          <Field
            label="Adres"
            placeholder="Mahalle, sokak, bina, daire"
            value={form.address}
            textarea
            onChange={(value) => updateField("address", value)}
          />
          <Field
            label="Not"
            placeholder="Giriş kodu, ulaşım, özel istek"
            value={form.note}
            textarea
            onChange={(value) => updateField("note", value)}
          />
          {message ? <p className="text-sm font-bold text-[var(--accent-dark)]">{message}</p> : null}
          <button
            type="submit"
            disabled={!isReady || customerLimitReached}
            className="inline-flex min-h-11 w-full items-center justify-center rounded-md border border-[var(--accent-dark)] bg-[var(--accent-dark)] px-4 py-2 text-center text-sm font-bold text-white shadow-sm disabled:opacity-60"
          >
            Müşteri Oluştur
          </button>
        </form>
      </SectionCard>
    </AppShell>
  );
}

function Field({
  label,
  placeholder,
  value,
  required,
  textarea,
  onChange,
}: {
  label: string;
  placeholder: string;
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
        <textarea
          className={className}
          placeholder={placeholder}
          rows={3}
          value={value}
          onChange={(event) => onChange(event.target.value)}
        />
      ) : (
        <input
          className={className}
          placeholder={placeholder}
          value={value}
          onChange={(event) => onChange(event.target.value)}
        />
      )}
    </label>
  );
}
