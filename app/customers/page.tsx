"use client";

import { useState } from "react";
import { AppShell } from "@/components/AppShell";
import { CustomerCard } from "@/components/CustomerCard";
import { EmptyState } from "@/components/EmptyState";
import { PageHeader } from "@/components/PageHeader";
import { normalizeSearch } from "@/lib/format";
import { useUstaDefteriStore } from "@/lib/use-usta-defteri-store";

export default function CustomersPage() {
  const { data, isReady } = useUstaDefteriStore();
  const customers = data?.customers ?? [];
  const [search, setSearch] = useState("");
  const query = normalizeSearch(search);
  const filteredCustomers = query
    ? customers.filter((customer) =>
        [customer.name, customer.phone, customer.address, customer.note]
          .some((field) => normalizeSearch(field ?? "").includes(query))
      )
    : customers;

  return (
    <AppShell>
      <PageHeader
        title="Müşteriler"
        description="Servis adresi, telefon ve saha notlarını hızlıca gör."
        actionHref="/customers/new"
        actionLabel="Yeni"
      />

      {customers.length > 0 ? (
        <div className="mb-4">
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Müşteri adı, telefon veya adres ara"
            className="min-h-12 w-full rounded-md border border-[var(--line)] bg-white px-3 py-3 text-base outline-none focus:border-[var(--accent)] sm:text-sm"
          />
          {query ? (
            <p className="mt-2 text-xs font-bold text-[var(--ink-muted)]">
              {filteredCustomers.length} sonuç
            </p>
          ) : null}
        </div>
      ) : null}

      {!isReady ? (
        <EmptyState title="Yükleniyor" description="Müşteri defteri hazırlanıyor." />
      ) : customers.length === 0 ? (
        <EmptyState
          title="Henüz müşteri yok"
          description="İlk müşterini ekleyerek servis işlerini düzenli takip etmeye başlayabilirsin."
          actionHref="/customers/new"
          actionLabel="Müşteri Ekle"
        />
      ) : filteredCustomers.length === 0 ? (
        <EmptyState
          title="Sonuç yok"
          description="Aramanızla eşleşen müşteri bulunamadı."
        />
      ) : (
        <div className="space-y-3">
          {filteredCustomers.map((customer) => (
            <CustomerCard key={customer.id} customer={customer} />
          ))}
        </div>
      )}
    </AppShell>
  );
}
