# Veri Modeli Eşlemesi

Bu dosya mevcut TypeScript modellerinin Supabase taslak şemasına nasıl karşılık geldiğini özetler.

- `Customer` -> `customers`
- `ServiceJob` ana alanları -> `service_jobs`
- `ServiceJob.toolChecklist` ve `ServiceJob.partChecklist` -> `job_checklist_items`
- `ServiceJob.beforePhotos` ve `ServiceJob.afterPhotos` -> `job_photos`
- `CompanySettings` -> `companies`

Fotoğraflar local MVP'de dataUrl olarak saklanır. Supabase modunda gerçek dosya Supabase Storage `job-photos` bucket içinde, yolu ise `job_photos.storage_path` alanında tutulur. `job_photos.data_url` yalnızca eski/demo uyumluluğu için geçici fallback alanıdır.

Backup/export/import akışı şu anda local veriyi JSON olarak dışa aktarır. Supabase adapter tamamlandığında aynı repository katmanı üzerinden merkezi veriyi dışa aktarmak mümkün olacaktır.
