-- Services sold by creators (custom sets, calls, voice notes) and thumbnails for packs
-- and services. A service is bought through the same purchases table and payment
-- webhook as a pack; the creator then delivers it (usually through chat) and marks it
-- delivered.

-- Thumbnails ----------------------------------------------------------------------
-- Stored in the private bucket like pack files. The key and the scan status are set
-- server-side only; a thumbnail is shown once its scan status is 'clean'.
alter table packs
  add column thumbnail_key text,
  add column thumbnail_scan text not null default 'none'
    check (thumbnail_scan in ('none', 'pending', 'clean', 'flagged'));

-- Services ------------------------------------------------------------------------
create table services (
  id uuid primary key default gen_random_uuid(),
  creator_id uuid not null references creators(id) on delete cascade,
  title text not null check (length(title) between 1 and 120),
  description text check (length(description) <= 5000),
  price_cents integer not null check (price_cents >= 100),
  currency char(3) not null default 'EUR',
  -- Shown to buyers, e.g. "Delivered in 5 days" or "15-minute call".
  delivery text check (length(delivery) <= 80),
  status pack_status not null default 'draft',
  thumbnail_key text,
  thumbnail_scan text not null default 'none'
    check (thumbnail_scan in ('none', 'pending', 'clean', 'flagged')),
  created_at timestamptz not null default now()
);
create index services_creator_idx on services (creator_id, created_at desc);
alter table services enable row level security;

-- Purchases of services -----------------------------------------------------------
alter table purchases alter column pack_id drop not null;
alter table purchases
  add column service_id uuid references services(id),
  -- What the buyer asked for (outfit, script, preferred call time...).
  add column request_note text check (length(request_note) <= 2000),
  add column delivered_at timestamptz;
alter table purchases add constraint purchases_one_item check ((pack_id is null) <> (service_id is null));
create index purchases_service_idx on purchases (service_id, status);

-- Buyers keep seeing services they paid for even if later unpublished.
create function has_purchased_service(p_service uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from purchases where service_id = p_service and buyer_id = auth.uid() and status <> 'pending'
  );
$$;

create policy services_select on services for select
  using (status = 'published' or creator_id = auth.uid() or is_admin() or has_purchased_service(id));
create policy services_insert_own on services for insert
  with check (creator_id = auth.uid() and status = 'draft');
create policy services_update_own on services for update
  using (creator_id = auth.uid() and status <> 'suspended')
  with check (
    creator_id = auth.uid()
    and status <> 'suspended'
    and (status <> 'published' or exists (
      select 1 from creators c where c.id = auth.uid() and c.kyc_status = 'verified'))
  );
-- Only drafts; a service with purchases can't be deleted (purchases reference it).
create policy services_delete_own on services for delete using (creator_id = auth.uid() and status = 'draft');

-- Creators see sales of their packs and of their services.
drop policy purchases_select on purchases;
create policy purchases_select on purchases for select using (
  buyer_id = auth.uid()
  or exists (select 1 from packs where id = pack_id and creator_id = auth.uid())
  or exists (select 1 from services where id = service_id and creator_id = auth.uid())
  or is_admin()
);

-- Buying a service also counts as having bought from the creator (buyers-only posts).
create or replace function has_bought_from(p_creator uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from purchases u join packs k on k.id = u.pack_id
    where u.buyer_id = auth.uid() and k.creator_id = p_creator and purchase_is_active(u)
  ) or exists (
    select 1 from purchases u join services s on s.id = u.service_id
    where u.buyer_id = auth.uid() and s.creator_id = p_creator and u.status = 'paid'
  );
$$;

-- The creator marks a paid service as delivered. Purchases have no client update grant,
-- so this is the only way to change delivered_at.
create function mark_service_delivered(p_purchase uuid) returns boolean
language plpgsql security definer set search_path = public as $$
declare
  changed integer;
begin
  update purchases u set delivered_at = coalesce(u.delivered_at, now())
  from services s
  where u.id = p_purchase and s.id = u.service_id and s.creator_id = auth.uid() and u.status = 'paid';
  get diagnostics changed = row_count;
  return changed > 0;
end $$;

-- Consent for services: the buyer asks the creator to start before the withdrawal
-- period ends (draft wording in src/lib/compliance/consent.ts).
alter table consents drop constraint consents_kind_check;
alter table consents add constraint consents_kind_check
  check (kind in ('terms', 'age_declaration', 'immediate_access_waiver', 'service_performance_waiver'));

-- Grants (see 0005) ---------------------------------------------------------------
grant select on services to anon, authenticated;
grant insert, delete on services to authenticated;
grant update (title, description, price_cents, delivery, status) on services to authenticated;
grant all on services to service_role;
grant execute on function has_purchased_service(uuid) to anon, authenticated;
grant execute on function mark_service_delivered(uuid) to authenticated;
revoke execute on function mark_service_delivered(uuid) from anon;
