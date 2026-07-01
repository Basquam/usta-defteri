import type { ChecklistItem, ServiceJob, ServiceJobStatus } from "./types";
import {
  createChecklistFromTemplate,
  getTemplateForServiceType,
} from "./service-templates";
import { makeId } from "./data/id";

export function getDefaultToolChecklist(
  serviceType: string,
  deviceCategory: string
): ChecklistItem[] {
  const template = getTemplateForServiceType(serviceType, deviceCategory);
  if (template) return createChecklistFromTemplate(template, "tools");

  return [
    { id: makeId("tool"), label: "Tornavida seti", checked: false },
    { id: makeId("tool"), label: "Multimetre", checked: false },
    { id: makeId("tool"), label: "Koruyucu eldiven", checked: false },
  ];
}

export function getDefaultPartChecklist(
  serviceType: string,
  deviceCategory: string
): ChecklistItem[] {
  const template = getTemplateForServiceType(serviceType, deviceCategory);
  if (template) return createChecklistFromTemplate(template, "parts");

  return [
    { id: makeId("part"), label: "Kablo bağı", checked: false },
    { id: makeId("part"), label: "İzole bant", checked: false },
    { id: makeId("part"), label: "Vida seti", checked: false },
  ];
}

export function decideInitialStatus(
  job: Pick<ServiceJob, "address" | "accessNote" | "brand" | "model" | "preferredTime">
): ServiceJobStatus {
  const missingPreServiceInfo =
    !job.address.trim() ||
    !job.accessNote.trim() ||
    !job.brand.trim() ||
    !job.model.trim() ||
    !job.preferredTime.trim();

  return missingPreServiceInfo ? "info_missing" : "ready_to_go";
}
