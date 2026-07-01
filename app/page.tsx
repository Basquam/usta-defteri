import Link from "next/link";
import { planDefinitions } from "@/lib/plans";
import { betaContactLink } from "@/lib/whatsapp";

const features = [
  "Gitmeden bilgi formu",
  "Servis kanıtı ve fotoğraf",
  "WhatsApp rapor bağlantısı",
];

const demoCards = [
  "Eksik bilgiyle servis çıkmadan önce müşteri formu",
  "Servis çantası hazırlık listesi",
  "Fotoğraflı servis kanıtı",
  "Yazdırılabilir servis raporu",
  "Bakım zamanı gelen müşteri hatırlatması",
];

export default function HomePage() {
  const betaHref = betaContactLink();

  return (
    <main className="mx-auto flex min-h-dvh max-w-5xl flex-col px-4 py-6 sm:px-6">
      <nav className="flex min-h-12 items-center justify-between gap-3">
        <Link href="/" className="text-sm font-black uppercase tracking-[0.14em] text-[var(--accent-dark)]">
          Usta Defteri
        </Link>
        <div className="flex gap-2">
          <Link
            href="/demo"
            className="inline-flex min-h-10 items-center justify-center rounded-md border border-[var(--line)] bg-white px-3 text-sm font-bold text-[var(--accent-dark)]"
          >
            Demo Akışı
          </Link>
          <Link
            href="/dashboard"
            className="inline-flex min-h-10 items-center justify-center rounded-md bg-[var(--accent)] px-3 text-sm font-bold text-white"
          >
            Aç
          </Link>
        </div>
      </nav>

      <section className="grid flex-1 items-center gap-8 py-10 lg:grid-cols-[1fr_380px]">
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.16em] text-[var(--accent)]">
            Küçük servis ekipleri için
          </p>
          <h1 className="mt-4 max-w-2xl text-4xl font-black leading-tight text-[var(--foreground)] sm:text-5xl">
            Servis işlerini WhatsApp'tan kaybetme.
          </h1>
          <p className="mt-4 max-w-xl text-base leading-7 text-[var(--ink-muted)]">
            Gitmeden bilgiyi topla, sahada işi kanıtla, raporu WhatsApp'tan gönder.
            Usta Defteri; klima, kombi, beyaz eşya ve bakım ekipleri için sade bir dijital servis defteri.
          </p>
          <div className="mt-7 grid gap-3 sm:max-w-md sm:grid-cols-2">
            <Link
              href="/dashboard"
              className="inline-flex min-h-12 items-center justify-center rounded-md bg-[var(--accent)] px-5 py-3 text-sm font-bold text-white shadow-sm"
            >
              Demoyu Aç
            </Link>
            <Link
              href="#pricing"
              className="inline-flex min-h-12 items-center justify-center rounded-md border border-[var(--line)] bg-white px-5 py-3 text-sm font-bold text-[var(--accent-dark)] shadow-sm"
            >
              Paketleri İncele
            </Link>
          </div>
          <div className="mt-7 grid gap-3 sm:grid-cols-3">
            {features.map((item) => (
              <div key={item} className="rounded-lg border border-[var(--line)] bg-white p-4 shadow-sm">
                <p className="text-sm font-bold">{item}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="overflow-hidden rounded-lg border border-[var(--line)] bg-white shadow-sm">
          <div className="border-b border-[var(--line)] bg-[var(--surface-muted)] px-4 py-3">
            <p className="text-xs font-bold uppercase tracking-[0.12em] text-[var(--accent-dark)]">
              Mobil servis defteri
            </p>
          </div>
          <div className="space-y-3 p-4">
            <PreviewRow title="Klima soğutmuyor" meta="Eksik bilgi bekliyor" />
            <PreviewRow title="Kombi yıllık bakım" meta="Rapor bekliyor" />
            <PreviewRow title="Klima bakım takibi" meta="Bakım fırsatı" />
            <div className="rounded-md bg-[var(--accent-dark)] p-4 text-white">
              <p className="text-sm font-bold">3 dakikalık demo</p>
              <p className="mt-1 text-xs leading-5 text-white/80">
                Form, çanta, fotoğraf, rapor ve bakım hatırlatma akışını göster.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="pb-8">
        <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-2xl font-black">Demo'da ne göreceksiniz?</h2>
            <p className="mt-2 text-sm leading-6 text-[var(--ink-muted)]">
              Demo verileri örnektir; kendi işletme akışınıza göre düzenlenebilir.
            </p>
          </div>
          <Link href="/demo" className="inline-flex min-h-10 items-center justify-center rounded-md border border-[var(--accent)] bg-[var(--accent)] px-4 py-2 text-sm font-bold text-white">
            Demoyu Aç
          </Link>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {demoCards.map((card) => (
            <article key={card} className="rounded-lg border border-[var(--line)] bg-white p-4 shadow-sm">
              <p className="text-sm font-bold">{card}</p>
            </article>
          ))}
        </div>
      </section>

      <section id="pricing" className="grid gap-3 pb-8 sm:grid-cols-2 lg:grid-cols-4">
        {planDefinitions.map((plan) => (
          <article
            key={plan.id}
            className={`rounded-lg border bg-white p-4 shadow-sm ${
              plan.recommended ? "border-[var(--accent)]" : "border-[var(--line)]"
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <p className="text-sm font-bold text-[var(--accent)]">{plan.label}</p>
              {plan.recommended ? (
                <span className="rounded bg-[var(--surface-muted)] px-2 py-1 text-xs font-bold text-[var(--accent-dark)]">
                  Önerilen
                </span>
              ) : null}
            </div>
            <h2 className="mt-2 text-2xl font-black">{plan.price}</h2>
            <ul className="mt-3 space-y-1 text-sm leading-6 text-[var(--ink-muted)]">
              {plan.summary.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </article>
        ))}
      </section>

      <section className="mb-8 rounded-lg border border-[var(--line)] bg-white p-4 shadow-sm">
        <h2 className="text-lg font-bold">Beta kullanıma katıl</h2>
        <p className="mt-2 text-sm leading-6 text-[var(--ink-muted)]">
          Küçük servis işletmeleriyle ücretsiz/indirimli pilot görüşmeleri yapıyoruz.
        </p>
        {betaHref ? (
          <Link href={betaHref} className="mt-4 inline-flex min-h-11 items-center justify-center rounded-md bg-[var(--accent)] px-4 py-2 text-sm font-bold text-white">
            WhatsApp'tan Bilgi Al
          </Link>
        ) : (
          <p className="mt-4 rounded-md bg-[var(--surface-muted)] p-3 text-sm font-bold text-[var(--ink-muted)]">
            Beta iletişim numarası henüz tanımlanmadı.
          </p>
        )}
      </section>

      <footer className="flex flex-col gap-3 border-t border-[var(--line)] py-5 text-sm font-semibold text-[var(--ink-muted)] sm:flex-row sm:items-center sm:justify-between">
        <span>Usta Defteri MVP</span>
        <div className="flex flex-wrap gap-2">
          <Link className="min-h-10 rounded-md px-3 py-2" href="/dashboard">
            Panel
          </Link>
          <Link className="min-h-10 rounded-md px-3 py-2" href="/jobs">
            İşler
          </Link>
          <Link className="min-h-10 rounded-md px-3 py-2" href="/settings">
            Ayarlar
          </Link>
        </div>
      </footer>
    </main>
  );
}

function PreviewRow({ title, meta }: { title: string; meta: string }) {
  return (
    <div className="rounded-md border border-[var(--line)] p-3">
      <p className="text-sm font-bold">{title}</p>
      <p className="mt-1 text-xs font-semibold text-[var(--ink-muted)]">{meta}</p>
    </div>
  );
}
