-- Checks for migration 0012: apply tests/local_shim.sql and migrations 0001-0012 first.
\set ON_ERROR_STOP 0
insert into auth.users values ('d0000000-0000-0000-0000-00000000000d','d@x'),('e0000000-0000-0000-0000-00000000000e','e@x');
-- The studio opens a workspace with whatever handle; the profile's wins.
insert into creators (id, handle) values ('d0000000-0000-0000-0000-00000000000d', 'ignored_handle');
select 'workspace takes profile handle (expect t)', c.handle = p.handle from creators c join profiles p using (id) where id = 'd0000000-0000-0000-0000-00000000000d';
select 'still a member after opening the studio (expect f)', is_creator from public_profiles where id = 'd0000000-0000-0000-0000-00000000000d';
set role authenticated;
select set_config('request.jwt.claim.sub','d0000000-0000-0000-0000-00000000000d',false);
update profiles set handle = 'dee_new' where id = auth.uid();
\echo '--- direct change of creators.handle (expect permission denied)'
update creators set handle = 'sneaky' where id = auth.uid();
reset role;
select 'creator mirror follows username (expect dee_new)', handle from creators where id = 'd0000000-0000-0000-0000-00000000000d';
update creators set kyc_status = 'verified' where id = 'd0000000-0000-0000-0000-00000000000d';
insert into packs (creator_id, title, price_cents, status) values ('d0000000-0000-0000-0000-00000000000d', 'draft', 500, 'draft');
select 'draft does not promote (expect f)', is_creator from public_profiles where id = 'd0000000-0000-0000-0000-00000000000d';
update packs set status = 'published' where creator_id = 'd0000000-0000-0000-0000-00000000000d';
select 'publishing promotes (expect t)', is_creator from public_profiles where id = 'd0000000-0000-0000-0000-00000000000d';
select 'other account stays member (expect f)', is_creator from public_profiles where id = 'e0000000-0000-0000-0000-00000000000e';
\echo '--- taking a username in use (expect unique violation)'
update profiles set handle = 'dee_new' where id = 'e0000000-0000-0000-0000-00000000000e';
