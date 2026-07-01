import Link from "next/link";
import { getPlanById, type PlanId } from "@/lib/plans";

type UpgradePromptProps = {
  title: string;
  description: string;
  recommendedPlanId?: PlanId;
  actionLabel?: string;
};

export function UpgradePrompt({
  title,
  description,
  recommendedPlanId = "pro",
  actionLabel = "Paketleri Gör",
}: UpgradePromptProps) {
  const plan = getPlanById(recommendedPlanId);

  return (
    <div className="rounded-lg border border-[var(--line)] bg-white p-4 shadow-sm">
      <p className="text-xs font-bold uppercase tracking-[0.12em] text-[var(--accent)]">
        {plan.label}
      </p>
      <h3 className="mt-2 text-base font-bold">{title}</h3>
      <p className="mt-2 text-sm leading-6 text-[var(--ink-muted)]">{description}</p>
      <Link
        href="/settings#plan"
        className="mt-4 inline-flex min-h-10 w-full items-center justify-center rounded-md border border-[var(--accent)] bg-[var(--accent)] px-3 py-2 text-sm font-bold text-white"
      >
        {actionLabel}
      </Link>
    </div>
  );
}
