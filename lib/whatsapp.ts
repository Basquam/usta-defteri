import type { BetaLead, CompanySettings, Customer, ServiceJob } from "./types";
import { paymentLabels } from "./labels";

function normalizePhone(phone: string) {
  return phone.replace(/\D/g, "").replace(/^0/, "90");
}

function waLink(phone: string, message: string) {
  const normalizedPhone = normalizePhone(phone);
  if (!normalizedPhone || !message.trim()) return "#";
  return `https://wa.me/${normalizedPhone}?text=${encodeURIComponent(message)}`;
}

export function serviceConfirmationLink(customer: Customer, job: ServiceJob) {
  return waLink(
    customer.phone,
    `Merhaba ${customer.name}, ${job.title} için servis kaydınızı aldık. Tercih edilen zaman: ${
      job.preferredTime || "netleşmedi"
    }. Adres: ${job.address || "bekleniyor"}. Gelmeden önce bilgi vereceğiz.`
  );
}

export function missingInfoRequestLink(customer: Customer, job: ServiceJob) {
  return waLink(
    customer.phone,
    `Merhaba ${customer.name}, ${job.title} için yola çıkmadan önce birkaç bilgiye ihtiyacımız var. Cihazın marka/model bilgisini, hata kodu varsa fotoğrafını ve cihaz konumunu paylaşabilir misiniz?`
  );
}

export function reportReadyLink(
  customer: Customer,
  job: ServiceJob,
  settings: CompanySettings
) {
  return waLink(
    customer.phone,
    `Merhaba ${customer.name}, ${settings.companyName} servis raporunuz hazır. Yapılan işlem: ${
      job.workPerformed || "rapora eklenecek"
    }. Kullanılan parça: ${job.usedParts || "yok"}. Ödeme durumu: ${
      paymentLabels[job.paymentStatus]
    }.`
  );
}

export function reportUrlMessageLink(customer: Customer, reportUrl: string) {
  return waLink(
    customer.phone,
    `Merhaba ${customer.name}, servis işleminize ait rapor bağlantısı aşağıdadır: ${reportUrl}`
  );
}

export function paymentReminderLink(
  customer: Customer,
  job: ServiceJob,
  settings: CompanySettings
) {
  return waLink(
    customer.phone,
    `Merhaba ${customer.name}, ${job.title} servis kaydı için ${
      job.paymentAmount || ""
    } TL ödeme bekleniyor. Havale için IBAN: ${settings.iban}. Teşekkürler.`
  );
}

export function preServiceFormLink(customer: Customer, formUrl: string) {
  return waLink(
    customer.phone,
    `Merhaba ${customer.name}, servis öncesi doğru hazırlık yapabilmemiz için aşağıdaki kısa formu doldurabilir misiniz? ${formUrl}`
  );
}

export function maintenanceReminderLink(
  customer: Customer,
  job: ServiceJob,
  settings: CompanySettings
) {
  return waLink(
    customer.phone,
    `Merhaba ${customer.name}, daha önce yapılan ${job.serviceType} işleminizin bakım/takip zamanı yaklaşmıştır. Uygun olduğunuz bir gün için servis planlaması yapabiliriz. ${settings.companyName}`
  );
}

export function generateBetaContactMessage(settings?: Partial<CompanySettings>) {
  const businessType = settings?.businessType || settings?.primaryServiceType || "belirtmek isterim";
  return `Merhaba, Usta Defteri beta kullanımı hakkında bilgi almak istiyorum. İşletme türüm: ${businessType}.`;
}

export function getBetaContactPhone() {
  return process.env.NEXT_PUBLIC_BETA_CONTACT_PHONE || "";
}

export function betaContactLink(settings?: Partial<CompanySettings>) {
  const phone = getBetaContactPhone();
  if (!phone) return "";
  return waLink(phone, generateBetaContactMessage(settings));
}

export function generateBetaInitialMessage(lead: BetaLead) {
  return `${betaLeadGreeting(lead)}, Usta Defteri adında servis işletmeleri için kısa bir dijital servis defteri hazırlıyoruz. WhatsApp'tan gelen işleri, servis öncesi bilgiyi ve fotoğraflı raporu tek yerde topluyor. Size 10 dakikalık kısa bir demo gösterebilir miyim?`;
}

export function generateBetaFollowUpMessage(lead: BetaLead) {
  return `${betaLeadGreeting(lead)}, bugün gösterdiğim Usta Defteri demosu sonrası kısa fikrinizi almak isterim. En faydalı gördüğünüz özellik ve aylık fiyat beklentiniz ne olurdu?`;
}

export function generateBetaTrialMessage(lead: BetaLead) {
  return `${betaLeadGreeting(lead)}, Usta Defteri beta denemesini başlatabiliriz. İlk birkaç servis işinizde birlikte deneyip eksik kalan yerleri not alalım.`;
}

export function generateBetaReminderMessage(lead: BetaLead) {
  return `${betaLeadGreeting(lead)}, geçen gün bahsettiğim Usta Defteri demosu için tekrar yazıyorum. WhatsApp'tan gelen servis işlerini, fotoğraflı raporu ve bakım hatırlatmayı tek yerde topluyoruz. Uygun olduğunuzda 10 dakikalık kısa demo gösterebilirim.`;
}

export function betaLeadInitialLink(lead: BetaLead) {
  return waLink(lead.phone, generateBetaInitialMessage(lead));
}

export function betaLeadFollowUpLink(lead: BetaLead) {
  return waLink(lead.phone, generateBetaFollowUpMessage(lead));
}

export function betaLeadTrialLink(lead: BetaLead) {
  return waLink(lead.phone, generateBetaTrialMessage(lead));
}

export function betaLeadReminderLink(lead: BetaLead) {
  return waLink(lead.phone, generateBetaReminderMessage(lead));
}

function betaLeadGreeting(lead: BetaLead) {
  return lead.contactName.trim() ? `Merhaba ${lead.contactName.trim()}` : "Merhaba";
}
