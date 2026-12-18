-- 0012: one username for everyone, and accounts become creators by publishing.
-- profiles.handle is now the only username. creators.handle stays as a read-only
-- mirror (existing queries and the unique index keep working) and is copied from
-- profiles, never edited directly. 0009's guard and 0006's creator->profile sync go.
-- The creators row is a seller workspace the app opens on first visit to the studio;
-- profiles.role flips to 'creator' when the account publishes its first pack or service.

drop trigger if exists profiles_handle_guard on profiles;
drop function if exists guard_creator_profile_handle();
drop trigger if exists creators_handle_sync on creators;
drop function if exists sync_creator_handle();

revoke update (handle) on creators from authenticated;

-- Make sure the mirror matches before the new triggers take over.
update creators c set handle = p.handle from profiles p where p.id = c.id and c.handle <> p.handle;

create function creators_handle_from_profile() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  select handle into new.handle from profiles where id = new.id;
  return new;
end $$;
create trigger creators_handle_from_profile before insert or update of handle on creators
  for each row execute function creators_handle_from_profile();

create function profiles_handle_to_creator() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  update creators set handle = new.handle where id = new.id;
  return new;
end $$;
create trigger profiles_handle_to_creator after update of handle on profiles
  for each row when (old.handle is distinct from new.handle)
  execute function profiles_handle_to_creator();

-- Publishing the first pack or service turns the account into a creator.
create function promote_on_publish() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  update profiles set role = 'creator' where id = new.creator_id and role = 'buyer';
  return new;
end $$;
create trigger packs_promote_on_publish after insert or update of status on packs
  for each row when (new.status = 'published') execute function promote_on_publish();
create trigger services_promote_on_publish after insert or update of status on services
  for each row when (new.status = 'published') execute function promote_on_publish();

-- Accounts that chose "become a creator" but never published go back to members.
-- Their studio workspace and drafts stay.
update profiles p set role = 'buyer'
where p.role = 'creator'
  and not exists (select 1 from packs where creator_id = p.id and status = 'published')
  and not exists (select 1 from services where creator_id = p.id and status = 'published');
-- And accounts that already sell are creators.
update profiles p set role = 'creator'
where p.role = 'buyer'
  and (exists (select 1 from packs where creator_id = p.id and status = 'published')
    or exists (select 1 from services where creator_id = p.id and status = 'published'));

-- Who is a creator is public (profile tabs, Explore, online list).
create or replace view public_profiles as
  select p.id, p.display_name, p.handle, (p.role <> 'buyer') as is_creator from profiles p;
grant select on public_profiles to anon, authenticated;
