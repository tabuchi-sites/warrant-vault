t-- =============================================================================
-- Warranty Vault (Cofre de Garantias) - Supabase Database Schema & RLS Policies
-- Run this script in the SQL Editor of your Supabase project.
-- =============================================================================

-- Required extensions
create extension if not exists "pgcrypto";

-- =============================================================================
-- 1. ENUM TYPES
-- =============================================================================
do $$ begin
  create type public.item_category as enum (
    'electronics',
    'appliances',
    'vehicles',
    'other'
  );
exception
  when duplicate_object then null;
end $$;

do $$ begin
  create type public.group_role as enum (
    'owner',
    'admin',
    'member'
  );
exception
  when duplicate_object then null;
end $$;

-- =============================================================================
-- 2. TABLES
-- =============================================================================

-- User profiles (mirrors auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text,
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Groups / Teams (e.g., Home, Office, Personal)
create table if not exists public.groups (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) >= 2),
  description text,
  invite_code text not null unique default upper(substring(encode(gen_random_bytes(4), 'hex') from 1 for 8)),
  created_by uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Group memberships
create table if not exists public.group_members (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.groups(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role public.group_role not null default 'member',
  joined_at timestamptz not null default now(),
  unique (group_id, user_id)
);

-- Registered durable goods / items
create table if not exists public.items (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.groups(id) on delete cascade,
  created_by uuid not null references auth.users(id) on delete set null,
  name text not null check (char_length(trim(name)) >= 2),
  brand_model text,
  category public.item_category not null default 'other',
  purchase_date date not null,
  warranty_months integer not null default 12 check (warranty_months >= 0 and warranty_months <= 600),
  warranty_expires_at date not null,
  price_paid numeric(12, 2) check (price_paid is null or price_paid >= 0),
  maintenance_interval_months integer check (maintenance_interval_months is null or (maintenance_interval_months > 0 and maintenance_interval_months <= 120)),
  next_maintenance_date date,
  receipt_path text,
  receipt_name text,
  receipt_mime_type text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Preventive/corrective maintenance history
create table if not exists public.maintenance_logs (
  id uuid primary key default gen_random_uuid(),
  item_id uuid not null references public.items(id) on delete cascade,
  performed_by uuid references auth.users(id) on delete set null,
  performed_at date not null default current_date,
  title text not null check (char_length(trim(title)) >= 2),
  notes text,
  cost numeric(12, 2) check (cost is null or cost >= 0),
  created_at timestamptz not null default now()
);

-- =============================================================================
-- 3. INDEXES
-- =============================================================================
create index if not exists idx_group_members_user_id on public.group_members(user_id);
create index if not exists idx_group_members_group_id on public.group_members(group_id);
create index if not exists idx_items_group_id on public.items(group_id);
create index if not exists idx_items_category on public.items(category);
create index if not exists idx_items_warranty_expires_at on public.items(warranty_expires_at);
create index if not exists idx_items_next_maintenance_date on public.items(next_maintenance_date);
create index if not exists idx_maintenance_logs_item_id on public.maintenance_logs(item_id);
create index if not exists idx_maintenance_logs_performed_at on public.maintenance_logs(performed_at desc);

-- =============================================================================
-- 4. HELPER FUNCTIONS & TRIGGERS
-- =============================================================================

-- Automatically keep updated_at fresh
create or replace function public.handle_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_profiles_updated_at on public.profiles;
create trigger set_profiles_updated_at
  before update on public.profiles
  for each row execute function public.handle_updated_at();

drop trigger if exists set_groups_updated_at on public.groups;
create trigger set_groups_updated_at
  before update on public.groups
  for each row execute function public.handle_updated_at();

drop trigger if exists set_items_updated_at on public.items;
create trigger set_items_updated_at
  before update on public.items
  for each row execute function public.handle_updated_at();

-- Automatically compute warranty_expires_at and initial next_maintenance_date
create or replace function public.compute_item_dates()
returns trigger
language plpgsql
as $$
begin
  new.warranty_expires_at := (new.purchase_date + make_interval(months => new.warranty_months))::date;

  if new.maintenance_interval_months is not null and new.next_maintenance_date is null then
    new.next_maintenance_date := (new.purchase_date + make_interval(months => new.maintenance_interval_months))::date;
  elsif new.maintenance_interval_months is null then
    new.next_maintenance_date := null;
  end if;

  return new;
end;
$$;

drop trigger if exists trg_compute_item_dates on public.items;
create trigger trg_compute_item_dates
  before insert or update of purchase_date, warranty_months, maintenance_interval_months on public.items
  for each row execute function public.compute_item_dates();

-- On new Auth signup, create profile and default personal group
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  default_group_id uuid;
begin
  insert into public.profiles (id, email, full_name, avatar_url)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name', split_part(coalesce(new.email, ''), '@', 1)),
    new.raw_user_meta_data ->> 'avatar_url'
  )
  on conflict (id) do nothing;

  insert into public.groups (name, description, created_by)
  values ('Meu Cofre Pessoal', 'Itens pessoais e garantias individuais', new.id)
  returning id into default_group_id;

  insert into public.group_members (group_id, user_id, role)
  values (default_group_id, new.id, 'owner')
  on conflict (group_id, user_id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Check if authenticated user is a member of the group (avoids RLS recursion)
create or replace function public.is_group_member(gid uuid)
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select exists (
    select 1
    from public.group_members gm
    where gm.group_id = gid
      and gm.user_id = auth.uid()
  );
$$;

-- Check if authenticated user is an owner/admin of the group
create or replace function public.is_group_admin(gid uuid)
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select exists (
    select 1
    from public.group_members gm
    where gm.group_id = gid
      and gm.user_id = auth.uid()
      and gm.role in ('owner', 'admin')
  );
$$;

-- Atomically create a group and assign creator as owner
create or replace function public.create_group_with_owner(
  p_name text,
  p_description text default null
)
returns public.groups
language plpgsql
security definer
set search_path = public
as $$
declare
  new_group public.groups;
begin
  if auth.uid() is null then
    raise exception 'Usuário não autenticado';
  end if;

  insert into public.groups (name, description, created_by)
  values (trim(p_name), nullif(trim(coalesce(p_description, '')), ''), auth.uid())
  returning * into new_group;

  insert into public.group_members (group_id, user_id, role)
  values (new_group.id, auth.uid(), 'owner');

  return new_group;
end;
$$;

-- Join a group using its invite code
create or replace function public.join_group_by_code(p_code text)
returns public.groups
language plpgsql
security definer
set search_path = public
as $$
declare
  target_group public.groups;
begin
  if auth.uid() is null then
    raise exception 'Usuário não autenticado';
  end if;

  select * into target_group
  from public.groups
  where upper(invite_code) = upper(trim(p_code))
  limit 1;

  if target_group.id is null then
    raise exception 'Código de convite inválido';
  end if;

  insert into public.group_members (group_id, user_id, role)
  values (target_group.id, auth.uid(), 'member')
  on conflict (group_id, user_id) do nothing;

  return target_group;
end;
$$;

-- =============================================================================
-- 5. ROW LEVEL SECURITY (RLS)
-- =============================================================================
alter table public.profiles enable row level security;
alter table public.groups enable row level security;
alter table public.group_members enable row level security;
alter table public.items enable row level security;
alter table public.maintenance_logs enable row level security;

-- PROFILES
drop policy if exists "profiles_select_self_or_teammates" on public.profiles;
create policy "profiles_select_self_or_teammates"
  on public.profiles for select
  to authenticated
  using (
    id = auth.uid()
    or exists (
      select 1
      from public.group_members gm1
      join public.group_members gm2 on gm1.group_id = gm2.group_id
      where gm1.user_id = auth.uid()
        and gm2.user_id = profiles.id
    )
  );

drop policy if exists "profiles_update_self" on public.profiles;
create policy "profiles_update_self"
  on public.profiles for update
  to authenticated
  using (id = auth.uid())
  with check (id = auth.uid());

-- GROUPS
drop policy if exists "groups_select_members" on public.groups;
create policy "groups_select_members"
  on public.groups for select
  to authenticated
  using (public.is_group_member(id));

drop policy if exists "groups_insert_authenticated" on public.groups;
create policy "groups_insert_authenticated"
  on public.groups for insert
  to authenticated
  with check (created_by = auth.uid());

drop policy if exists "groups_update_admins" on public.groups;
create policy "groups_update_admins"
  on public.groups for update
  to authenticated
  using (public.is_group_admin(id))
  with check (public.is_group_admin(id));

drop policy if exists "groups_delete_owner" on public.groups;
create policy "groups_delete_owner"
  on public.groups for delete
  to authenticated
  using (created_by = auth.uid());

-- GROUP_MEMBERS
drop policy if exists "group_members_select_members" on public.group_members;
create policy "group_members_select_members"
  on public.group_members for select
  to authenticated
  using (public.is_group_member(group_id));

drop policy if exists "group_members_delete_self_or_admin" on public.group_members;
create policy "group_members_delete_self_or_admin"
  on public.group_members for delete
  to authenticated
  using (user_id = auth.uid() or public.is_group_admin(group_id));

-- ITEMS
drop policy if exists "items_select_members" on public.items;
create policy "items_select_members"
  on public.items for select
  to authenticated
  using (public.is_group_member(group_id));

drop policy if exists "items_insert_members" on public.items;
create policy "items_insert_members"
  on public.items for insert
  to authenticated
  with check (
    public.is_group_member(group_id)
    and created_by = auth.uid()
  );

drop policy if exists "items_update_members" on public.items;
create policy "items_update_members"
  on public.items for update
  to authenticated
  using (public.is_group_member(group_id))
  with check (public.is_group_member(group_id));

drop policy if exists "items_delete_members" on public.items;
create policy "items_delete_members"
  on public.items for delete
  to authenticated
  using (public.is_group_member(group_id));

-- MAINTENANCE_LOGS
drop policy if exists "maintenance_logs_select_members" on public.maintenance_logs;
create policy "maintenance_logs_select_members"
  on public.maintenance_logs for select
  to authenticated
  using (
    exists (
      select 1 from public.items i
      where i.id = maintenance_logs.item_id
        and public.is_group_member(i.group_id)
    )
  );

drop policy if exists "maintenance_logs_insert_members" on public.maintenance_logs;
create policy "maintenance_logs_insert_members"
  on public.maintenance_logs for insert
  to authenticated
  with check (
    exists (
      select 1 from public.items i
      where i.id = maintenance_logs.item_id
        and public.is_group_member(i.group_id)
    )
  );

drop policy if exists "maintenance_logs_delete_members" on public.maintenance_logs;
create policy "maintenance_logs_delete_members"
  on public.maintenance_logs for delete
  to authenticated
  using (
    exists (
      select 1 from public.items i
      where i.id = maintenance_logs.item_id
        and public.is_group_member(i.group_id)
    )
  );

-- =============================================================================
-- 6. SUPABASE STORAGE (Private bucket "receipts" for invoices & receipts)
-- =============================================================================
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'receipts',
  'receipts',
  false,
  10485760, -- 10 MB
  array['image/jpeg', 'image/png', 'image/webp', 'application/pdf']
)
on conflict (id) do nothing;

-- Object path format: {group_id}/{filename}
-- The first path segment (storage.foldername(name))[1] is the group_id.

drop policy if exists "receipts_select_members" on storage.objects;
create policy "receipts_select_members"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'receipts'
    and public.is_group_member(((storage.foldername(name))[1])::uuid)
  );

drop policy if exists "receipts_insert_members" on storage.objects;
create policy "receipts_insert_members"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'receipts'
    and public.is_group_member(((storage.foldername(name))[1])::uuid)
  );

drop policy if exists "receipts_update_members" on storage.objects;
create policy "receipts_update_members"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'receipts'
    and public.is_group_member(((storage.foldername(name))[1])::uuid)
  );

drop policy if exists "receipts_delete_members" on storage.objects;
create policy "receipts_delete_members"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'receipts'
    and public.is_group_member(((storage.foldername(name))[1])::uuid)
  );
