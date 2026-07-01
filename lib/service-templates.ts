import { makeId } from "./data/id";
import type { ChecklistItem, ServiceJob } from "./types";

export type ServiceTemplate = {
  id: string;
  name: string;
  deviceCategory: string;
  description: string;
  suggestedTools: string[];
  suggestedParts: string[];
  suggestedPreServiceQuestions: string[];
};

const generalQuestions = [
  "Marka/model nedir?",
  "Arızayı gösteren fotoğraf var mı?",
  "Cihaz nerede konumlu?",
  "Daha önce müdahale edildi mi?",
  "Garanti durumu nedir?",
  "Kat/asansör/otopark bilgisi nedir?",
];

export const serviceTemplates: ServiceTemplate[] = [
  {
    id: "klima-bakim",
    name: "Klima Bakım",
    deviceCategory: "Klima",
    description: "Klima bakım ve kontrol işleri için saha hazırlığı.",
    suggestedTools: ["Multimetre", "Manifold seti", "Merdiven", "Eldiven", "Temizlik bezi"],
    suggestedParts: [
      "Filtre temizleme spreyi",
      "Drenaj hortumu kontrolü",
      "Kaçak kontrol köpüğü",
      "Kablo bağı",
    ],
    suggestedPreServiceQuestions: generalQuestions,
  },
  {
    id: "kombi-ariza",
    name: "Kombi Arıza",
    deviceCategory: "Kombi",
    description: "Kombi arıza tespit ve servis hazırlığı.",
    suggestedTools: [
      "Multimetre",
      "Alyan takımı",
      "Tornavida seti",
      "Basınç kontrol ekipmanı",
      "Eldiven",
    ],
    suggestedParts: [
      "Conta seti",
      "NTC sensör kontrolü",
      "Genleşme tankı kontrolü",
      "Ateşleme elektrodu kontrolü",
    ],
    suggestedPreServiceQuestions: generalQuestions,
  },
  {
    id: "beyaz-esya-servisi",
    name: "Beyaz Eşya Servisi",
    deviceCategory: "Beyaz Eşya",
    description: "Çamaşır, bulaşık ve benzeri beyaz eşya servisleri.",
    suggestedTools: ["Tornavida seti", "Pense", "Multimetre", "Su terazisi", "Eldiven"],
    suggestedParts: [
      "Hortum kelepçesi",
      "Pompa filtresi kontrolü",
      "Tahliye hortumu kontrolü",
      "Kapak lastiği kontrolü",
    ],
    suggestedPreServiceQuestions: generalQuestions,
  },
  {
    id: "elektrik-ariza",
    name: "Elektrik Arıza",
    deviceCategory: "Elektrik",
    description: "Küçük elektrik arıza ve kontrol işleri.",
    suggestedTools: ["Kontrol kalemi", "Multimetre", "İzole tornavida", "Pense", "Kablo sıyırıcı"],
    suggestedParts: ["Wago klemens", "Sigorta kontrolü", "İzole bant", "Kablo bağı"],
    suggestedPreServiceQuestions: generalQuestions,
  },
  {
    id: "tesisat-ariza",
    name: "Tesisat Arıza",
    deviceCategory: "Tesisat",
    description: "Su tesisatı arıza ve parça kontrol hazırlığı.",
    suggestedTools: ["Boru anahtarı", "Kurbağacık anahtar", "Teflon bant", "Eldiven", "Bez"],
    suggestedParts: [
      "Conta seti",
      "Musluk kartuşu kontrolü",
      "Hortum kontrolü",
      "Sifon contası kontrolü",
    ],
    suggestedPreServiceQuestions: generalQuestions,
  },
  {
    id: "mobilya-montaj",
    name: "Mobilya / Montaj",
    deviceCategory: "Mobilya",
    description: "Mobilya kurulum, sabitleme ve küçük montaj işleri.",
    suggestedTools: ["Şarjlı matkap", "Tornavida seti", "Şerit metre", "Su terazisi", "Kalem"],
    suggestedParts: ["Vida seti", "Dübel seti", "Askı aparatı", "Kapak menteşesi kontrolü"],
    suggestedPreServiceQuestions: generalQuestions,
  },
  {
    id: "cam-pvc-aluminyum",
    name: "Cam / PVC / Alüminyum",
    deviceCategory: "Cam/PVC",
    description: "Cam, PVC ve alüminyum bakım veya küçük onarım işleri.",
    suggestedTools: ["Metre", "Silikon tabancası", "Maket bıçağı", "Su terazisi", "Eldiven"],
    suggestedParts: ["Silikon", "Fitil kontrolü", "Vida/dübel seti", "Conta kontrolü"],
    suggestedPreServiceQuestions: generalQuestions,
  },
  {
    id: "genel-teknik-servis",
    name: "Genel Teknik Servis",
    deviceCategory: "Genel",
    description: "Kategori net değilse kullanılabilecek genel hazırlık listesi.",
    suggestedTools: ["Tornavida seti", "Pense", "Multimetre", "Eldiven", "Fener"],
    suggestedParts: ["Kablo bağı", "İzole bant", "Vida seti", "Temizlik bezi"],
    suggestedPreServiceQuestions: generalQuestions,
  },
];

export function getServiceTemplateById(templateId?: string) {
  return serviceTemplates.find((template) => template.id === templateId);
}

export function getTemplateForServiceType(serviceType: string, deviceCategory: string) {
  const text = `${serviceType} ${deviceCategory}`.toLocaleLowerCase("tr-TR");
  return (
    serviceTemplates.find((template) => text.includes(template.name.toLocaleLowerCase("tr-TR"))) ??
    serviceTemplates.find((template) =>
      text.includes(template.deviceCategory.toLocaleLowerCase("tr-TR"))
    ) ??
    serviceTemplates.find((template) => template.id === "genel-teknik-servis")
  );
}

export function createChecklistFromLabels(labels: string[], prefix: string): ChecklistItem[] {
  return labels.map((label) => ({ id: makeId(prefix), label, checked: false }));
}

export function createChecklistFromTemplate(
  template: ServiceTemplate,
  kind: "tools" | "parts"
) {
  return createChecklistFromLabels(
    kind === "tools" ? template.suggestedTools : template.suggestedParts,
    kind === "tools" ? "tool" : "part"
  );
}

export function mergeChecklistWithoutDuplicates(
  current: ChecklistItem[],
  suggestedLabels: string[],
  prefix: string
) {
  const existing = new Set(current.map((item) => normalizeLabel(item.label)));
  const additions = suggestedLabels
    .filter((label) => !existing.has(normalizeLabel(label)))
    .map((label) => ({ id: makeId(prefix), label, checked: false }));

  return { items: [...current, ...additions], addedCount: additions.length };
}

export function getUncheckedChecklistCount(job: Pick<ServiceJob, "toolChecklist" | "partChecklist">) {
  return [...job.toolChecklist, ...job.partChecklist].filter((item) => !item.checked).length;
}

export function getPreServiceQuestions(templateId?: string) {
  return getServiceTemplateById(templateId)?.suggestedPreServiceQuestions ?? generalQuestions;
}

function normalizeLabel(label: string) {
  return label.trim().toLocaleLowerCase("tr-TR");
}
