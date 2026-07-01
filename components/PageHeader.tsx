import Link from "next/link";

type PageHeaderProps = {
  title: string;
  description?: string;
  actionHref?: string;
  actionLabel?: string;
};

export function PageHeader({
  title,
  description,
  actionHref,
  actionLabel,
}: PageHeaderProps) {
  return (
    <header className="mb-5 flex flex-col items-stretch justify-between gap-4 sm:flex-row sm:items-start">
      <div>
        <p className="mb-1 text-xs font-bold uppercase tracking-[0.16em] text-[var(--accent)]">
          Usta Defteri
        </p>
        <h1 className="text-2xl font-bold tracking-normal text-[var(--foreground)]">
          {title}
        </h1>
        {description ? (
          <p className="mt-2 max-w-xl text-sm leading-6 text-[var(--ink-muted)]">
            {description}
          </p>
        ) : null}
      </div>
      {actionHref && actionLabel ? (
        <Link
          href={actionHref}
          className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-md bg-[var(--accent)] px-4 py-3 text-sm font-bold text-white shadow-sm sm:w-auto"
        >
          {actionLabel}
        </Link>
      ) : null}
    </header>
  );
}
