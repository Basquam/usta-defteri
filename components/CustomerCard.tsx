import Link from "next/link";
import type { Customer } from "@/lib/types";

export function CustomerCard({ customer }: { customer: Customer }) {
  return (
    <article className="rounded-lg border border-[var(--line)] bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-[var(--foreground)]">{customer.name}</h2>
          {customer.phone ? (
            <a
              href={`tel:${customer.phone.replace(/\s/g, "")}`}
              className="mt-1 block text-sm font-bold text-[var(--accent-dark)]"
            >
              {customer.phone}
            </a>
          ) : (
            <p className="mt-1 text-sm font-bold text-[var(--ink-muted)]">Telefon numarası yok</p>
          )}
        </div>
      </div>
      <p className="mt-3 text-sm leading-6 text-[var(--foreground)]">{customer.address || "Adres girilmedi"}</p>
      <p className="mt-3 rounded-md bg-[var(--surface-muted)] p-3 text-sm leading-6 text-[var(--ink-muted)]">
        {customer.note || "Bilgi yok"}
      </p>
      <Link
        href={`/customers/${customer.id}`}
        className="mt-3 inline-flex min-h-10 w-full items-center justify-center rounded-md border border-[var(--line)] bg-white px-3 py-2 text-center text-sm font-bold text-[var(--accent-dark)]"
      >
        Detay ve Düzenle
      </Link>
    </article>
  );
}
