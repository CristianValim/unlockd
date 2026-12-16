-- Unlockd initial schema. Project must be created in an EU region.
create extension if not exists pgcrypto;

create type user_role as enum ('buyer', 'creator', 'admin');
create type verification_status as enum ('none', 'pending', 'verified', 'rejected');
create type pack_status as enum ('draft', 'published', 'suspended');
create type purchase_status as enum ('pending', 'paid', 'refunded', 'chargeback');
create type post_visibility as enum ('public', 'buyers');
create type item_kind as enum ('image', 'video', 'audio', 'file');
create type report_status as enum ('open', 'in_review', 'actioned', 'dismissed');

-- Profiles -----------------------------------------------------------------
create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role user_role not null default 'buyer',
  display_name text,
  age_verification verification_status not null default 'none',
  age_verified_at timestamptz,
  created_at timestamptz not null default now()
);

create table creators (
  id uuid primary key references profiles(id) on delete cascade,
  handle text not null unique check (handle ~ '^[a-z0-9_]{3,30}$'),
  bio text,
  kyc_status verification_status not null default 'none',
  kyc_verified_at timestamptz,
  kyc_reference text,
  created_at timestamptz not null default now()
);

-- Consent log (append-only) ---------------------------------------------
create table consents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id) on delete cascade,
  kind text not null check (kind in ('terms', 'age_declaration', 'immediate_access_waiver')),
  document_version text not null,
  text_hash text not null,
  ip inet,
  user_agent text,
  created_at timestamptz not null default now()
);

-- Packs ------------------------------------------------------------------
create table packs (
  id uuid primary key default gen_random_uuid(),
  creator_id uuid not null references creators(id) on delete cascade,
  title text not null,
  description text,
  price_cents integer not null check (price_cents >= 100),
  currency char(3) not null default 'EUR',
  status pack_status not null default 'draft',
  created_at timestamptz not null default now()
);

create table pack_items (
  id uuid primary key default gen_random_uuid(),
  pack_id uuid not null references packs(id) on delete cascade,
  kind item_kind not null,
  storage_key text not null,
  mime_type text,
  size_bytes bigint,
  position integer not null default 0,
  is_preview boolean not null default false,
  csam_scan_status text not null default 'pending' check (csam_scan_status in ('pending', 'clean', 'flagged')),
  created_at timestamptz not null default now()
);

-- Purchases (lifetime access = a row with status 'paid') --------------------
create table purchases (
  id uuid primary key default gen_random_uuid(),
  buyer_id uuid not null references profiles(id),
  pack_id uuid not null references packs(id),
  amount_cents integer not null,
  currency char(3) not null,
  status purchase_status not null default 'pending',
  processor text not null,
  processor_txn_id text unique,
  access_consent_id uuid not null references consents(id),
  created_at timestamptz not null default now(),
  paid_at timestamptz
);
create unique index one_paid_purchase_per_pack on purchases (buyer_id, pack_id) where status = 'paid';

-- Posts and chat -----------------------------------------------------------
create table posts (
  id uuid primary key default gen_random_uuid(),
  creator_id uuid not null references creators(id) on delete cascade,
  pack_id uuid references packs(id) on delete set null,
  body text not null,
  visibility post_visibility not null default 'public',
  created_at timestamptz not null default now()
);

create table conversations (
  id uuid primary key default gen_random_uuid(),
  creator_id uuid not null references creators(id) on delete cascade,
  buyer_id uuid not null references profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (creator_id, buyer_id)
);

create table messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references conversations(id) on delete cascade,
  sender_id uuid not null references profiles(id),
  body text not null check (length(body) between 1 and 4000),
  created_at timestamptz not null default now()
);
create index messages_conversation_idx on messages (conversation_id, created_at);

-- DSA notice-and-action reports -------------------------------------------
create table reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid references profiles(id) on delete set null,
  reporter_email text,
  pack_id uuid references packs(id) on delete set null,
  post_id uuid references posts(id) on delete set null,
  reason text not null,
  explanation text not null,
  status report_status not null default 'open',
  created_at timestamptz not null default now(),
  resolved_at timestamptz
);

-- Helpers ------------------------------------------------------------------
create function is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from profiles where id = auth.uid() and role = 'admin');
$$;

create function has_pack_access(p_pack uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from purchases
    where pack_id = p_pack and buyer_id = auth.uid() and status = 'paid'
  ) or exists (
    select 1 from packs where id = p_pack and creator_id = auth.uid()
  );
$$;

create function has_bought_from(p_creator uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from purchases u join packs k on k.id = u.pack_id
    where u.buyer_id = auth.uid() and u.status = 'paid' and k.creator_id = p_creator
  );
$$;

-- Public listing of items without storage keys (previews/metadata only).
create view pack_items_public as
  select i.id, i.pack_id, i.kind, i.mime_type, i.position, i.is_preview
  from pack_items i join packs p on p.id = i.pack_id
  where p.status = 'published' and i.csam_scan_status = 'clean';
grant select on pack_items_public to anon, authenticated;

-- RLS ----------------------------------------------------------------------
alter table profiles enable row level security;
alter table creators enable row level security;
alter table consents enable row level security;
alter table packs enable row level security;
alter table pack_items enable row level security;
alter table purchases enable row level security;
alter table posts enable row level security;
alter table conversations enable row level security;
alter table messages enable row level security;
alter table reports enable row level security;

-- profiles: own row only; role and verification fields are set by the server.
create policy profiles_select_own on profiles for select using (id = auth.uid() or is_admin());
create policy profiles_update_own on profiles for update using (id = auth.uid())
  with check (
    id = auth.uid()
    and role = (select role from profiles where id = auth.uid())
    and age_verification = (select age_verification from profiles where id = auth.uid())
  );

-- creators: public handle/bio; verification fields are written by the server.
create policy creators_select on creators for select using (true);
create policy creators_update_own on creators for update using (id = auth.uid())
  with check (
    id = auth.uid()
    and kyc_status = (select kyc_status from creators where id = auth.uid())
  );

-- consents: append-only, read own. Inserts happen server-side (service role).
create policy consents_select_own on consents for select using (user_id = auth.uid() or is_admin());

-- packs: published are public; creators manage their own, and only verified creators can publish.
create policy packs_select on packs for select
  using (status = 'published' or creator_id = auth.uid() or is_admin());
create policy packs_insert_own on packs for insert
  with check (creator_id = auth.uid() and status = 'draft');
create policy packs_update_own on packs for update using (creator_id = auth.uid())
  with check (
    creator_id = auth.uid()
    and (status <> 'published' or exists (
      select 1 from creators c where c.id = auth.uid() and c.kyc_status = 'verified'))
    and status <> 'suspended'
  );
create policy packs_delete_own on packs for delete using (creator_id = auth.uid() and status = 'draft');

-- pack_items: base table (with storage_key) readable only by owner and buyers.
create policy pack_items_select on pack_items for select using (has_pack_access(pack_id) or is_admin());
create policy pack_items_insert_own on pack_items for insert
  with check (exists (select 1 from packs where id = pack_id and creator_id = auth.uid()));
create policy pack_items_update_own on pack_items for update
  using (exists (select 1 from packs where id = pack_id and creator_id = auth.uid()))
  with check (csam_scan_status = (select csam_scan_status from pack_items x where x.id = pack_items.id));
create policy pack_items_delete_own on pack_items for delete
  using (exists (select 1 from packs where id = pack_id and creator_id = auth.uid()));

-- purchases: buyers see their own, creators see sales of their packs. No client writes.
create policy purchases_select on purchases for select using (
  buyer_id = auth.uid()
  or exists (select 1 from packs where id = pack_id and creator_id = auth.uid())
  or is_admin()
);

-- posts
create policy posts_select on posts for select using (
  creator_id = auth.uid()
  or visibility = 'public'
  or (visibility = 'buyers' and has_bought_from(creator_id))
  or is_admin()
);
create policy posts_insert_own on posts for insert with check (creator_id = auth.uid());
create policy posts_update_own on posts for update using (creator_id = auth.uid()) with check (creator_id = auth.uid());
create policy posts_delete_own on posts for delete using (creator_id = auth.uid());

-- conversations: only participants; a buyer can start one only after buying from that creator.
create policy conversations_select on conversations for select
  using (buyer_id = auth.uid() or creator_id = auth.uid() or is_admin());
create policy conversations_insert on conversations for insert
  with check (buyer_id = auth.uid() and has_bought_from(creator_id));

-- messages
create policy messages_select on messages for select using (
  exists (select 1 from conversations c where c.id = conversation_id
          and (c.buyer_id = auth.uid() or c.creator_id = auth.uid()))
  or is_admin()
);
create policy messages_insert on messages for insert with check (
  sender_id = auth.uid()
  and exists (select 1 from conversations c where c.id = conversation_id
              and (c.buyer_id = auth.uid() or c.creator_id = auth.uid()))
);

-- reports: anyone may file (also anonymously via server); only admins read.
create policy reports_select on reports for select using (reporter_id = auth.uid() or is_admin());
create policy reports_insert on reports for insert with check (reporter_id is null or reporter_id = auth.uid());

-- New auth user -> profile
create function handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into profiles (id) values (new.id);
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function handle_new_user();

-- Realtime for chat
alter publication supabase_realtime add table messages;
