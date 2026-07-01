# Usta Defteri

Usta Defteri, küçük servis işletmeleri için local-first bir dijital servis defteri MVP'sidir. WhatsApp'tan gelen işleri kaydetmek, gitmeden bilgi toplamak, servis çantasını hazırlamak, fotoğraflı rapor oluşturmak ve bakım hatırlatmalarını takip etmek için tasarlanmıştır.

## Tech Stack

- Next.js App Router
- TypeScript
- Tailwind CSS
- LocalStorage default data mode
- Opsiyonel Supabase mode

## Lokal Çalıştırma

```bash
npm install
npm run dev
```

Build kontrolü:

```bash
npm run build
```

## Local Demo Mode

Varsayılan mod local demo modudur. Supabase env varları olmadan çalışır ve verileri ziyaretçinin tarayıcısında saklar. Paylaşılabilir demo linki için uygundur.

## Dokümanlar

- Deployment: [docs/deployment.md](docs/deployment.md)
- Beta satış kiti: [docs/beta-sales-kit.md](docs/beta-sales-kit.md)
- Supabase setup: [docs/supabase-setup.md](docs/supabase-setup.md)
- MVP durum notu: [docs/mvp-status.md](docs/mvp-status.md)
- Validasyon sprinti: [docs/validation-sprint-20.md](docs/validation-sprint-20.md)

## Not

Ödeme entegrasyonu yoktur. Paket/feature gate akışları beta demo ve satış validasyonu içindir; güvenli billing enforcement değildir.
