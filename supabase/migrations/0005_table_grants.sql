-- Table privileges for the Data API roles. Newer Supabase projects no longer grant
-- these automatically on new tables in `public`, so RLS policies alone are not enough.
-- RLS still decides which rows each role sees; these grants only open the operations
-- the policies were written for. Column-level UPDATE grants stay as set in 0003.

-- Public (signed-out) reads
grant select on creators, packs, posts to anon;
grant insert on reports to anon;

-- Signed-in users
grant select on profiles, creators, consents, packs, pack_items, purchases,
  posts, conversations, messages, reports to authenticated;
grant insert, delete on packs, pack_items, posts to authenticated;
grant update on posts to authenticated;
grant insert on conversations, messages, reports to authenticated;

-- Helper functions used inside policies (grant_purchase_access stays service-role only)
grant execute on function is_admin(), has_pack_access(uuid), has_bought_from(uuid),
  has_purchased(uuid), purchase_is_active(purchases) to anon, authenticated;

-- Server-side client (secret key): full access, bypasses RLS
grant all on all tables in schema public to service_role;
grant all on all sequences in schema public to service_role;
grant execute on all functions in schema public to service_role;
