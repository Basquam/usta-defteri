"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navItems = [
  { href: "/dashboard", label: "Panel", icon: "▦" },
  { href: "/jobs", label: "İşler", icon: "▤" },
  { href: "/customers", label: "Müşteri", icon: "◎" },
  { href: "/reminders", label: "Bakım", icon: "◇" },
  { href: "/settings", label: "Ayar", icon: "⚙" },
];

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed inset-x-0 bottom-0 z-20 border-t border-[var(--line)] bg-white/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-10px_24px_rgba(27,31,35,0.08)] backdrop-blur">
      <div className="mx-auto grid max-w-3xl grid-cols-5 gap-1 px-2 py-2">
        {navItems.map((item) => {
          const active = pathname === item.href || pathname.startsWith(`${item.href}/`);

          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={`flex min-h-14 flex-col items-center justify-center rounded-md px-1 text-[11px] font-bold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] ${
                active
                  ? "bg-[var(--accent-dark)] text-white"
                  : "text-[var(--ink-muted)]"
              }`}
            >
              <span className="text-base leading-none" aria-hidden="true">
                {item.icon}
              </span>
              <span className="mt-1">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
