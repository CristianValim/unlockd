-- Access duration chosen by the creator per pack.
-- packs.access_days: number of days of access after payment, or NULL for unlimited
-- (until the buyer's account is deleted). Each purchase snapshots the duration at checkout
-- and fixes access_expires_at when payment is confirmed, so later changes to the pack
-- never affect purchases already made.

alter table packs
  add column access_days integer check (access_days is null or access_days between 1 and 3650);

alter table purchases
  add column access_days integer check (access_days is null or access_days between 1 and 3650),
  add column access_expires_at timestamptz;

-- Purchases are kept as financial records when a buyer deletes their account; access ends
-- because the buyer no longer exists.
alter table purchases alter column buyer_id drop not null;
alter table purchases drop constraint purchases_buyer_id_fkey;
alter table purchases
  add constraint purchases_buyer_id_fkey foreign key (buyer_id) references profiles(id) on delete set null;

-- The immediate-access consent stays as evidence for the purchase it belongs to.
alter table consents alter column user_id drop not null;
alter table consents drop constraint consents_user_id_fkey;
alter table consents
  add constraint consents_user_id_fkey foreign key (user_id) references profiles(id) on delete set null;

-- A buyer may buy the same pack again once a timed access has expired, so the
-- one-paid-purchase rule moves to checkout (which refuses while access is active).
drop index if exists one_paid_purchase_per_pack;
create index purchases_buyer_pack_idx on purchases (buyer_id, pack_id, status);

-- Active = paid and not expired.
create or replace function purchase_is_active(p purchases) returns boolean
language sql stable as $$
  select p.status = 'paid' and (p.access_expires_at is null or p.access_expires_at > now());
$$;

create or replace function has_pack_access(p_pack uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from purchases u
    where u.pack_id = p_pack and u.buyer_id = auth.uid() and purchase_is_active(u)
  ) or exists (
    select 1 from packs where id = p_pack and creator_id = auth.uid()
  );
$$;

-- Buyer-only posts and chat require active access to at least one pack of the creator.
create or replace function has_bought_from(p_creator uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from purchases u join packs k on k.id = u.pack_id
    where u.buyer_id = auth.uid() and k.creator_id = p_creator and purchase_is_active(u)
  );
$$;

-- Called only by the payment webhook (service role). Idempotent: a retried delivery keeps
-- the first paid_at and the expiry computed from it.
create or replace function grant_purchase_access(p_purchase uuid, p_txn text) returns purchases
language plpgsql security definer set search_path = public as $$
declare
  result purchases;
begin
  update purchases set
    status = 'paid',
    processor_txn_id = coalesce(processor_txn_id, p_txn),
    paid_at = coalesce(paid_at, now()),
    access_expires_at = case
      when access_days is null then null
      else coalesce(paid_at, now()) + make_interval(days => access_days)
    end
  where id = p_purchase and status in ('pending', 'paid')
  returning * into result;
  return result;
end $$;
revoke execute on function grant_purchase_access(uuid, text) from public, anon, authenticated;
