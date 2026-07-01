type StatCardProps = {
  label: string;
  value: number | string;
  tone?: "default" | "warning" | "danger" | "success";
};

const tones = {
  default: "border-[var(--line)]",
  warning: "border-[#d99c55]",
  danger: "border-[var(--danger)]",
  success: "border-[var(--accent)]",
};

export function StatCard({ label, value, tone = "default" }: StatCardProps) {
  return (
    <div className={`rounded-lg border-l-4 bg-white p-4 shadow-sm ${tones[tone]}`}>
      <p className="text-sm font-semibold text-[var(--ink-muted)]">{label}</p>
      <p className="mt-2 text-3xl font-bold text-[var(--foreground)]">{value}</p>
    </div>
  );
}
