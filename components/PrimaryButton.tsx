import Link from "next/link";

type PrimaryButtonProps = {
  href: string;
  children: React.ReactNode;
  variant?: "primary" | "secondary" | "outline";
};

const variants = {
  primary: "bg-[var(--accent)] text-white border-[var(--accent)]",
  secondary: "bg-[var(--accent-dark)] text-white border-[var(--accent-dark)]",
  outline: "bg-white text-[var(--accent-dark)] border-[var(--line)]",
};

export function PrimaryButton({
  href,
  children,
  variant = "primary",
}: PrimaryButtonProps) {
  return (
    <Link
      href={href}
      className={`inline-flex min-h-11 items-center justify-center rounded-md border px-4 py-2 text-center text-sm font-bold shadow-sm ${variants[variant]}`}
    >
      {children}
    </Link>
  );
}
