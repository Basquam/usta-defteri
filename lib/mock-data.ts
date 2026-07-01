import type { CompanySettings, Customer, ServiceJob } from "./types";

export const companySettings: CompanySettings = {
  companyName: "Usta Defteri Servis",
  phone: "+90 532 444 19 84",
  logoUrl: "",
  iban: "TR12 0006 2000 1234 0006 7890 01",
  reportFooterText:
    "Bu servis özeti bilgilendirme amaçlıdır. Garanti ve ödeme koşulları firma kaydına göre değerlendirilir.",
  hasCompletedOnboarding: false,
  preferredStartMode: "demo",
  currentPlanId: "free",
};

export const customers: Customer[] = [
  {
    id: "cus-001",
    name: "Ayse Demir",
    phone: "+90 532 118 42 21",
    address: "Atakent Mah. 221. Sok. No:14 D:7 Kucukcekmece / Istanbul",
    note: "Apartman girisi sifreli, gelmeden 20 dakika once aranmali.",
    createdAt: "2026-06-20T09:10:00.000Z",
  },
  {
    id: "cus-002",
    name: "Mehmet Kaya",
    phone: "+90 555 276 09 33",
    address: "Cemal Gursel Cad. No:88 D:3 Cankaya / Ankara",
    note: "Kombi mutfak balkonunda. Parca degisimi icin onay istiyor.",
    createdAt: "2026-06-20T10:25:00.000Z",
  },
  {
    id: "cus-003",
    name: "Zeynep Arslan",
    phone: "+90 542 601 78 10",
    address: "Yali Mah. Sahil Yolu No:31 D:12 Karsiyaka / Izmir",
    note: "Site guvenligine servis plakasi bildirilecek.",
    createdAt: "2026-06-20T12:40:00.000Z",
  },
];

export const serviceJobs: ServiceJob[] = [
  {
    id: "job-001",
    customerId: "cus-001",
    title: "Salon klima periyodik bakim",
    serviceType: "Klima Bakimi",
    deviceCategory: "Split klima",
    brand: "Arcelik",
    model: "12325 A++",
    issueDescription:
      "Klima sogutuyor fakat kotu koku yapiyor. Filtre temizligi ve genel bakim talep edildi.",
    address: customers[0].address,
    accessNote: "Binada otopark yok, malzeme icin kisa sureli durulabilir.",
    warrantyStatus: "no",
    urgency: "normal",
    preferredTime: "Bugun 14:00 - 16:00",
    status: "ready_to_go",
    beforePhotos: ["Ic unite on kapak", "Dis unite konumu"],
    afterPhotos: ["Temiz filtre", "Calisma testi"],
    toolChecklist: [
      { id: "tool-001", label: "Klima yikama ortusu", checked: true },
      { id: "tool-002", label: "Basincli pompa", checked: true },
      { id: "tool-003", label: "Manometre seti", checked: false },
    ],
    partChecklist: [
      { id: "part-001", label: "Filtre temizleme spreyi", checked: true },
      { id: "part-002", label: "Drenaj hortumu kelepcesi", checked: false },
    ],
    workPerformed:
      "Ic unite filtreleri temizlendi, evaporator yuzeyi bakim solusyonu ile yikandi, drenaj hatti kontrol edildi.",
    usedParts: "Filtre temizleme solusyonu, drenaj kelepcesi",
    paymentStatus: "paid",
    paymentAmount: 850,
    customerApproval: true,
    customerNote: "Koku sikayeti gecti, yaz sonunda tekrar bakim istiyor.",
    createdAt: "2026-06-21T07:30:00.000Z",
    updatedAt: "2026-06-21T11:20:00.000Z",
  },
  {
    id: "job-002",
    customerId: "cus-002",
    title: "Kombi sicak su arizasi",
    serviceType: "Kombi Ariza",
    deviceCategory: "Kombi",
    brand: "Vaillant",
    model: "ecoTEC Pro",
    issueDescription:
      "Sicak su acilinca kombi devreye giriyor ancak kisa sure sonra hata veriyor.",
    address: customers[1].address,
    accessNote: "Mutfak balkonu dar, merdiven gerekmez.",
    warrantyStatus: "unknown",
    urgency: "high",
    preferredTime: "Bugun mumkun olan en erken saat",
    status: "info_missing",
    beforePhotos: [],
    afterPhotos: [],
    toolChecklist: [
      { id: "tool-004", label: "Multimetre", checked: true },
      { id: "tool-005", label: "Kombi servis anahtar seti", checked: true },
      { id: "tool-006", label: "Baca analiz cihazi", checked: false },
    ],
    partChecklist: [
      { id: "part-003", label: "NTC sensor", checked: false },
      { id: "part-004", label: "Akis tribunu", checked: false },
    ],
    workPerformed: "Ariza tespiti bekliyor.",
    usedParts: "Henuz parca kullanilmadi.",
    paymentStatus: "pending",
    paymentAmount: 0,
    customerApproval: false,
    customerNote: "Hata kodunun fotografi istenecek.",
    createdAt: "2026-06-21T08:15:00.000Z",
    updatedAt: "2026-06-21T08:45:00.000Z",
  },
  {
    id: "job-003",
    customerId: "cus-003",
    title: "Camasir makinesi su bosaltmiyor",
    serviceType: "Beyaz Esya Servisi",
    deviceCategory: "Camasir makinesi",
    brand: "Bosch",
    model: "Serie 4",
    issueDescription:
      "Program sonunda su haznede kaliyor. Musteri pompa sesinin normalden farkli oldugunu belirtti.",
    address: customers[2].address,
    accessNote: "Site guvenlik kaydi gerekli. Servis asansoru kullanilabilir.",
    warrantyStatus: "no",
    urgency: "low",
    preferredTime: "Yarin 10:00 - 12:00",
    status: "completed",
    beforePhotos: ["Makine genel gorunum", "Pompa filtresi"],
    afterPhotos: ["Temizlenen filtre", "Test programi sonucu"],
    toolChecklist: [
      { id: "tool-007", label: "Torx tornavida seti", checked: true },
      { id: "tool-008", label: "Su tahliye kabi", checked: true },
      { id: "tool-009", label: "Kacak akim kontrol kalemi", checked: true },
    ],
    partChecklist: [
      { id: "part-005", label: "Pompa filtresi contasi", checked: true },
      { id: "part-006", label: "Tahliye hortumu", checked: false },
    ],
    workPerformed:
      "Pompa filtresi sokuldu, yabanci cisim temizlendi, tahliye hortumu kontrol edildi ve kisa program testi yapildi.",
    usedParts: "Pompa filtresi contasi",
    paymentStatus: "partial",
    paymentAmount: 600,
    customerApproval: true,
    customerNote: "Kalan odeme havale ile alinacak.",
    createdAt: "2026-06-20T14:05:00.000Z",
    updatedAt: "2026-06-21T09:50:00.000Z",
  },
];

export function getCustomerById(id: string) {
  return customers.find((customer) => customer.id === id);
}

export function getJobById(id: string) {
  return serviceJobs.find((job) => job.id === id);
}

export function getCustomerForJob(job: ServiceJob) {
  return getCustomerById(job.customerId);
}
