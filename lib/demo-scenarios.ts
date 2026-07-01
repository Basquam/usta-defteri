import { getDefaultPartChecklist, getDefaultToolChecklist } from "./job-defaults";
import { customers as standardCustomers, serviceJobs as standardJobs } from "./mock-data";
import type { Customer, ServiceJob } from "./types";
import type { PlanId } from "./plans";

export type DemoScenarioId = "standard" | "klima-kombi" | "empty";

export type DemoScenario = {
  id: DemoScenarioId;
  label: string;
  description: string;
  customers: Customer[];
  serviceJobs: ServiceJob[];
  planId?: PlanId;
};

const now = new Date();
const lastMonth = new Date(now);
lastMonth.setMonth(now.getMonth() - 1);
const overdue = new Date(now);
overdue.setDate(now.getDate() - 3);

export const demoScenarios: DemoScenario[] = [
  {
    id: "standard",
    label: "Standart demo verileri",
    description: "Mevcut örnek müşteri ve servis işlerini yükler.",
    customers: standardCustomers,
    serviceJobs: standardJobs,
  },
  {
    id: "klima-kombi",
    label: "Klima/kombi servis demo senaryosu",
    description: "3 dakikalık satış demosu için eksik bilgi, rapor ve bakım fırsatı akışlarını yükler.",
    planId: "pro",
    customers: [
      {
        id: "demo-cus-001",
        name: "Mehmet Yılmaz",
        phone: "+90 532 410 16 16",
        address: "Ataevler Mah. Nilüfer / Bursa",
        note: "WhatsApp üzerinden ulaştı, iş çıkışı aranmak istiyor.",
        createdAt: now.toISOString(),
      },
      {
        id: "demo-cus-002",
        name: "Ayşe Demir",
        phone: "+90 544 222 30 30",
        address: "Soğanlı Mah. Osmangazi / Bursa",
        note: "Kombi yıllık bakımını düzenli yaptırıyor.",
        createdAt: now.toISOString(),
      },
      {
        id: "demo-cus-003",
        name: "Erkan Kaya",
        phone: "+90 555 808 24 24",
        address: "Davutdede Mah. Yıldırım / Bursa",
        note: "Geçen yaz klima bakımı yapılmıştı.",
        createdAt: lastMonth.toISOString(),
      },
    ],
    serviceJobs: [
      createDemoJob({
        id: "demo-job-missing-info",
        customerId: "demo-cus-001",
        demoTag: "Demo: Eksik Bilgi",
        title: "Klima soğutmuyor",
        serviceType: "Klima Arıza",
        deviceCategory: "Split klima",
        brand: "",
        model: "",
        issueDescription: "Müşteri klimanın çalıştığını ancak ortamı soğutmadığını belirtti.",
        address: "Ataevler Mah. Nilüfer / Bursa",
        accessNote: "Site güvenliğine servis geleceği bildirilecek.",
        preferredTime: "",
        status: "info_missing",
        urgency: "normal",
        paymentStatus: "pending",
        customerNote: "Marka/model ve uygun saat formdan istenecek.",
      }),
      createDemoJob({
        id: "demo-job-report",
        customerId: "demo-cus-002",
        demoTag: "Demo: Rapor Bekliyor",
        title: "Kombi yıllık bakım",
        serviceType: "Kombi Bakım",
        deviceCategory: "Kombi",
        brand: "Vaillant",
        model: "ecoTEC Pro",
        issueDescription: "Kış öncesi yıllık bakım ve genel güvenlik kontrolü talep edildi.",
        address: "Soğanlı Mah. Osmangazi / Bursa",
        accessNote: "Kombi mutfak balkonunda.",
        preferredTime: "Bugün 15:00 - 17:00",
        status: "completed",
        beforePhotos: ["Kombi ön kapak", "Basınç göstergesi"],
        afterPhotos: ["Temizlenen filtre", "Çalışma testi"],
        workPerformed:
          "Kombi genel bakım kontrolü yapıldı. Filtre temizliği tamamlandı. Su basıncı kontrol edildi. Yanma ve ateşleme kontrolü yapıldı.",
        usedParts: "Conta kontrol edildi, parça değişimi yapılmadı.",
        paymentStatus: "paid",
        paymentAmount: 1200,
        customerApproval: false,
        customerNote: "Rapor WhatsApp üzerinden gönderilecek, müşteri onayı bekleniyor.",
      }),
      createDemoJob({
        id: "demo-job-reminder",
        customerId: "demo-cus-003",
        demoTag: "Demo: Bakım Fırsatı",
        title: "Klima yaz bakım takibi",
        serviceType: "Klima Bakım",
        deviceCategory: "Split klima",
        brand: "Arçelik",
        model: "12325 A++",
        issueDescription: "Geçmiş servis sonrası periyodik bakım hatırlatması.",
        address: "Davutdede Mah. Yıldırım / Bursa",
        accessNote: "Dış ünite balkonda.",
        preferredTime: "Hafta içi sabah",
        status: "closed",
        beforePhotos: ["Bakım öncesi iç ünite"],
        afterPhotos: ["Bakım sonrası filtre"],
        workPerformed: "İç ünite filtreleri temizlendi, drenaj hattı ve soğutma performansı kontrol edildi.",
        usedParts: "Filtre temizleme solüsyonu",
        paymentStatus: "paid",
        paymentAmount: 900,
        customerApproval: true,
        customerNote: "Yeni sezon öncesi tekrar bakım için aranacak.",
        nextServiceDate: overdue.toISOString().slice(0, 10),
        reminderStatus: "scheduled",
        createdAt: lastMonth.toISOString(),
        updatedAt: lastMonth.toISOString(),
      }),
    ],
  },
  {
    id: "empty",
    label: "Boş başla",
    description: "Müşteri ve iş kayıtlarını temizler; firma ayarlarını korur.",
    customers: [],
    serviceJobs: [],
  },
];

export function getDemoScenarioById(id: DemoScenarioId) {
  return demoScenarios.find((scenario) => scenario.id === id) ?? demoScenarios[0];
}

function createDemoJob(input: Partial<ServiceJob> & Pick<ServiceJob, "id" | "customerId" | "title" | "serviceType" | "deviceCategory" | "issueDescription">): ServiceJob {
  const createdAt = input.createdAt ?? now.toISOString();
  const serviceType = input.serviceType;
  const deviceCategory = input.deviceCategory;

  return {
    id: input.id,
    customerId: input.customerId,
    demoTag: input.demoTag,
    title: input.title,
    serviceType,
    deviceCategory,
    brand: input.brand ?? "",
    model: input.model ?? "",
    issueDescription: input.issueDescription,
    address: input.address ?? "",
    accessNote: input.accessNote ?? "",
    warrantyStatus: input.warrantyStatus ?? "unknown",
    urgency: input.urgency ?? "normal",
    preferredTime: input.preferredTime ?? "",
    status: input.status ?? "new",
    beforePhotos: input.beforePhotos ?? [],
    afterPhotos: input.afterPhotos ?? [],
    toolChecklist: input.toolChecklist ?? getDefaultToolChecklist(serviceType, deviceCategory),
    partChecklist: input.partChecklist ?? getDefaultPartChecklist(serviceType, deviceCategory),
    workPerformed: input.workPerformed ?? "",
    usedParts: input.usedParts ?? "",
    paymentStatus: input.paymentStatus ?? "pending",
    paymentAmount: input.paymentAmount ?? 0,
    customerApproval: input.customerApproval ?? false,
    customerNote: input.customerNote ?? "",
    nextServiceDate: input.nextServiceDate,
    nextServiceNote: input.nextServiceNote,
    reminderStatus: input.reminderStatus ?? "none",
    lastReminderSentAt: input.lastReminderSentAt,
    createdAt,
    updatedAt: input.updatedAt ?? createdAt,
  };
}
