type SectionCardProps = {
  title: string;
  eyebrow?: string;
  id?: string;
  children: React.ReactNode;
};

export function SectionCard({ title, eyebrow, id, children }: SectionCardProps) {
  return (
    <section id={id} className="rounded-lg border border-[var(--line)] bg-white p-4 shadow-sm">
      {eyebrow ? (
        <p className="mb-1 text-xs font-bold uppercase tracking-[0.14em] text-[var(--accent)]">
          {eyebrow}
        </p>
      ) : null}
      <h2 className="text-lg font-bold text-[var(--foreground)]">{title}</h2>
      <div className="mt-4">{children}</div>
    </section>
  );
}
