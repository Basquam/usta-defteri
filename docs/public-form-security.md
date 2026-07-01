# Güvenli Form Bağlantıları

Usta Defteri müşteri bilgi formunda ham iş id ile çalışan `/form/{jobId}` linklerini üretim yaklaşımı olarak kullanmaz. İş id değerleri tahmin edilemez olsa bile bu model müşteri tarafı için yeterli güvenlik sınırı değildir.

## Token Link Mantığı

- İş detayından güvenli form linki oluşturulur.
- Link formatı: `/form/t/{token}`
- Token rastgele ve tahmin edilmesi zor üretilir.
- Varsayılan geçerlilik süresi 7 gündür.
- İşletme token bağlantısını iptal edebilir.
- Müşteri formu gönderdiğinde `used_at` güncellenir, ancak token süresi dolana veya iptal edilene kadar aktif kalır.

## Supabase Public Form Akışı

Supabase modunda anonim müşteri ekranı base tablolara geniş erişimle bağlanmaz. Public form için iki sınırlı RPC fonksiyonu kullanılır:

- `get_public_form_by_token(token)`: Token aktif ve süresi geçmemişse formu göstermek için gereken en az alanı döndürür.
- `submit_public_form_by_token(token, payload)`: Tokenı doğrular, sadece izin verilen alanları günceller ve iş durumunu `ready_to_go` veya `info_missing` yapar.

Anon role için geniş `companies`, `customers`, `service_jobs`, `job_checklist_items` veya `job_photos` erişimi açılmamalıdır. Public form erişimi bu RPC fonksiyonları üzerinden yürümelidir.

## Güncellenebilen Alanlar

Müşteri formu yalnızca servis öncesi hazırlık bilgilerini günceller:

- müşteri adı
- müşteri telefonu
- adres
- giriş/not bilgisi
- cihaz türü
- marka
- model
- arıza açıklaması
- garanti durumu
- aciliyet
- uygun zaman
- müşteri notu

Hazırlık için zorunlu alanlar doluysa iş `ready_to_go`, eksikse `info_missing` olur.

## Güncellenemeyen Alanlar

Public müşteri formu özellikle şu alanları güncellemez:

- ödeme bilgileri
- servis kanıtı
- yapılan iş
- kullanılan parça
- firma bilgileri
- checklist kayıtları
- fotoğraf kayıtları
- müşteri geçmişi veya diğer işler

## Fotoğraf Yükleme

Local modda demo amaçlı müşteri fotoğrafı localStorage içinde çalışabilir. Supabase modunda public müşteri fotoğraf yükleme şimdilik kapalıdır.

Güvenli üretim yaklaşımı için ileride Edge Function üzerinden token doğrulanmalı, ardından kısa ömürlü signed upload URL üretilmelidir. Böylece Storage bucket public açılmadan müşteri fotoğrafı alınabilir.
