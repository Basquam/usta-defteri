import { createDefaultBetaLead } from "@/lib/data/defaults";
import type { BetaLead, BetaLeadSource, BetaLeadStatus, WillingnessToPay } from "@/lib/types";

export const betaLeadCsvColumns = [
  "businessName",
  "contactName",
  "phone",
  "instagramOrWebsite",
  "city",
  "sector",
  "source",
  "status",
  "currentTool",
  "weeklyJobCount",
  "biggestPain",
  "interestedFeature",
  "priceFeedback",
  "willingnessToPay",
  "followUpDate",
  "notes",
  "createdAt",
  "updatedAt",
] as const;

type CsvColumn = (typeof betaLeadCsvColumns)[number];
type CsvRow = Record<CsvColumn, string>;

const templateRows: Partial<CsvRow>[] = [
  {
    businessName: "Nilüfer Klima Servisi",
    contactName: "Mehmet Usta",
    phone: "905551112233",
    city: "Bursa",
    sector: "Klima servisi",
    source: "google_maps",
    status: "to_contact",
    currentTool: "WhatsApp + defter",
    weeklyJobCount: "25",
    biggestPain: "Servis öncesi eksik bilgi ve bakım hatırlatma",
    interestedFeature: "Gitmeden Bil + Bakım Hatırlatıcı",
    willingnessToPay: "maybe",
  },
  {
    businessName: "Osmangazi Kombi Bakım",
    contactName: "Ayşe Hanım",
    phone: "905552223344",
    city: "Bursa",
    sector: "Kombi servisi",
    source: "instagram",
    status: "contacted",
    currentTool: "WhatsApp",
    weeklyJobCount: "15",
    biggestPain: "Rapor ve ödeme takibi dağınık",
    interestedFeature: "Servis Kanıtı + Rapor",
    willingnessToPay: "unknown",
  },
];

export function exportBetaLeadsCsv(leads: BetaLead[]) {
  return toCsv(
    leads.map((lead) => ({
      businessName: lead.businessName,
      contactName: lead.contactName,
      phone: lead.phone,
      instagramOrWebsite: lead.instagramOrWebsite,
      city: lead.city,
      sector: lead.sector,
      source: lead.source,
      status: lead.status,
      currentTool: lead.currentTool,
      weeklyJobCount: lead.weeklyJobCount === undefined ? "" : String(lead.weeklyJobCount),
      biggestPain: lead.biggestPain,
      interestedFeature: lead.interestedFeature,
      priceFeedback: lead.priceFeedback,
      willingnessToPay: lead.willingnessToPay,
      followUpDate: lead.followUpDate ?? "",
      notes: lead.notes,
      createdAt: lead.createdAt,
      updatedAt: lead.updatedAt,
    }))
  );
}

export function getBetaLeadsCsvTemplate() {
  return toCsv(templateRows);
}

export function downloadCsvFile(fileName: string, csv: string) {
  const blob = new Blob([`\uFEFF${csv}`], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export function getBetaLeadsCsvFileName(date = new Date()) {
  return `usta-defteri-beta-adaylari-${formatDate(date)}.csv`;
}

export function getBetaLeadsTemplateFileName(date = new Date()) {
  return `usta-defteri-beta-adaylari-sablon-${formatDate(date)}.csv`;
}

export function parseBetaLeadsCsv(csv: string): BetaLead[] {
  const rows = parseCsvRows(csv.replace(/^\uFEFF/, ""));
  if (rows.length < 2) return [];

  const headers = rows[0].map((header) => header.trim());
  const hasExpectedHeaders = betaLeadCsvColumns.every((column) => headers.includes(column));
  if (!hasExpectedHeaders) {
    throw new Error("Invalid beta lead CSV headers.");
  }

  return rows
    .slice(1)
    .map((row) => rowToRecord(headers, row))
    .filter((row) => Object.values(row).some((value) => value.trim()))
    .map((row) =>
      createDefaultBetaLead({
        businessName: row.businessName || "İsimsiz İşletme",
        contactName: row.contactName,
        phone: row.phone,
        instagramOrWebsite: row.instagramOrWebsite,
        city: row.city,
        sector: row.sector,
        source: normalizeSource(row.source),
        status: normalizeStatus(row.status),
        currentTool: row.currentTool,
        weeklyJobCount: parseOptionalNumber(row.weeklyJobCount),
        biggestPain: row.biggestPain,
        interestedFeature: row.interestedFeature,
        priceFeedback: row.priceFeedback,
        willingnessToPay: normalizeWillingness(row.willingnessToPay),
        followUpDate: row.followUpDate || undefined,
        notes: row.notes,
        createdAt: row.createdAt || undefined,
        updatedAt: row.updatedAt || undefined,
      })
    );
}

function toCsv(rows: Array<Partial<CsvRow>>) {
  const lines = [
    betaLeadCsvColumns.join(","),
    ...rows.map((row) => betaLeadCsvColumns.map((column) => escapeCsvCell(row[column] ?? "")).join(",")),
  ];
  return lines.join("\r\n");
}

function escapeCsvCell(value: string) {
  if (/[",\r\n]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

function parseCsvRows(csv: string) {
  const rows: string[][] = [];
  let currentRow: string[] = [];
  let currentCell = "";
  let inQuotes = false;

  for (let index = 0; index < csv.length; index += 1) {
    const char = csv[index];
    const nextChar = csv[index + 1];

    if (char === '"' && inQuotes && nextChar === '"') {
      currentCell += '"';
      index += 1;
      continue;
    }

    if (char === '"') {
      inQuotes = !inQuotes;
      continue;
    }

    if (char === "," && !inQuotes) {
      currentRow.push(currentCell);
      currentCell = "";
      continue;
    }

    if ((char === "\n" || char === "\r") && !inQuotes) {
      if (char === "\r" && nextChar === "\n") index += 1;
      currentRow.push(currentCell);
      rows.push(currentRow);
      currentRow = [];
      currentCell = "";
      continue;
    }

    currentCell += char;
  }

  currentRow.push(currentCell);
  rows.push(currentRow);
  return rows.filter((row) => row.some((cell) => cell.trim()));
}

function rowToRecord(headers: string[], row: string[]): CsvRow {
  return betaLeadCsvColumns.reduce((record, column) => {
    const index = headers.indexOf(column);
    record[column] = index >= 0 ? row[index]?.trim() ?? "" : "";
    return record;
  }, {} as CsvRow);
}

function normalizeStatus(value: string): BetaLeadStatus {
  return isBetaLeadStatus(value) ? value : "to_contact";
}

function parseOptionalNumber(value: string) {
  if (!value.trim()) return undefined;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : undefined;
}

function normalizeSource(value: string): BetaLeadSource {
  return isBetaLeadSource(value) ? value : "other";
}

function normalizeWillingness(value: string): WillingnessToPay {
  return isWillingness(value) ? value : "unknown";
}

function isBetaLeadStatus(value: string): value is BetaLeadStatus {
  return [
    "to_contact",
    "contacted",
    "replied",
    "demo_scheduled",
    "demo_done",
    "trial_started",
    "paid",
    "not_interested",
  ].includes(value);
}

function isBetaLeadSource(value: string): value is BetaLeadSource {
  return ["google_maps", "instagram", "referral", "whatsapp", "other"].includes(value);
}

function isWillingness(value: string): value is WillingnessToPay {
  return ["unknown", "no", "maybe", "yes"].includes(value);
}

function formatDate(date: Date) {
  return date.toISOString().slice(0, 10);
}
