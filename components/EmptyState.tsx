import Link from "next/link";

type EmptyStateProps = {
  title: string;
  description: string;
  actionHref?: string;
  actionLabel?: string;
};

export function EmptyState({ title, description, actionHref, actionLabel }: EmptyStateProps) {
  return (
    <div className="rounded-lg border border-dashed border-[var(--line)] bg-white p-6 text-center">
      <h2 className="text-lg font-bold text-[var(--foreground)]">{title}</h2>
      <p className="mt-2 text-sm leading-6 text-[var(--ink-muted)]">{description}</p>
      {actionHref && actionLabel ? (
        <Link
          href={actionHref}
          className="mt-4 inline-flex min-h-11 w-full items-center justify-center rounded-md bg-[var(--accent)] px-4 py-2 text-sm font-bold text-white shadow-sm sm:w-auto"
        >
          {actionLabel}
        </Link>
      ) : null}
    </div>
  );
}
