# Supabase Kurulum Notları

## Amaç

Bu doküman Usta Defteri MVP'sini Supabase modunda çalıştırmak için gerekli temel kurulum notlarını içerir. Varsayılan çalışma modu halen localStorage'dır.

## Supabase Projesi Oluşturma

Supabase panelinden yeni bir proje oluşturun. Proje URL ve anon key değerlerini aldıktan sonra sadece yerel `.env.local` dosyasına ekleyin. Gerçek anahtarları repoya commit etmeyin.

## Environment Değişkenleri

`.env.example` dosyasını referans alarak `.env.local` oluşturun:

```bash
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
NEXT_PUBLIC_USTA_DEFTERI_DATA_MODE=local
```

`local` mode tarayıcı localStorage kullanır. `supabase` mode Supabase adapter'ını kullanır. Supabase URL veya anon key eksikse uygulama güvenli biçimde Local Demo moduna düşer.

## SQL Şemasını Çalıştırma

`supabase/schema.sql` dosyası tablo yapısını, RLS politikalarını ve public müşteri formu için gereken RPC fonksiyonlarını içerir. Supabase SQL Editor içinde çalıştırılabilir.

Şema çalıştırıldığında şu public form RPC fonksiyonları da kurulur:

- `get_public_form_by_token(token)`
- `submit_public_form_by_token(token, payload)`

Anon role geniş tablo erişimi almamalıdır. Public müşteri formu yalnızca bu RPC fonksiyonlarını execute edebilmelidir.

## Storage Bucket Planı

Supabase modunda `job-photos` isimli bucket oluşturun. MVP için private bucket önerilir.

Fotoğraf yolları şirket ve iş bazlı tutulur:

```text
company-{companyId}/jobs/{jobId}/{photoType}/{photoId}-{filename}
```

Local MVP fotoğrafları dataUrl olarak localStorage içinde saklar. Supabase modunda authenticated işletme kullanıcılarının görselleri Storage'a yüklenir, `job_photos.storage_path` alanında dosya yolu tutulur. `job_photos.data_url` yalnızca eski/demo uyumluluğu için geçici alandır.

Storage RLS için açık/public policy kullanmayın. Gerçek müşteri verisinden önce bucket policy'lerini ayrıca doğrulayın.

## Supabase Modunu Açma

1. Supabase projesi oluşturun.
2. `supabase/schema.sql` dosyasını SQL Editor içinde çalıştırın.
3. Proje kökünde `.env.local` oluşturun.
4. Aşağıdaki değerleri ekleyin:

```bash
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
NEXT_PUBLIC_USTA_DEFTERI_DATA_MODE=supabase
```

5. `npm run dev` çalıştırın.
6. `/settings` sayfasını açıp `Veri Modu = Supabase` göründüğünü kontrol edin.

## Auth Ayarları

Supabase Dashboard içinde Authentication bölümünden email/password sign-in yöntemini açık tutun. E-posta doğrulaması proje ayarınıza bağlıdır. Doğrulama zorunluysa kayıt sonrası kullanıcı gelen kutusunu kontrol etmelidir.

## RLS Politikaları

`supabase/schema.sql` dosyasının son kısmı MVP RLS politikalarını içerir. Bu politikalar şirket üyeliği üzerinden `companies`, `customers`, `service_jobs`, `job_checklist_items`, `job_photos` ve `form_share_tokens` erişimini sınırlar.

Politikaları taze bir Supabase projesinde test etmeniz önerilir. Var olan bir projede çalıştırmadan önce tablo/policy adlarını kontrol edin.

Public müşteri formu için base tablolara anon select/update policy eklemeyin. Form erişimi `get_public_form_by_token` ve `submit_public_form_by_token` RPC fonksiyonları üzerinden yürür.

## İlk Kullanıcı Kaydı

Supabase modunda `/auth/register` ekranından firma adı, e-posta ve şifre ile kayıt olunur. Kayıt sırasında:

- Supabase Auth kullanıcısı oluşturulur.
- Firma kaydı `companies` tablosuna eklenir.
- Kullanıcı `company_members` tablosuna `owner` rolüyle bağlanır.

E-posta doğrulaması açıksa oturum hemen oluşmayabilir; bu durumda kullanıcı doğrulama sonrası giriş yapmalıdır.

## Firma Oluşturma Akışı

Kayıt ekranı ilk firma kaydını oluşturur. Onboarding daha sonra bu firmanın ayarlarını günceller. `preferredStartMode=demo` seçilirse örnek müşteri ve işler Supabase tablolarına yazılır; `empty` seçilirse firma ayarları korunur ve iş/müşteri listesi boş bırakılır.

## Public Form Test Adımları

Supabase modunda public form akışını test etmek için:

1. `supabase/schema.sql` dosyasını SQL Editor içinde çalıştırın.
2. `.env.local` içinde `NEXT_PUBLIC_USTA_DEFTERI_DATA_MODE=supabase` ayarlayın.
3. Uygulamaya giriş yapın.
4. Bir müşteri ve servis işi oluşturun.
5. İş detayından güvenli form token linki oluşturun.
6. Linki logged-out veya incognito tarayıcıda açın.
7. Formun yalnızca sınırlı alanlarla yüklendiğini doğrulayın.
8. Formu gönderin.
9. Authenticated uygulamada müşteri ve iş bilgilerinin güncellendiğini doğrulayın.
10. Token `used_at` alanının güncellendiğini, ancak tokenın süresi dolana kadar aktif kaldığını kontrol edin.
11. Tokenı iptal edip formun açılmadığını doğrulayın.

## Backup Notu

Yedek/export/import sistemi repository üzerinden çalışır. Supabase modunda JSON yedeği fotoğraf kayıt metadata'sını içerir, ancak Storage içindeki gerçek görsel dosyalarını dışa aktarmaz.

## Paket / Beta Satış Notu

Supabase şeması `companies.current_plan_id` alanını içerir. Paket seçimi beta/demo sürecinde manuel yapılır; ödeme entegrasyonu ve güvenli server-side paket uygulaması henüz yoktur. Detay: `docs/pricing-plans.md`.

Genel MVP sınırlamaları için `docs/mvp-status.md` dosyasına bakın.

## Güncel Sınırlamalar

- Supabase modunda müşteri public form fotoğraf yükleme kapalıdır; güvenli share-token upload akışı sonraki sürümde eklenmelidir.
- Public form linkleri token tabanlıdır ve Supabase modunda RPC üzerinden doğrulanır. Detay: `docs/public-form-security.md`.
- Supabase backup gerçek görsel dosyalarını içermez.
- Supabase Storage bucket private tutulmalı ve Storage RLS doğrulanmalıdır.
