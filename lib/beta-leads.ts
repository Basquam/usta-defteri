import type { BetaLeadSource, BetaLeadStatus, ChecklistItem, WillingnessToPay } from "./types";

export const betaLeadStatusLabels: Record<BetaLeadStatus, string> = {
  to_contact: "Yazılacak",
  contacted: "Yazıldı",
  replied: "Cevap Verdi",
  demo_scheduled: "Demo Planlandı",
  demo_done: "Demo Yapıldı",
  trial_started: "Deneme Başladı",
  paid: "Ödeme Sinyali / Ücretli",
  not_interested: "İlgilenmedi",
};

export const betaLeadSourceLabels: Record<BetaLeadSource, string> = {
  google_maps: "Google Maps",
  instagram: "Instagram",
  referral: "Referans",
  whatsapp: "WhatsApp",
  other: "Diğer",
};

export const willingnessLabels: Record<WillingnessToPay, string> = {
  unknown: "Bilinmiyor",
  no: "Hayır",
  maybe: "Belki",
  yes: "Evet",
};

export const betaLeadStatusOptions = Object.keys(betaLeadStatusLabels) as BetaLeadStatus[];
export const betaLeadSourceOptions = Object.keys(betaLeadSourceLabels) as BetaLeadSource[];
export const willingnessOptions = Object.keys(willingnessLabels) as WillingnessToPay[];

export function createDefaultDemoChecklist(): ChecklistItem[] {
  return [
    "Problem soruları soruldu",
    "Gitmeden Bil gösterildi",
    "Servis Çantası gösterildi",
    "Rapor gösterildi",
    "Bakım Hatırlatıcı gösterildi",
    "Fiyat soruldu",
    "Takip tarihi belirlendi",
  ].map((label, index) => ({
    id: `demo-check-${index + 1}`,
    label,
    checked: false,
  }));
}
