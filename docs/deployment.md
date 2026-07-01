# Usta Defteri Deployment Notları

## A) Amaç

Bu doküman Usta Defteri MVP'sini paylaşılabilir demo linki olarak yayınlamak için hazırlanmıştır.

## B) Local Demo Deploy

Local demo deploy için Supabase gerekmez. Varsayılan mod `local` moddur ve veriler ziyaretçinin kendi tarayıcısındaki localStorage alanında saklanır.

Bu mod satış demosu, ilk müşteri validasyonu ve ürün akışını hızlı göstermek için uygundur.

Vercel'e local demo modunda deploy edildiğinde her işletme kendi tarayıcısında ayrı demo verisi görür. Ortak/veritabanlı kullanım için Supabase modu gerekir.

## C) Vercel Deployment Checklist

1. Repoyu GitHub'a push edin.
2. Vercel'de yeni proje olarak import edin.
3. Framework: Next.js
4. Install command: `npm install`
5. Build command: `npm run build`
6. Local demo mod için env var zorunlu değildir.
7. Yayınlandıktan sonra landing page ve demo akışını mobil görünümde kontrol edin.
8. `/demo` sayfasından klima/kombi demo senaryosunu yükleyin.
9. `/demo/sales` sayfasının `/demo`'ya geçiş linkini kontrol edin.
10. Örnek işte Gitmeden Bil form linki oluşturup gizli sekmede/telefonda açın (localhost değil, gerçek Vercel adresi görünmeli).
11. Rapor sayfasını açıp yazdır/PDF akışını kontrol edin.
12. Telefonda "Ana ekrana ekle" seçeneğini deneyin.

## D) Opsiyonel Supabase Env Vars

Supabase mode kullanılacaksa:

```bash
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
NEXT_PUBLIC_USTA_DEFTERI_DATA_MODE=supabase
NEXT_PUBLIC_BETA_CONTACT_PHONE=
```

Local demo için:

```bash
NEXT_PUBLIC_USTA_DEFTERI_DATA_MODE=local
```

`NEXT_PUBLIC_BETA_CONTACT_PHONE` WhatsApp linki için opsiyoneldir. Kullanılacaksa uluslararası formatta, artı işareti olmadan girin.

## E) Demo Limitasyonları

- Local demo verisi tarayıcı/cihaz bazlıdır.
- Gerçek ödeme entegrasyonu yoktur.
- Local demo fotoğrafları tarayıcı depolamasında saklanır.
- Supabase mode için `supabase/schema.sql` kurulumu gerekir.
- Supabase modunda public müşteri fotoğraf yükleme güvenli upload akışı olmadığı için bilinçli olarak sınırlıdır.

## F) Müşteriyle Paylaşmadan Önce

- Landing page açılıyor mu?
- Onboarding tamamlanıyor mu?
- Klima/kombi demo senaryosu yükleniyor mu?
- Dashboard düzgün görünüyor mu?
- Örnek iş açılıyor mu?
- Form token oluşturuluyor mu?
- Rapor sayfası açılıyor mu?
- Bakım hatırlatıcı görünüyor mu?
- Mobil viewport kullanılabilir mi?
