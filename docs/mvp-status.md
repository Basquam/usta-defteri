# MVP Durum Notu

Usta Defteri local mode ile demo-ready durumdadır. Local mode tarayıcı localStorage kullanır ve küçük satış demoları için uygundur.

Supabase mode kullanılacaksa proje URL, anon key, `supabase/schema.sql` ve Storage ayarları doğru kurulmalıdır. Auth, RLS, RPC ve Storage akışları gerçek müşteri verisi öncesinde ayrı bir Supabase projesinde doğrulanmalıdır.

Ödeme entegrasyonu yoktur. Paket seçimi manuel beta/demo amaçlıdır; feature gate kontrolleri client-side UX kapılarıdır ve güvenli faturalama uygulaması sayılmamalıdır.

Supabase modunda public müşteri fotoğraf yükleme bilinçli olarak kapalıdır. Güvenli müşteri upload akışı için ileride Edge Function + kısa ömürlü signed upload URL önerilir.
