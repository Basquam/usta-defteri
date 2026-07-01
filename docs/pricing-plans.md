# Paketler ve Beta Satış Notu

Usta Defteri MVP içinde paket seçimi `/settings#plan` ekranından manuel yapılır.

Bu yapı ödeme entegrasyonu değildir. Stripe, iyzico, PayTR veya başka bir ödeme sistemi henüz eklenmemiştir.

## Paketler

- Demo
- Başlangıç
- Servis Pro
- Ekip

`currentPlanId` firma ayarlarında saklanır. Local modda localStorage içinde, Supabase modunda `companies.current_plan_id` alanında tutulur.

## Güvenlik Notu

Bu MVP'deki limitler ve özellik kilitleri client-side UX kapılarıdır. Demo, beta satış görüşmesi ve ürün paketlemesi için kullanılır.

Gerçek ödeme entegrasyonu eklendiğinde paket kontrolü server-side uygulanmalıdır. Müşteri, iş, fotoğraf, rapor ve hatırlatma limitleri yalnızca frontend kontrolüne bırakılmamalıdır.

## Beta İletişim

Beta iletişim WhatsApp linki `NEXT_PUBLIC_BETA_CONTACT_PHONE` env değişkeniyle kontrol edilir. Değer yoksa uygulama bozuk link üretmez ve “Beta iletişim numarası henüz tanımlanmadı.” mesajını gösterir.
