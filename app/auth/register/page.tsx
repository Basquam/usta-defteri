"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createCompanyForUser } from "@/lib/supabase/company";
import { useAuth } from "@/lib/use-auth";

export default function RegisterPage() {
  const router = useRouter();
  const { isAuthenticated, isLoading, isSupabaseMode, signUp } = useAuth();
  const [companyName, setCompanyName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!isLoading && isAuthenticated) router.replace("/dashboard");
  }, [isAuthenticated, isLoading, router]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting) return;
    setMessage("");
    setSuccess("");

    if (!companyName.trim() || !email.trim() || !password) {
      setMessage("Firma adı, e-posta ve şifre zorunlu.");
      return;
    }

    if (password.length < 6) {
      setMessage("Şifre en az 6 karakter olmalı.");
      return;
    }

    if (password !== confirmPassword) {
      setMessage("Şifreler eşleşmiyor.");
      return;
    }

    setIsSubmitting(true);
    const result = await signUp(email.trim(), password);

    if (result.error) {
      console.warn("Kayıt oluşturulamadı.", result.error);
      setMessage("Kayıt sırasında bir sorun oluştu.");
      setIsSubmitting(false);
      return;
    }

    if (result.user && !result.needsEmailConfirmation) {
      try {
        await createCompanyForUser(result.user, companyName.trim());
        router.push("/onboarding");
        return;
      } catch (error) {
        console.warn("Firma oluşturulamadı.", error);
        setMessage("Firma bilgileri yüklenemedi.");
        setIsSubmitting(false);
        return;
      }
    }

    setIsSubmitting(false);
    setSuccess("Kayıt oluşturuldu. E-posta doğrulaması gerekiyorsa lütfen gelen kutunuzu kontrol edin.");
  }

  return (
    <AuthShell title="Kayıt Ol" description="Supabase modunda firma hesabınızı oluşturun.">
      {!isSupabaseMode ? (
        <InfoBox text="Local Demo modunda kayıt gerekmez. Supabase modunu açtığınızda bu ekran kullanılır." />
      ) : null}
      <form className="space-y-4" onSubmit={handleSubmit}>
        <Field label="Firma Adı" type="text" value={companyName} onChange={setCompanyName} />
        <Field label="E-posta" type="email" value={email} onChange={setEmail} />
        <Field label="Şifre" type="password" value={password} onChange={setPassword} />
        <Field label="Şifre Tekrar" type="password" value={confirmPassword} onChange={setConfirmPassword} />
        {message ? <p className="text-sm font-bold text-[var(--danger)]">{message}</p> : null}
        {success ? <p className="text-sm font-bold text-[var(--accent-dark)]">{success}</p> : null}
        <button type="submit" className={primaryButton} disabled={isLoading || isSubmitting}>
          {isSubmitting ? "Kayıt oluşturuluyor..." : "Kayıt Ol"}
        </button>
      </form>
      <Link className={linkClass} href="/auth/login">
        Zaten hesabın var mı? Giriş yap
      </Link>
    </AuthShell>
  );
}

function AuthShell({ title, description, children }: { title: string; description: string; children: React.ReactNode }) {
  return (
    <main className="mx-auto min-h-dvh max-w-md px-4 py-8">
      <section className="rounded-lg border border-[var(--line)] bg-white p-5 shadow-sm">
        <p className="text-sm font-bold text-[var(--accent)]">Usta Defteri</p>
        <h1 className="mt-2 text-2xl font-bold">{title}</h1>
        <p className="mt-2 text-sm leading-6 text-[var(--ink-muted)]">{description}</p>
        <div className="mt-5 space-y-4">{children}</div>
      </section>
    </main>
  );
}

function Field({ label, type, value, onChange }: { label: string; type: string; value: string; onChange: (value: string) => void }) {
  return (
    <label className="block text-sm font-bold">
      {label}
      <input
        className="mt-2 min-h-12 w-full rounded-md border border-[var(--line)] bg-white px-3 py-3 text-base outline-none focus:border-[var(--accent)] sm:text-sm"
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </label>
  );
}

function InfoBox({ text }: { text: string }) {
  return <p className="rounded-md bg-[var(--surface-muted)] p-3 text-sm leading-6 text-[var(--ink-muted)]">{text}</p>;
}

const primaryButton =
  "inline-flex min-h-11 w-full items-center justify-center rounded-md border border-[var(--accent)] bg-[var(--accent)] px-4 py-2 text-center text-sm font-bold text-white disabled:opacity-60";
const linkClass = "block text-center text-sm font-bold text-[var(--accent-dark)]";
