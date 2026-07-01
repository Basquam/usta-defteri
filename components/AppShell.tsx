"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/lib/use-auth";
import { useUstaDefteriStore } from "@/lib/use-usta-defteri-store";
import { BottomNav } from "./BottomNav";

export function AppShell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { data, isReady, error } = useUstaDefteriStore();
  const { isAuthenticated, isLoading: isAuthLoading, isSupabaseMode } = useAuth();
  const hasCompletedOnboarding = Boolean(data?.companySettings.hasCompletedOnboarding);

  useEffect(() => {
    if (isSupabaseMode && !isAuthLoading && !isAuthenticated) {
      router.replace("/auth/login");
      return;
    }

    if (isReady && !hasCompletedOnboarding && pathname !== "/onboarding") {
      router.replace("/onboarding");
    }
  }, [hasCompletedOnboarding, isAuthenticated, isAuthLoading, isReady, isSupabaseMode, pathname, router]);

  if (isAuthLoading || !isReady) {
    return (
      <div className="mx-auto min-h-dvh w-full max-w-3xl px-4 py-6 sm:px-6">
        <div className="space-y-3 rounded-lg border border-[var(--line)] bg-white p-5 shadow-sm">
          <div className="h-4 w-28 rounded bg-[var(--surface-muted)]" />
          <div className="h-7 w-44 rounded bg-[var(--surface-muted)]" />
          <div className="h-24 rounded bg-[var(--surface-muted)]" />
          <p className="text-sm font-bold text-[var(--ink-muted)]">Yükleniyor...</p>
        </div>
      </div>
    );
  }

  if (isSupabaseMode && !isAuthenticated) {
    return (
      <div className="mx-auto min-h-dvh w-full max-w-3xl px-4 py-6 sm:px-6">
        <div className="rounded-lg border border-[var(--line)] bg-white p-6 text-center text-sm font-bold text-[var(--ink-muted)]">
          Giriş sayfasına yönlendiriliyorsunuz.
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto min-h-dvh w-full max-w-3xl px-4 py-6 sm:px-6">
        <div className="rounded-lg border border-[var(--line)] bg-white p-6 text-center text-sm font-bold text-[var(--danger)]">
          {error}
        </div>
      </div>
    );
  }

  if (!hasCompletedOnboarding && pathname !== "/onboarding") {
    return (
      <div className="mx-auto min-h-dvh w-full max-w-3xl px-4 py-6 sm:px-6">
        <div className="rounded-lg border border-[var(--line)] bg-white p-6 text-center text-sm font-bold text-[var(--ink-muted)]">
          Kuruluma yönlendiriliyorsunuz.
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto min-h-dvh w-full max-w-3xl bg-[var(--background)] shadow-none sm:border-x sm:border-[var(--line)]">
      <main className="px-4 pb-[calc(6.5rem+env(safe-area-inset-bottom))] pt-[calc(1rem+env(safe-area-inset-top))] sm:px-6">
        {children}
      </main>
      <BottomNav />
    </div>
  );
}
