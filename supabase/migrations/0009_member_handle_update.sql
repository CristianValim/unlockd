-- 0009: members can change their own username (profiles.handle).
-- 0003 only allowed display_name, so saving a username failed with "permission denied".
-- Creators change theirs on the creators row; a trigger copies it here, so a direct
-- change to a creator's profiles.handle is refused to keep the two in sync.
grant update (handle) on profiles to authenticated;

create function guard_creator_profile_handle() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  creator_handle text;
begin
  select handle into creator_handle from creators where id = new.id;
  if creator_handle is not null and new.handle <> creator_handle then
    raise exception 'creators change their handle in the studio' using errcode = '42501';
  end if;
  return new;
end $$;
create trigger profiles_handle_guard before update of handle on profiles
  for each row when (old.handle is distinct from new.handle)
  execute function guard_creator_profile_handle();
