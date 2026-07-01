# Beta Müşteri Takibi

Bu ekran müşteri tarafı için değil, founder validasyon süreci içindir. Amaç ilk 20-50 işletmeyi düzenli takip etmek; kim cevap verdi, kim demo istedi, kim ödeme sinyali verdi kaybetmemektir.

## CSV şablonu nasıl kullanılır?

1. `/beta` ekranında **Boş CSV Şablonu İndir** butonuna bas.
2. Dosyayı Excel, Google Sheets veya Numbers ile aç.
3. Başlık satırını değiştirme.
4. Google Maps, Instagram veya referansla bulduğun işletmeleri satır satır ekle.
5. Dosyayı `.csv` olarak kaydet.
6. `/beta` ekranında **CSV İçe Aktar** ile yükle.

CSV parser basit tutuldu. En sorunsuz akış, uygulamanın indirdiği şablon veya dışa aktardığı dosya formatını bozmadan kullanmaktır.

## İşletmeler nasıl eklenir?

Google Maps için şehir + sektör aramasıyla başlayabilirsin:

- `Bursa klima servisi`
- `İstanbul kombi servisi`
- `İzmir beyaz eşya servisi`

Instagram için profil açıklamasında servis verdiği şehir, telefon ve WhatsApp bilgisi görünen işletmeleri ekle. İlk kayıt için işletme adı, telefon, şehir, sektör ve kaynak yeterli.

## Takip tarihi nasıl kullanılır?

Her görüşmeden sonra bir sonraki aksiyonu takvim gibi düşün:

- İlk mesaj atıldıysa ertesi gün takip tarihi koy.
- Cevap geldiyse demo planlanan güne takip tarihi koy.
- Demo sonrası fiyat sorulduysa 3 gün sonrası iyi bir takip tarihidir.
- Deneme başladıysa 1 hafta sonrası geri bildirim için uygundur.

`/beta` ekranındaki **Bugün Takip Edilecekler** bölümü takip tarihi bugün veya geçmiş olan adayları gösterir. `paid` ve `not_interested` olanlar bu listeden çıkar.

## İlk hedef

İlk validasyon hedefi küçük ve ölçülebilir olsun:

- 20 işletme ekle
- 10 cevap al
- 3 demo yap
- 1 ücretli pilot sinyali al

Bu araç CRM değildir. Sadece ilk beta görüşmelerini, fiyat geri bildirimlerini ve takip tarihlerini kaybetmemek için sade bir takip defteridir.
