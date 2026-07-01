import type { ServiceJobStatus, Urgency } from "@/lib/types";
import { statusLabels, urgencyLabels } from "@/lib/labels";

type StatusBadgeProps =
  | { type: "status"; value: ServiceJobStatus }
  | { type: "urgency"; value: Urgency };

const statusStyles: Record<ServiceJobStatus, string> = {
  new: "bg-slate-100 text-slate-700",
  info_missing: "bg-amber-100 text-amber-800",
  ready_to_go: "bg-emerald-100 text-emerald-800",
  in_progress: "bg-blue-100 text-blue-800",
  completed: "bg-zinc-100 text-zinc-800",
  payment_pending: "bg-orange-100 text-orange-800",
  closed: "bg-neutral-200 text-neutral-700",
};

const urgencyStyles: Record<Urgency, string> = {
  low: "bg-stone-100 text-stone-700",
  normal: "bg-teal-100 text-teal-800",
  high: "bg-red-100 text-red-800",
};

export function StatusBadge(props: StatusBadgeProps) {
  const label =
    props.type === "status" ? statusLabels[props.value] : urgencyLabels[props.value];
  const style =
    props.type === "status" ? statusStyles[props.value] : urgencyStyles[props.value];

  return (
    <span className={`inline-flex rounded px-2.5 py-1 text-xs font-bold ${style}`}>
      {label}
    </span>
  );
}
