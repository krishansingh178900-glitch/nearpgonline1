-- Run this one line after creating your user in Supabase Authentication -> Users to make your email an admin:
-- insert into public.admin_users (user_id) select id from auth.users where email = 'your-email@example.com' on conflict do nothing;

create extension if not exists "pgcrypto";

-- 1. Admin users table
create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

-- Helper function to check if current user is an admin
create or replace function public.is_admin()
returns boolean
language sql
security definer
stable
as $$
  select exists (
    select 1 from public.admin_users where user_id = auth.uid()
  );
$$;

-- 2. Hostels table
create table if not exists public.hostels (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  type text not null check (type in ('Boys', 'Girls', 'Co-ed')),
  owner_name text not null,
  owner_mobile text not null,
  description text not null default '',
  address text not null,
  city text not null,
  area text not null default '',
  latitude double precision,
  longitude double precision,
  gate_opens text not null default '',
  gate_closes text not null default '',
  breakfast text not null default '',
  lunch text not null default '',
  dinner text not null default '',
  snacks text not null default '',
  facilities text[] not null default '{}',
  is_live boolean not null default false,
  status text not null default 'draft' check (status in ('draft', 'published')),
  created_at timestamptz not null default now()
);

-- 3. Hostel photos table
create table if not exists public.hostel_photos (
  id uuid primary key default gen_random_uuid(),
  hostel_id uuid not null references public.hostels(id) on delete cascade,
  url text not null,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

-- 4. Room types table
create table if not exists public.room_types (
  id uuid primary key default gen_random_uuid(),
  hostel_id uuid not null references public.hostels(id) on delete cascade,
  sharing_type text not null,
  total_rooms integer not null default 0 check (total_rooms >= 0),
  total_beds integer not null default 0 check (total_beds >= 0),
  available_beds integer not null default 0 check (available_beds >= 0 and available_beds <= total_beds),
  monthly_price integer not null default 0 check (monthly_price >= 0),
  deposit integer not null default 0 check (deposit >= 0),
  created_at timestamptz not null default now()
);

-- 5. Student requests table
create table if not exists public.student_requests (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  mobile text not null,
  hostel_id uuid references public.hostels(id) on delete set null,
  type text not null check (type in ('Apply', 'Visit', 'Counselling')),
  preferred_date date,
  preferred_time text,
  referral_code text,
  consent boolean not null default false,
  status text not null default 'Pending' check (status in ('Pending', 'Confirmed', 'Completed', 'Cancelled')),
  admission_completed boolean not null default false,
  created_at timestamptz not null default now()
);

-- Enable Row Level Security on every table
alter table public.admin_users enable row level security;
alter table public.hostels enable row level security;
alter table public.hostel_photos enable row level security;
alter table public.room_types enable row level security;
alter table public.student_requests enable row level security;

-- RLS Policies: admin_users
create policy "Users can check own admin status"
  on public.admin_users for select
  to authenticated
  using (user_id = auth.uid());

-- RLS Policies: hostels
create policy "Public can read live published hostels"
  on public.hostels for select
  to anon, authenticated
  using (is_live = true and status = 'published');

create policy "Admins have full access to hostels"
  on public.hostels for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- RLS Policies: hostel_photos
create policy "Public can read photos of live published hostels"
  on public.hostel_photos for select
  to anon, authenticated
  using (
    exists (
      select 1 from public.hostels h
      where h.id = hostel_id and h.is_live = true and h.status = 'published'
    )
  );

create policy "Admins have full access to hostel_photos"
  on public.hostel_photos for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- RLS Policies: room_types
create policy "Public can read room types of live published hostels"
  on public.room_types for select
  to anon, authenticated
  using (
    exists (
      select 1 from public.hostels h
      where h.id = hostel_id and h.is_live = true and h.status = 'published'
    )
  );

create policy "Admins have full access to room_types"
  on public.room_types for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- RLS Policies: student_requests
create policy "Public can insert student_requests"
  on public.student_requests for insert
  to anon, authenticated
  with check (true);

create policy "Admins can read student_requests"
  on public.student_requests for select
  to authenticated
  using (public.is_admin());

create policy "Admins can update student_requests"
  on public.student_requests for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy "Admins can delete student_requests"
  on public.student_requests for delete
  to authenticated
  using (public.is_admin());

-- Storage bucket for hostel photos (public read, admin upload/delete, JPG/PNG up to 5 MB)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'hostel-photos',
  'hostel-photos',
  true,
  5242880,
  array['image/jpeg', 'image/png']
)
on conflict (id) do nothing;

create policy "Public can view hostel photos"
  on storage.objects for select
  to public
  using (bucket_id = 'hostel-photos');

create policy "Admins can upload hostel photos"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'hostel-photos' and public.is_admin());

create policy "Admins can delete hostel photos"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'hostel-photos' and public.is_admin());
