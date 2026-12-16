-- Policies that compared a row with a subquery on the same table recurse under RLS.
-- Server-controlled columns are protected with column-level privileges instead.

drop policy profiles_update_own on profiles;
create policy profiles_update_own on profiles for update
  using (id = auth.uid()) with check (id = auth.uid());
revoke update on profiles from anon, authenticated;
grant update (display_name) on profiles to authenticated;

drop policy creators_update_own on creators;
create policy creators_update_own on creators for update
  using (id = auth.uid()) with check (id = auth.uid());
revoke update on creators from anon, authenticated;
grant update (handle, bio) on creators to authenticated;

drop policy pack_items_update_own on pack_items;
create policy pack_items_update_own on pack_items for update
  using (exists (select 1 from packs where id = pack_id and creator_id = auth.uid()))
  with check (exists (select 1 from packs where id = pack_id and creator_id = auth.uid()));
revoke update on pack_items from anon, authenticated;
grant update (position, is_preview) on pack_items to authenticated;

-- Creators cannot edit or un-suspend a suspended pack.
drop policy packs_update_own on packs;
create policy packs_update_own on packs for update
  using (creator_id = auth.uid() and status <> 'suspended')
  with check (
    creator_id = auth.uid()
    and status <> 'suspended'
    and (status <> 'published' or exists (
      select 1 from creators c where c.id = auth.uid() and c.kyc_status = 'verified'))
  );
revoke update on packs from anon, authenticated;
grant update (title, description, price_cents, access_days, status) on packs to authenticated;

-- Item rows are created server-side together with their upload URL.
drop policy pack_items_insert_own on pack_items;

-- Buyers keep seeing packs they paid for (e.g. in their library) even if later unpublished.
-- security definer avoids recursion with the purchases policy, which reads packs.
create function has_purchased(p_pack uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from purchases where pack_id = p_pack and buyer_id = auth.uid() and status <> 'pending'
  );
$$;
create policy packs_select_buyers on packs for select using (has_purchased(id));
