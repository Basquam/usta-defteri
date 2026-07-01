"use client";

import Link from "next/link";
import { AppShell } from "@/components/AppShell";
import { PageHeader } from "@/components/PageHeader";
import { SectionCard } from "@/components/SectionCard";

const demoSteps = [
  "Dashboard'da eksik bilgili işi aç.",
  "Gitmeden Bil alanında müşteri form linkini oluştur.",
  "Servis Çantası önerilerini göster.",
  "Servis Kanıtı alanında fotoğraf, işlem ve onayı göster.",
  "Tam Raporu aç ve yazdır/PDF akışını göster.",
  "Bakım Hatırlatıcıda tekrar iş fırsatını göster.",
];

const benefits = [
  "Eksik bilgiyle servise gitmeyi azaltır.",
  "Servis sonrası tartışmaları azaltır.",
  "Fotoğraflı raporla profesyonel görünür.",
  "Eski müşteriden tekrar iş fırsatı doğurur.",
  "WhatsApp, defter ve galeri dağınıklığını azaltır.",
];

const validationQuestions = [
  "Bunu aktif kullansanız aylık kaç TL makul olurdu?",
  "499 TL/ay sizce fazla mı, normal mi?",
  "Size en çok hangi özellik para kazandırır?",
  "Bunu kullanmanız için olmazsa olmaz ne eksik?",
  "Bugün kullanmaya başlasanız ilk hangi işte denerdiniz?",
];

const objectionResponses = [
  ["Biz WhatsApp'tan hallediyoruz.", "WhatsApp'ı bırakmıyoruz; gelen işi düzenli kaydedip raporu yine WhatsApp'tan gönderiyoruz."],
  ["Defter bize yetiyor.", "Defter iyi, ama fotoğraf, rapor ve bakım hatırlatma dağınık kalıyor."],
  ["Elemanlar kullanmaz.", "CRM değil; telefonda birkaç basit adımla kullanılacak şekilde tasarlandı."],
  ["Pahalı olur.", "Beta fiyatını gerçek kullanımda değer üretip üretmediğine göre konuşuyoruz."],
];

export default function SalesDemoPage() {
  return (
    <AppShell>
      <PageHeader
        title="Beta Satış Rehberi"
        description="Founder için kısa demo akışı, faydalar, validasyon soruları ve itiraz cevapları."
        actionHref="/demo"
        actionLabel="Demo Akışı"
      />

      <div className="space-y-4">
        <SectionCard title="Canlı demoya başla">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm leading-6 text-[var(--ink-muted)]">
              Bu sayfa satış konuşması, itiraz cevapları ve validasyon sorularını içerir. Demo verisini
              yüklemek/sıfırlamak ve adım adım akışı takip etmek için demo sayfasını açın.
            </p>
            <Link
              href="/demo"
              className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-md border border-[var(--accent)] bg-[var(--accent)] px-4 py-3 text-sm font-bold text-white shadow-sm"
            >
              3 Dakikalık Klima/Kombi Demosunu Başlat
            </Link>
          </div>
        </SectionCard>

        <SectionCard title="Ürün tek cümle">
          <p className="text-sm leading-6 text-[var(--foreground)]">
            Usta Defteri, WhatsApp'tan gelen servis işlerini kaybetmemek; gitmeden bilgi toplamak,
            servis çantasını hazırlamak, fotoğraflı rapor oluşturmak ve bakım zamanlarını hatırlamak
            için geliştirilmiş dijital servis defteridir.
          </p>
        </SectionCard>

        <SectionCard title="3 dakikalık demo akışı">
          <NumberedList items={demoSteps} />
        </SectionCard>

        <SectionCard title="En güçlü 5 fayda">
          <BulletList items={benefits} />
        </SectionCard>

        <SectionCard title="Sorulacak validasyon soruları">
          <BulletList items={validationQuestions} />
        </SectionCard>

        <SectionCard title="Beta görüşmelerini takip et">
          <p className="text-sm leading-6 text-[var(--ink-muted)]">
            Görüştüğünüz işletmeleri ve fiyat geri bildirimlerini kaybetmemek için Beta Müşteri Takibi ekranını kullanın.
          </p>
          <Link href="/beta" className={`${buttonClass} mt-4 w-full`}>
            Beta Takip Panelini Aç
          </Link>
        </SectionCard>

        <SectionCard title="İtiraz cevapları">
          <div className="space-y-3">
            {objectionResponses.map(([objection, response]) => (
              <div key={objection} className="rounded-md border border-[var(--line)] bg-[var(--surface-muted)] p-3">
                <p className="text-sm font-bold">{objection}</p>
                <p className="mt-1 text-sm leading-6 text-[var(--ink-muted)]">{response}</p>
              </div>
            ))}
          </div>
        </SectionCard>

        <SectionCard title="Demo sonrası not şablonu">
          <BulletList
            items={[
              "İşletme adı / yetkili kişi",
              "Sektör ve ekip büyüklüğü",
              "Günde/haftada kaç servis işi var",
              "Şu an nasıl takip ediyor",
              "En çok ilgilendiği özellik",
              "Eksik gördüğü özellik",
              "Ödeme isteği ve takip tarihi",
            ]}
          />
        </SectionCard>

        <section className="rounded-lg border border-[var(--line)] bg-white p-4 shadow-sm">
          <h2 className="text-lg font-bold">Detaylı dokümanlar</h2>
          <p className="mt-2 text-sm leading-6 text-[var(--ink-muted)]">
            Kopyalanabilir mesajlar ve tam satış kiti `docs/` klasöründe hazır.
          </p>
          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            <Link href="/dashboard" className={buttonClass}>Panele Dön</Link>
            <Link href="/settings#plan" className={buttonClass}>Paketleri Gör</Link>
          </div>
        </section>
      </div>
    </AppShell>
  );
}

function NumberedList({ items }: { items: string[] }) {
  return (
    <ol className="space-y-2 text-sm leading-6">
      {items.map((item, index) => (
        <li key={item} className="flex gap-2">
          <span className="grid size-6 shrink-0 place-items-center rounded bg-[var(--surface-muted)] text-xs font-bold text-[var(--accent-dark)]">
            {index + 1}
          </span>
          <span>{item}</span>
        </li>
      ))}
    </ol>
  );
}

function BulletList({ items }: { items: string[] }) {
  return (
    <ul className="list-inside list-disc space-y-1 text-sm leading-6 text-[var(--foreground)]">
      {items.map((item) => <li key={item}>{item}</li>)}
    </ul>
  );
}

const buttonClass =
  "inline-flex min-h-10 items-center justify-center rounded-md border border-[var(--line)] bg-white px-3 py-2 text-center text-sm font-bold text-[var(--accent-dark)]";
