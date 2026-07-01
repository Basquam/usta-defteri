# 20 İşletme Validasyon Sprinti

## Hedef

- 20 klima/kombi servis işletmesiyle konuşmak.
- 3 dakikalık demoyu göstermek.
- Problemin gerçek olup olmadığını öğrenmek.
- Ödeme yapıp yapmayacaklarını öğrenmek.
- Tüm geri bildirimi Beta Takip panelinde kaydetmek.

Bu sprintte yeni özellik eklenmez; sadece mevcut uygulama gerçek işletmelerle test edilir.

## Kimlere Yazılacak?

- Klima servisi
- Kombi servisi
- Klima bakım/montaj
- Küçük teknik servis işletmeleri
- Owner-operated veya 2-5 kişilik ekipler

## Nereden Bulunacak?

- Google Maps
- Instagram
- WhatsApp Business işletme listeleri
- Yerel esnaf/servis dizinleri
- Mevcut kişisel çevre
- Referanslar

## İlk Mesaj

**Varyant 1 (kısa):**
Merhaba, küçük servis ekipleri için WhatsApp'tan gelen işleri kaybetmemek, gitmeden önce müşteriden bilgi almak ve servis sonrası fotoğraflı rapor göndermek için basit bir uygulama hazırlıyorum. 3 dakikalık demo gösterebilir miyim?

**Varyant 2 (biraz daha samimi):**
Merhaba, klima/kombi servisleri için sade bir dijital servis defteri geliştiriyorum. Amacım satış değil, gerçekten işinize yarar mı diye fikrinizi almak. 3 dakikanızı alır, gösterebilir miyim?

**Varyant 3 (bakım hatırlatma vurgulu):**
Merhaba, eski müşterilerin bakım zamanı geldiğinde hatırlatma ve fotoğraflı servis raporu için bir uygulama hazırlıyorum. Küçük servis ekiplerinden gerçek geri bildirim topluyorum. Kısa bir demo gösterebilir miyim?

Abartılı vaat yok; "3 dakikalık demo" ve gerçek geri bildirim isteği net.

## Demo Akışı

Mevcut `/demo` sayfasındaki akış kullanılır:

0. `/demo` üzerinden klima/kombi demo senaryosunu yükle
1. Dashboard
2. Eksik bilgili iş
3. Gitmeden Bil
4. Servis Çantası
5. Servis Kanıtı
6. Rapor
7. Bakım Hatırlatma
8. Beta Takip kaydı

## Görüşmede Sorulacak Sorular

- Şu an servis taleplerini nerede takip ediyorsunuz?
- Müşteriden gitmeden önce hangi bilgileri almakta zorlanıyorsunuz?
- Servis sonrası rapor/kanıt gönderiyor musunuz?
- Bakım zamanı gelen müşterileri nasıl hatırlıyorsunuz?
- Böyle bir sistem işinize yarasa aylık kaç TL mantıklı olur?
- En gereksiz gördüğünüz ekran/özellik hangisi?
- Eksik olursa "kullanmam" dediğiniz şey nedir?

## Satın Alma Sinyalleri

- Fiyat soruyorsa
- Kendi müşterileriyle denemek istiyorsa
- "Bunu bize kurabilir misin?" diyorsa
- Bakım hatırlatmayı önemsiyorsa
- Raporu müşteriye göndermek istiyorsa

## Ret / İtiraz Notları

- "WhatsApp yetiyor"
- "Ben deftere yazıyorum"
- "Uğraşamam"
- "Elemanlar kullanmaz"
- "Fiyatı ne olacak?"
- "Telefonda çalışıyor mu?"
- "Müşteri form doldurur mu?"

Her itiraz, işletme adıyla birlikte Beta Takip panelindeki notlara kısaca yazılır.

## Beta Takip Paneline Ne Girilecek?

- İşletme adı
- Telefon
- Sektör
- Durum
- Demo yapıldı mı
- Fiyat tepkisi
- En büyük problem
- Sonraki takip tarihi
- Ödeme sinyali
- İtirazlar

## Karar Kriteri

**Güçlü sinyal:**
- 20 görüşmeden en az 5 ciddi ilgi
- En az 2 işletme pilot kullanmak istiyor
- En az 1 işletme ödeme konuşmasına giriyor

**Zayıf sinyal:**
- Herkes "güzel ama gerek yok" diyorsa
- Kimse kendi verisiyle denemek istemiyorsa
- Problem gerçek görünmüyorsa

## Sprint Sonrası Karar

- **Devam:** pilot müşterilerle beta.
- **Daralt:** sadece klima/kombi bakım hatırlatma + rapor.
- **Pivot:** Gitmeden Bil / Servis Kanıtı / Bakım Hatırlatma'dan en güçlü olanı öne çıkar.
- **Durdur:** ödeme niyeti yoksa yeni özellik ekleme.
