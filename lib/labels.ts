import type { PaymentStatus, ServiceJobStatus, Urgency, WarrantyStatus } from "./types";

export const statusLabels: Record<ServiceJobStatus, string> = {
  new: "Yeni",
  info_missing: "Bilgi Eksik",
  ready_to_go: "Gitmeye Hazır",
  in_progress: "Sahada",
  completed: "Tamamlandı",
  payment_pending: "Ödeme Bekliyor",
  closed: "Kapandı",
};

export const urgencyLabels: Record<Urgency, string> = {
  low: "Düşük",
  normal: "Normal",
  high: "Acil",
};

export const paymentLabels: Record<PaymentStatus, string> = {
  not_required: "Ödeme gerekmiyor",
  pending: "Ödeme bekliyor",
  paid: "Ödendi",
  partial: "Kısmi ödendi",
};

export const warrantyLabels: Record<WarrantyStatus, string> = {
  unknown: "Bilinmiyor",
  yes: "Garantili",
  no: "Garanti dışı",
};
