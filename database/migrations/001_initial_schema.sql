-- AI CFO initial Supabase schema. Apply in the Supabase SQL editor or CLI.
create extension if not exists pgcrypto;

create table if not exists public.businesses (
 id uuid primary key default gen_random_uuid(),
 name text not null check (char_length(name) between 1 and 160),
 currency char(3) not null default 'INR' check (currency ~ '^[A-Z]{3}$'),
 gstin text,
 created_by uuid not null references auth.users(id) on delete cascade,
 created_at timestamptz not null default now()
);
create table if not exists public.business_memberships (
 business_id uuid not null references public.businesses(id) on delete cascade,
 user_id uuid not null references auth.users(id) on delete cascade,
 role text not null default 'owner' check (role in ('owner','admin','member','viewer')),
 created_at timestamptz not null default now(), primary key (business_id,user_id)
);
create table if not exists public.customers (
 id uuid primary key default gen_random_uuid(), business_id uuid not null references public.businesses(id) on delete cascade,
 name text not null check (char_length(name) between 1 and 160), email text, phone text, gstin text, created_at timestamptz not null default now()
);
create table if not exists public.transactions (
 id uuid primary key default gen_random_uuid(), business_id uuid not null references public.businesses(id) on delete cascade,
 kind text not null check (kind in ('revenue','expense')), amount numeric(14,2) not null check (amount > 0),
 category text not null check (char_length(category) between 1 and 80), description text not null default '',
 transaction_date date not null, customer_name text,
 payment_status text not null default 'paid' check (payment_status in ('paid','pending','overdue')),
 created_by uuid not null default auth.uid() references auth.users(id), created_at timestamptz not null default now()
);
create table if not exists public.invoices (
 id uuid primary key default gen_random_uuid(), business_id uuid not null references public.businesses(id) on delete cascade,
 customer_id uuid references public.customers(id) on delete set null, invoice_number text not null,
 issue_date date not null, due_date date not null, subtotal numeric(14,2) not null default 0 check (subtotal >= 0),
 tax_amount numeric(14,2) not null default 0 check (tax_amount >= 0), total numeric(14,2) not null default 0 check (total >= 0),
 status text not null default 'draft' check (status in ('draft','sent','paid','overdue','cancelled')),
 created_at timestamptz not null default now(), unique (business_id, invoice_number)
);
create table if not exists public.invoice_items (
 id uuid primary key default gen_random_uuid(), invoice_id uuid not null references public.invoices(id) on delete cascade,
 description text not null, quantity numeric(12,3) not null check (quantity > 0), unit_price numeric(14,2) not null check (unit_price >= 0),
 gst_rate numeric(5,2) not null default 0 check (gst_rate between 0 and 100)
);
create table if not exists public.payments (
 id uuid primary key default gen_random_uuid(), business_id uuid not null references public.businesses(id) on delete cascade,
 invoice_id uuid references public.invoices(id) on delete set null, amount numeric(14,2) not null check (amount > 0), paid_at date not null default current_date, method text, created_at timestamptz not null default now()
);

create index if not exists transactions_business_date_idx on public.transactions(business_id,transaction_date desc);
create index if not exists transactions_business_kind_idx on public.transactions(business_id,kind,transaction_date desc);
create index if not exists memberships_user_idx on public.business_memberships(user_id,business_id);
create index if not exists invoices_business_status_idx on public.invoices(business_id,status,due_date);
create index if not exists customers_business_name_idx on public.customers(business_id,name);

create or replace function public.is_business_member(target_business uuid) returns boolean language sql stable security definer set search_path = '' as $$
 select exists(select 1 from public.business_memberships m where m.business_id=target_business and m.user_id=(select auth.uid()))
$$;
revoke all on function public.is_business_member(uuid) from public;
grant execute on function public.is_business_member(uuid) to authenticated;

create or replace function public.create_business_with_owner(business_name text, business_currency char(3) default 'INR') returns public.businesses language plpgsql security invoker set search_path = '' as $$
declare created public.businesses;
begin
 insert into public.businesses(name,currency,created_by) values (business_name,business_currency,auth.uid()) returning * into created;
 insert into public.business_memberships(business_id,user_id,role) values (created.id,auth.uid(),'owner');
 return created;
end;
$$;
grant execute on function public.create_business_with_owner(text,char) to authenticated;

alter table public.businesses enable row level security;
alter table public.business_memberships enable row level security;
alter table public.customers enable row level security;
alter table public.transactions enable row level security;
alter table public.invoices enable row level security;
alter table public.invoice_items enable row level security;
alter table public.payments enable row level security;

create policy "Members read businesses" on public.businesses for select to authenticated using (public.is_business_member(id));
create policy "Creator creates business" on public.businesses for insert to authenticated with check (created_by=(select auth.uid()));
create policy "Owners admins update business" on public.businesses for update to authenticated using (exists(select 1 from public.business_memberships m where m.business_id=id and m.user_id=(select auth.uid()) and m.role in ('owner','admin')));
create policy "Members read memberships" on public.business_memberships for select to authenticated using (public.is_business_member(business_id));
create policy "Creator adds owner membership" on public.business_memberships for insert to authenticated with check (user_id=(select auth.uid()) and role='owner' and exists(select 1 from public.businesses b where b.id=business_id and b.created_by=(select auth.uid())));
create policy "Members access customers" on public.customers for all to authenticated using (public.is_business_member(business_id)) with check (public.is_business_member(business_id));
create policy "Members access transactions" on public.transactions for all to authenticated using (public.is_business_member(business_id)) with check (public.is_business_member(business_id) and created_by=(select auth.uid()));
create policy "Members access invoices" on public.invoices for all to authenticated using (public.is_business_member(business_id)) with check (public.is_business_member(business_id));
create policy "Members access invoice items" on public.invoice_items for all to authenticated using (exists(select 1 from public.invoices i where i.id=invoice_id and public.is_business_member(i.business_id))) with check (exists(select 1 from public.invoices i where i.id=invoice_id and public.is_business_member(i.business_id)));
create policy "Members access payments" on public.payments for all to authenticated using (public.is_business_member(business_id)) with check (public.is_business_member(business_id));

grant select,insert,update,delete on public.businesses,public.business_memberships,public.customers,public.transactions,public.invoices,public.invoice_items,public.payments to authenticated;
