"use client";

import { getDataMode } from "@/lib/config";
import { getSupabaseClient } from "@/lib/supabase/client";
import type { ServiceJob, ServicePhotoEntry, Urgency, WarrantyStatus } from "@/lib/types";
import {
  getFormShareTokenByToken,
  getFullAppData,
  markFormShareTokenUsed,
  replaceFullAppData,
} from "./repository";

export type PublicFormData = {
  tokenId?: string;
  jobId: string;
  companyName: string;
  companyPhone: string;
  jobTitle: string;
  serviceType: string;
  deviceCategory: string;
  brand: string;
  model: string;
  issueDescription: string;
  address: string;
  accessNote: string;
  warrantyStatus: WarrantyStatus;
  urgency: Urgency;
  preferredTime: string;
  customerName: string;
  customerPhone: string;
  customerNote: string;
  expiresAt?: string;
  beforePhotos: ServicePhotoEntry[];
};

export type PublicFormPayload = {
  customerName: string;
  customerPhone: string;
  address: string;
  accessNote: string;
  deviceCategory: string;
  brand: string;
  model: string;
  issueDescription: string;
  warrantyStatus: WarrantyStatus;
  urgency: Urgency;
  preferredTime: string;
  customerNote: string;
  beforePhotos?: ServicePhotoEntry[];
};

export type PublicFormResult<T> = {
  data?: T;
  error?: string;
};

export type PublicFormSubmitResult = {
  success: boolean;
  jobId?: string;
  status?: ServiceJob["status"];
  message: string;
};

type PublicFormRpcRow = {
  token_id?: string;
  job_id: string;
  company_name: string | null;
  company_phone: string | null;
  job_title: string | null;
  service_type: string | null;
  device_category: string | null;
  brand: string | null;
  model: string | null;
  issue_description: string | null;
  address: string | null;
  access_note: string | null;
  warranty_status: WarrantyStatus | null;
  urgency: Urgency | null;
  preferred_time: string | null;
  customer_name: string | null;
  customer_phone: string | null;
  customer_note: string | null;
  expires_at: string | null;
};

type SubmitRpcRow = {
  success: boolean;
  job_id: string | null;
  status: ServiceJob["status"] | null;
  message: string | null;
};

const invalidFormMessage = "Form bağlantısı geçersiz veya süresi dolmuş olabilir.";
const loadErrorMessage = "Form yüklenirken bir sorun oluştu.";
const submitErrorMessage = "Bilgiler gönderilirken bir sorun oluştu.";

export async function getPublicFormByToken(token: string): Promise<PublicFormResult<PublicFormData>> {
  if (shouldUseSupabaseRpc()) {
    return getPublicFormFromSupabase(token);
  }

  return getPublicFormFromLocal(token);
}

export async function submitPublicFormByToken(
  token: string,
  payload: PublicFormPayload
): Promise<PublicFormResult<PublicFormSubmitResult>> {
  if (shouldUseSupabaseRpc()) {
    return submitPublicFormToSupabase(token, payload);
  }

  return submitPublicFormToLocal(token, payload);
}

function shouldUseSupabaseRpc() {
  return getDataMode() === "supabase";
}

async function getPublicFormFromSupabase(token: string): Promise<PublicFormResult<PublicFormData>> {
  const client = getSupabaseClient();
  if (!client) return { error: loadErrorMessage };

  const { data, error } = await client.rpc("get_public_form_by_token", { p_token: token });
  if (error) {
    console.warn("Public form RPC yüklenemedi.", error);
    return { error: invalidFormMessage };
  }

  const row = Array.isArray(data) ? (data[0] as PublicFormRpcRow | undefined) : (data as PublicFormRpcRow | null);
  if (!row) return { error: invalidFormMessage };

  return { data: mapRpcRowToPublicForm(row) };
}

async function submitPublicFormToSupabase(
  token: string,
  payload: PublicFormPayload
): Promise<PublicFormResult<PublicFormSubmitResult>> {
  const client = getSupabaseClient();
  if (!client) return { error: submitErrorMessage };

  const rpcPayload = {
    customerName: payload.customerName,
    customerPhone: payload.customerPhone,
    address: payload.address,
    accessNote: payload.accessNote,
    deviceCategory: payload.deviceCategory,
    brand: payload.brand,
    model: payload.model,
    issueDescription: payload.issueDescription,
    warrantyStatus: payload.warrantyStatus,
    urgency: payload.urgency,
    preferredTime: payload.preferredTime,
    customerNote: payload.customerNote,
  };

  const { data, error } = await client.rpc("submit_public_form_by_token", {
    p_token: token,
    p_payload: rpcPayload,
  });

  if (error) {
    console.warn("Public form RPC kaydedilemedi.", error);
    return { error: submitErrorMessage };
  }

  const row = Array.isArray(data) ? (data[0] as SubmitRpcRow | undefined) : (data as SubmitRpcRow | null);
  if (!row?.success) return { error: row?.message || submitErrorMessage };

  return {
    data: {
      success: true,
      jobId: row.job_id ?? undefined,
      status: row.status ?? undefined,
      message: row.message || "Bilgileriniz alındı.",
    },
  };
}

async function getPublicFormFromLocal(token: string): Promise<PublicFormResult<PublicFormData>> {
  try {
    const tokenRecord = await getFormShareTokenByToken(token);
    if (!tokenRecord || !isUsableToken(tokenRecord)) return { error: invalidFormMessage };

    const data = await getFullAppData();
    const job = data.serviceJobs.find((item) => item.id === tokenRecord.jobId);
    const customer = job ? data.customers.find((item) => item.id === job.customerId) : undefined;
    if (!job || !customer) return { error: invalidFormMessage };

    return {
      data: {
        tokenId: tokenRecord.id,
        jobId: job.id,
        companyName: data.companySettings.companyName,
        companyPhone: data.companySettings.phone,
        jobTitle: job.title,
        serviceType: job.serviceType,
        deviceCategory: job.deviceCategory,
        brand: job.brand,
        model: job.model,
        issueDescription: job.issueDescription,
        address: job.address || customer.address,
        accessNote: job.accessNote,
        warrantyStatus: job.warrantyStatus,
        urgency: job.urgency,
        preferredTime: job.preferredTime,
        customerName: customer.name,
        customerPhone: customer.phone,
        customerNote: job.customerNote,
        expiresAt: tokenRecord.expiresAt,
        beforePhotos: job.beforePhotos,
      },
    };
  } catch (error) {
    console.warn("Local public form yüklenemedi.", error);
    return { error: loadErrorMessage };
  }
}

async function submitPublicFormToLocal(
  token: string,
  payload: PublicFormPayload
): Promise<PublicFormResult<PublicFormSubmitResult>> {
  try {
    const tokenRecord = await getFormShareTokenByToken(token);
    if (!tokenRecord || !isUsableToken(tokenRecord)) return { error: invalidFormMessage };

    const data = await getFullAppData();
    const job = data.serviceJobs.find((item) => item.id === tokenRecord.jobId);
    const customer = job ? data.customers.find((item) => item.id === job.customerId) : undefined;
    if (!job || !customer) return { error: invalidFormMessage };

    const status: ServiceJob["status"] = isReadyToGo(payload) ? "ready_to_go" : "info_missing";
    await replaceFullAppData({
      ...data,
      customers: data.customers.map((item) =>
        item.id === customer.id
          ? {
              ...item,
              name: payload.customerName.trim(),
              phone: payload.customerPhone.trim(),
              address: payload.address.trim(),
            }
          : item
      ),
      serviceJobs: data.serviceJobs.map((item) =>
        item.id === job.id
          ? {
              ...item,
              address: payload.address.trim(),
              accessNote: payload.accessNote.trim(),
              deviceCategory: payload.deviceCategory.trim(),
              brand: payload.brand.trim(),
              model: payload.model.trim(),
              issueDescription: payload.issueDescription.trim(),
              warrantyStatus: payload.warrantyStatus,
              urgency: payload.urgency,
              preferredTime: payload.preferredTime.trim(),
              customerNote: payload.customerNote.trim(),
              beforePhotos: payload.beforePhotos ?? item.beforePhotos,
              status,
              updatedAt: new Date().toISOString(),
            }
          : item
      ),
    });

    await markFormShareTokenUsed(tokenRecord.id);
    return {
      data: {
        success: true,
        jobId: job.id,
        status,
        message: "Bilgileriniz alındı.",
      },
    };
  } catch (error) {
    console.warn("Local public form kaydedilemedi.", error);
    return { error: submitErrorMessage };
  }
}

function mapRpcRowToPublicForm(row: PublicFormRpcRow): PublicFormData {
  return {
    tokenId: row.token_id,
    jobId: row.job_id,
    companyName: row.company_name || "Usta Defteri",
    companyPhone: row.company_phone || "",
    jobTitle: row.job_title || "Servis Bilgi Formu",
    serviceType: row.service_type || "",
    deviceCategory: row.device_category || "",
    brand: row.brand || "",
    model: row.model || "",
    issueDescription: row.issue_description || "",
    address: row.address || "",
    accessNote: row.access_note || "",
    warrantyStatus: normalizeWarrantyStatus(row.warranty_status),
    urgency: normalizeUrgency(row.urgency),
    preferredTime: row.preferred_time || "",
    customerName: row.customer_name || "",
    customerPhone: row.customer_phone || "",
    customerNote: row.customer_note || "",
    expiresAt: row.expires_at || undefined,
    beforePhotos: [],
  };
}

function isReadyToGo(payload: Pick<PublicFormPayload, "customerName" | "customerPhone" | "address" | "deviceCategory" | "issueDescription" | "preferredTime">) {
  return Boolean(
    payload.customerName.trim() &&
      payload.customerPhone.trim() &&
      payload.address.trim() &&
      payload.deviceCategory.trim() &&
      payload.issueDescription.trim() &&
      payload.preferredTime.trim()
  );
}

function isUsableToken(token: { status: string; expiresAt?: string }) {
  return token.status === "active" && (!token.expiresAt || new Date(token.expiresAt).getTime() > Date.now());
}

function normalizeWarrantyStatus(value: unknown): WarrantyStatus {
  return value === "yes" || value === "no" || value === "unknown" ? value : "unknown";
}

function normalizeUrgency(value: unknown): Urgency {
  return value === "low" || value === "high" || value === "normal" ? value : "normal";
}
