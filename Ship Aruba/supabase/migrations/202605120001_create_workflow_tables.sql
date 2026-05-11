create table if not exists public.clients (
  id text primary key,
  company_name text not null,
  contact_name text not null,
  email text not null unique,
  account_number text not null unique,
  suite_number text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.ship_requests (
  id text primary key,
  client_id text not null references public.clients(id) on delete restrict,
  processing_status text not null check (processing_status in ('submitted', 'processed', 'shipped')),
  submitted_at timestamptz not null default now(),
  processed_at timestamptz,
  shipped_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.packages (
  id text primary key,
  client_id text not null references public.clients(id) on delete restrict,
  tracking_number text not null unique,
  description text not null,
  contents text not null,
  width double precision not null,
  height double precision not null,
  length double precision not null,
  weight double precision not null,
  weight_unit text not null check (weight_unit in ('kg', 'lb')),
  current_location text not null,
  status text not null check (
    status in (
      'ready_to_send',
      'pending_invoice_review',
      'invoice_approved',
      'needs_review',
      'ship_requested',
      'shipped',
      'ready_for_pickup',
      'delivered'
    )
  ),
  ship_request_id text references public.ship_requests(id) on delete set null,
  received_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.invoices (
  id text primary key,
  package_id text not null unique references public.packages(id) on delete cascade,
  file_name text,
  file_path text,
  uploaded_at timestamptz,
  review_status text not null check (review_status in ('pending_review', 'approved', 'needs_review')),
  admin_notes text,
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.ship_request_packages (
  ship_request_id text not null references public.ship_requests(id) on delete cascade,
  package_id text not null references public.packages(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (ship_request_id, package_id)
);

create table if not exists public.package_status_history (
  id text primary key,
  package_id text not null references public.packages(id) on delete cascade,
  old_status text,
  new_status text not null,
  changed_by_role text not null check (changed_by_role in ('admin', 'client')),
  note text,
  created_at timestamptz not null default now()
);

alter table public.clients enable row level security;
alter table public.ship_requests enable row level security;
alter table public.packages enable row level security;
alter table public.invoices enable row level security;
alter table public.ship_request_packages enable row level security;
alter table public.package_status_history enable row level security;

drop policy if exists "Public access clients" on public.clients;
drop policy if exists "Public access ship_requests" on public.ship_requests;
drop policy if exists "Public access packages" on public.packages;
drop policy if exists "Public access invoices" on public.invoices;
drop policy if exists "Public access ship_request_packages" on public.ship_request_packages;
drop policy if exists "Public access package_status_history" on public.package_status_history;

create policy "Public access clients"
on public.clients
for all
to anon, authenticated
using (true)
with check (true);

create policy "Public access ship_requests"
on public.ship_requests
for all
to anon, authenticated
using (true)
with check (true);

create policy "Public access packages"
on public.packages
for all
to anon, authenticated
using (true)
with check (true);

create policy "Public access invoices"
on public.invoices
for all
to anon, authenticated
using (true)
with check (true);

create policy "Public access ship_request_packages"
on public.ship_request_packages
for all
to anon, authenticated
using (true)
with check (true);

create policy "Public access package_status_history"
on public.package_status_history
for all
to anon, authenticated
using (true)
with check (true);
