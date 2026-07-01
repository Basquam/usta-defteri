import type { User } from "@supabase/supabase-js";
import { getSeedData } from "@/lib/data/defaults";
import { getSupabaseClient } from "./client";

export async function createCompanyForUser(user: User, companyName: string) {
  const client = getSupabaseClient();
  if (!client) throw new Error("Supabase client is not configured.");

  const seed = getSeedData().companySettings;
  const { data: existingMembership } = await client
    .from("company_members")
    .select("company_id")
    .eq("user_id", user.id)
    .limit(1)
    .maybeSingle();

  if (existingMembership?.company_id) return existingMembership.company_id as string;

  const { data: company, error: companyError } = await client
    .from("companies")
    .insert({
      owner_user_id: user.id,
      name: companyName,
      phone: seed.phone,
      logo_url: seed.logoUrl,
      iban: seed.iban,
      report_footer_text: seed.reportFooterText,
      current_plan_id: seed.currentPlanId ?? "free",
      has_completed_onboarding: false,
    })
    .select("id")
    .single();

  if (companyError) throw companyError;

  const { error: memberError } = await client.from("company_members").insert({
    company_id: company.id,
    user_id: user.id,
    role: "owner",
  });

  if (memberError) throw memberError;
  return company.id as string;
}
