-- Usta Defteri Supabase schema draft
-- MVP auth/RLS setup. Verify policies on a fresh project before using real customer data.

create extension if not exists "pgcrypto";

create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create table if not exists public.companies (
  id uuid primary key default gen_random_uuid(),
  owner_user_id uuid references auth.users(id),
  name text not null,
  phone text,
  logo_url text,
  iban text,
  report_footer_text text,
  business_type text,
  primary_service_type text,
  primary_template_id text,
  preferred_start_mode text,
  current_plan_id text default 'free',
  has_completed_onboarding boolean default false,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists public.company_members (
  id uuid primary key default gen_random_uuid(),
  company_id uuid references public.companies(id) on delete cascade,
  user_id uuid references auth.users(id) on delete cascade,
  role text not null default 'owner',
  created_at timestamptz default now(),
  unique(company_id, user_id)
);

alter table public.companies
add column if not exists current_plan_id text default 'free';

create table if not exists public.customers (
  id uuid primary key default gen_random_uuid(),
  company_id uuid references public.companies(id) on delete cascade,
  name text not null,
  phone text not null,
  address text,
  note text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists public.service_jobs (
  id uuid primary key default gen_random_uuid(),
  company_id uuid references public.companies(id) on delete cascade,
  customer_id uuid references public.customers(id) on delete set null,
  title text not null,
  demo_tag text,
  service_type text,
  device_category text,
  brand text,
  model text,
  issue_description text,
  address text,
  access_note text,
  warranty_status text,
  urgency text,
  preferred_time text,
  status text,
  template_id text,
  template_name text,
  work_performed text,
  used_parts text,
  payment_status text,
  payment_amount numeric,
  customer_approval boolean default false,
  customer_note text,
  next_service_date date,
  next_service_note text,
  reminder_status text,
  last_reminder_sent_at timestamptz,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table public.service_jobs
add column if not exists demo_tag text;

create table if not exists public.job_checklist_items (
  id uuid primary key default gen_random_uuid(),
  job_id uuid references public.service_jobs(id) on delete cascade,
  type text not null, -- "tool" or "part"
  label text not null,
  checked boolean default false,
  created_at timestamptz default now()
);

create table if not exists public.job_photos (
  id uuid primary key default gen_random_uuid(),
  job_id uuid references public.service_jobs(id) on delete cascade,
  type text not null, -- "before" or "after"
  label text,
  storage_path text, -- Supabase Storage path in the private job-photos bucket.
  data_url text, -- Temporary for MVP demo; production should use storage_path with Supabase Storage.
  source text, -- "business" or "customer"
  created_at timestamptz default now()
);

create table if not exists public.form_share_tokens (
  id uuid primary key default gen_random_uuid(),
  company_id uuid references public.companies(id) on delete cascade,
  job_id uuid references public.service_jobs(id) on delete cascade,
  token text not null unique, -- Random hard-to-guess public form token.
  expires_at timestamptz,
  used_at timestamptz,
  status text not null default 'active',
  created_at timestamptz default now()
);

create table if not exists public.beta_leads (
  id uuid primary key default gen_random_uuid(),
  company_id uuid references public.companies(id) on delete cascade,
  business_name text not null,
  contact_name text,
  phone text,
  instagram_or_website text,
  city text,
  sector text,
  source text default 'other',
  status text default 'to_contact',
  current_tool text,
  weekly_job_count integer,
  biggest_pain text,
  interested_feature text,
  price_feedback text,
  willingness_to_pay text default 'unknown',
  follow_up_date date,
  notes text,
  demo_checklist jsonb default '[]'::jsonb,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create index if not exists idx_customers_company_id on public.customers(company_id);
create index if not exists idx_company_members_user_id on public.company_members(user_id);
create index if not exists idx_company_members_company_id on public.company_members(company_id);
create index if not exists idx_service_jobs_company_id on public.service_jobs(company_id);
create index if not exists idx_service_jobs_customer_id on public.service_jobs(customer_id);
create index if not exists idx_service_jobs_status on public.service_jobs(status);
create index if not exists idx_service_jobs_next_service_date on public.service_jobs(next_service_date);
create index if not exists idx_job_checklist_items_job_id on public.job_checklist_items(job_id);
create index if not exists idx_job_photos_job_id on public.job_photos(job_id);
create index if not exists idx_form_share_tokens_token on public.form_share_tokens(token);
create index if not exists idx_form_share_tokens_job_id on public.form_share_tokens(job_id);
create index if not exists idx_form_share_tokens_company_id on public.form_share_tokens(company_id);
create index if not exists idx_beta_leads_company_id on public.beta_leads(company_id);
create index if not exists idx_beta_leads_status on public.beta_leads(status);
create index if not exists idx_beta_leads_follow_up_date on public.beta_leads(follow_up_date);

drop trigger if exists set_companies_updated_at on public.companies;
create trigger set_companies_updated_at
before update on public.companies
for each row execute function public.set_updated_at();

drop trigger if exists set_customers_updated_at on public.customers;
create trigger set_customers_updated_at
before update on public.customers
for each row execute function public.set_updated_at();

drop trigger if exists set_service_jobs_updated_at on public.service_jobs;
create trigger set_service_jobs_updated_at
before update on public.service_jobs
for each row execute function public.set_updated_at();

drop trigger if exists set_beta_leads_updated_at on public.beta_leads;
create trigger set_beta_leads_updated_at
before update on public.beta_leads
for each row execute function public.set_updated_at();

alter table public.companies enable row level security;
alter table public.company_members enable row level security;
alter table public.customers enable row level security;
alter table public.service_jobs enable row level security;
alter table public.job_checklist_items enable row level security;
alter table public.job_photos enable row level security;
alter table public.form_share_tokens enable row level security;
alter table public.beta_leads enable row level security;

-- MVP RLS policies. Team member management and public form/report access will be refined later.
drop policy if exists "members can select companies" on public.companies;
create policy "members can select companies"
on public.companies for select
using (
  exists (
    select 1 from public.company_members cm
    where cm.company_id = companies.id and cm.user_id = auth.uid()
  )
);

drop policy if exists "authenticated users can create own company" on public.companies;
create policy "authenticated users can create own company"
on public.companies for insert
to authenticated
with check (owner_user_id = auth.uid());

drop policy if exists "owners can update company" on public.companies;
create policy "owners can update company"
on public.companies for update
using (owner_user_id = auth.uid())
with check (owner_user_id = auth.uid());

drop policy if exists "users can select own memberships" on public.company_members;
create policy "users can select own memberships"
on public.company_members for select
using (user_id = auth.uid());

drop policy if exists "users can insert own owner membership" on public.company_members;
create policy "users can insert own owner membership"
on public.company_members for insert
to authenticated
with check (
  user_id = auth.uid()
  and exists (
    select 1 from public.companies c
    where c.id = company_members.company_id and c.owner_user_id = auth.uid()
  )
);

drop policy if exists "owners can manage memberships" on public.company_members;
create policy "owners can manage memberships"
on public.company_members for all
using (
  exists (
    select 1 from public.companies c
    where c.id = company_members.company_id and c.owner_user_id = auth.uid()
  )
)
with check (
  exists (
    select 1 from public.companies c
    where c.id = company_members.company_id and c.owner_user_id = auth.uid()
  )
);

drop policy if exists "members can read customers" on public.customers;
create policy "members can read customers"
on public.customers for select
using (
  exists (
    select 1 from public.company_members cm
    where cm.company_id = customers.company_id and cm.user_id = auth.uid()
  )
);

drop policy if exists "members can write customers" on public.customers;
create policy "members can write customers"
on public.customers for all
using (
  exists (
    select 1 from public.company_members cm
    where cm.company_id = customers.company_id and cm.user_id = auth.uid()
  )
)
with check (
  exists (
    select 1 from public.company_members cm
    where cm.company_id = customers.company_id and cm.user_id = auth.uid()
  )
);

drop policy if exists "members can read jobs" on public.service_jobs;
create policy "members can read jobs"
on public.service_jobs for select
using (
  exists (
    select 1 from public.company_members cm
    where cm.company_id = service_jobs.company_id and cm.user_id = auth.uid()
  )
);

drop policy if exists "members can write jobs" on public.service_jobs;
create policy "members can write jobs"
on public.service_jobs for all
using (
  exists (
    select 1 from public.company_members cm
    where cm.company_id = service_jobs.company_id and cm.user_id = auth.uid()
  )
)
with check (
  exists (
    select 1 from public.company_members cm
    where cm.company_id = service_jobs.company_id and cm.user_id = auth.uid()
  )
);

drop policy if exists "members can read checklist items" on public.job_checklist_items;
create policy "members can read checklist items"
on public.job_checklist_items for select
using (
  exists (
    select 1
    from public.service_jobs sj
    join public.company_members cm on cm.company_id = sj.company_id
    where sj.id = job_checklist_items.job_id and cm.user_id = auth.uid()
  )
);

drop policy if exists "members can write checklist items" on public.job_checklist_items;
create policy "members can write checklist items"
on public.job_checklist_items for all
using (
  exists (
    select 1
    from public.service_jobs sj
    join public.company_members cm on cm.company_id = sj.company_id
    where sj.id = job_checklist_items.job_id and cm.user_id = auth.uid()
  )
)
with check (
  exists (
    select 1
    from public.service_jobs sj
    join public.company_members cm on cm.company_id = sj.company_id
    where sj.id = job_checklist_items.job_id and cm.user_id = auth.uid()
  )
);

drop policy if exists "members can read photos" on public.job_photos;
create policy "members can read photos"
on public.job_photos for select
using (
  exists (
    select 1
    from public.service_jobs sj
    join public.company_members cm on cm.company_id = sj.company_id
    where sj.id = job_photos.job_id and cm.user_id = auth.uid()
  )
);

drop policy if exists "members can manage form share tokens" on public.form_share_tokens;
create policy "members can manage form share tokens"
on public.form_share_tokens for all
using (
  exists (
    select 1 from public.company_members cm
    where cm.company_id = form_share_tokens.company_id and cm.user_id = auth.uid()
  )
)
with check (
  exists (
    select 1 from public.company_members cm
    where cm.company_id = form_share_tokens.company_id and cm.user_id = auth.uid()
  )
);

drop policy if exists "members can read beta leads" on public.beta_leads;
create policy "members can read beta leads"
on public.beta_leads for select
using (
  exists (
    select 1 from public.company_members cm
    where cm.company_id = beta_leads.company_id and cm.user_id = auth.uid()
  )
);

drop policy if exists "members can write beta leads" on public.beta_leads;
create policy "members can write beta leads"
on public.beta_leads for all
using (
  exists (
    select 1 from public.company_members cm
    where cm.company_id = beta_leads.company_id and cm.user_id = auth.uid()
  )
)
with check (
  exists (
    select 1 from public.company_members cm
    where cm.company_id = beta_leads.company_id and cm.user_id = auth.uid()
  )
);

drop function if exists public.get_public_form_by_token(text);
create or replace function public.get_public_form_by_token(p_token text)
returns table (
  token_id uuid,
  job_id uuid,
  company_name text,
  company_phone text,
  job_title text,
  service_type text,
  device_category text,
  brand text,
  model text,
  issue_description text,
  address text,
  access_note text,
  warranty_status text,
  urgency text,
  preferred_time text,
  customer_name text,
  customer_phone text,
  customer_note text,
  expires_at timestamptz
)
language sql
security definer
set search_path = public
as $$
  -- Public form access is intentionally limited to fields the customer can see/edit.
  -- Base tables stay protected by RLS; anonymous clients should call this RPC only.
  select
    fst.id as token_id,
    sj.id as job_id,
    c.name as company_name,
    c.phone as company_phone,
    sj.title as job_title,
    sj.service_type,
    sj.device_category,
    sj.brand,
    sj.model,
    sj.issue_description,
    coalesce(sj.address, cu.address) as address,
    sj.access_note,
    sj.warranty_status,
    sj.urgency,
    sj.preferred_time,
    cu.name as customer_name,
    cu.phone as customer_phone,
    sj.customer_note,
    fst.expires_at
  from public.form_share_tokens fst
  join public.service_jobs sj on sj.id = fst.job_id
  join public.customers cu on cu.id = sj.customer_id
  join public.companies c on c.id = fst.company_id
  where fst.token = p_token
    and fst.status = 'active'
    and (fst.expires_at is null or fst.expires_at > now())
  limit 1;
$$;

comment on function public.get_public_form_by_token(text) is
'Returns only minimal public customer form fields for a valid active token. Do not grant broad anon table access for public forms.';

drop function if exists public.submit_public_form_by_token(text, jsonb);
create or replace function public.submit_public_form_by_token(p_token text, p_payload jsonb)
returns table (
  success boolean,
  job_id uuid,
  status text,
  message text
)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_record record;
  v_customer_name text;
  v_customer_phone text;
  v_address text;
  v_access_note text;
  v_device_category text;
  v_brand text;
  v_model text;
  v_issue_description text;
  v_warranty_status text;
  v_urgency text;
  v_preferred_time text;
  v_customer_note text;
  v_next_status text;
begin
  -- This function is the only intended anonymous write path for public forms.
  -- It extracts whitelisted JSON keys explicitly and never updates payments,
  -- service proof, company data, checklist data, or photo records.
  select
    fst.id as token_id,
    fst.job_id,
    sj.customer_id,
    cu.name as existing_customer_name,
    cu.phone as existing_customer_phone,
    coalesce(sj.address, cu.address) as existing_address,
    sj.access_note,
    sj.device_category,
    sj.brand,
    sj.model,
    sj.issue_description,
    sj.warranty_status,
    sj.urgency,
    sj.preferred_time,
    sj.customer_note
  into v_record
  from public.form_share_tokens fst
  join public.service_jobs sj on sj.id = fst.job_id
  join public.customers cu on cu.id = sj.customer_id
  where fst.token = p_token
    and fst.status = 'active'
    and (fst.expires_at is null or fst.expires_at > now())
  limit 1;

  if not found then
    return query select false, null::uuid, null::text, 'Form bağlantısı geçersiz veya süresi dolmuş olabilir.';
    return;
  end if;

  v_customer_name := btrim(coalesce(p_payload ->> 'customerName', v_record.existing_customer_name, ''));
  v_customer_phone := btrim(coalesce(p_payload ->> 'customerPhone', v_record.existing_customer_phone, ''));
  v_address := btrim(coalesce(p_payload ->> 'address', v_record.existing_address, ''));
  v_access_note := btrim(coalesce(p_payload ->> 'accessNote', v_record.access_note, ''));
  v_device_category := btrim(coalesce(p_payload ->> 'deviceCategory', v_record.device_category, ''));
  v_brand := btrim(coalesce(p_payload ->> 'brand', v_record.brand, ''));
  v_model := btrim(coalesce(p_payload ->> 'model', v_record.model, ''));
  v_issue_description := btrim(coalesce(p_payload ->> 'issueDescription', v_record.issue_description, ''));
  v_preferred_time := btrim(coalesce(p_payload ->> 'preferredTime', v_record.preferred_time, ''));
  v_customer_note := btrim(coalesce(p_payload ->> 'customerNote', v_record.customer_note, ''));

  v_warranty_status := case
    when p_payload ->> 'warrantyStatus' in ('unknown', 'yes', 'no') then p_payload ->> 'warrantyStatus'
    when v_record.warranty_status in ('unknown', 'yes', 'no') then v_record.warranty_status
    else 'unknown'
  end;

  v_urgency := case
    when p_payload ->> 'urgency' in ('low', 'normal', 'high') then p_payload ->> 'urgency'
    when v_record.urgency in ('low', 'normal', 'high') then v_record.urgency
    else 'normal'
  end;

  v_next_status := case
    when v_customer_name <> ''
      and v_customer_phone <> ''
      and v_address <> ''
      and v_device_category <> ''
      and v_issue_description <> ''
      and v_preferred_time <> ''
    then 'ready_to_go'
    else 'info_missing'
  end;

  update public.customers
  set
    name = v_customer_name,
    phone = v_customer_phone,
    address = v_address
  where id = v_record.customer_id;

  update public.service_jobs
  set
    address = v_address,
    access_note = v_access_note,
    device_category = v_device_category,
    brand = v_brand,
    model = v_model,
    issue_description = v_issue_description,
    warranty_status = v_warranty_status,
    urgency = v_urgency,
    preferred_time = v_preferred_time,
    customer_note = v_customer_note,
    status = v_next_status
  where id = v_record.job_id;

  update public.form_share_tokens
  set used_at = now()
  where id = v_record.token_id;

  return query select true, v_record.job_id, v_next_status, 'Bilgileriniz alındı.';
end;
$$;

comment on function public.submit_public_form_by_token(text, jsonb) is
'Updates only pre-service customer/job fields through a valid token. Payment, proof, company, checklist, and photo fields are intentionally excluded.';

grant execute on function public.get_public_form_by_token(text) to anon, authenticated;
grant execute on function public.submit_public_form_by_token(text, jsonb) to anon, authenticated;

-- Public form token note:
-- Public customer forms should access jobs only through get_public_form_by_token
-- and submit_public_form_by_token. Direct anonymous lookup is intentionally not
-- broadly opened on companies, customers, service_jobs, checklist, or photo tables.
-- Future secure customer photo upload should use an Edge Function and short-lived
-- signed upload URL instead of opening anonymous Storage writes.

drop policy if exists "members can write photos" on public.job_photos;
create policy "members can write photos"
on public.job_photos for all
using (
  exists (
    select 1
    from public.service_jobs sj
    join public.company_members cm on cm.company_id = sj.company_id
    where sj.id = job_photos.job_id and cm.user_id = auth.uid()
  )
)
with check (
  exists (
    select 1
    from public.service_jobs sj
    join public.company_members cm on cm.company_id = sj.company_id
    where sj.id = job_photos.job_id and cm.user_id = auth.uid()
  )
);

-- TODO: Add invitation/member roles, public-safe customer form links, and Storage RLS for job-photos.
-- Storage RLS draft for job-photos:
-- Keep the bucket private. Photo paths should follow:
-- company-{companyId}/jobs/{jobId}/{photoType}/{photoId}-{filename}
-- TODO: Add storage.objects policies that:
-- 1. allow authenticated members to upload only under their company path,
-- 2. allow reads only when the referenced job belongs to the user's company,
-- 3. allow deletes only for members of the job's company.
-- Avoid public/open Storage policies for real customer data.
