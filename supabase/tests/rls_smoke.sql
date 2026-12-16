-- RLS and access-duration smoke test. Run against a fresh database after local_shim.sql and
-- all migrations; read the output for the expected results noted in each heading.
\set ON_ERROR_STOP 0
\set A '''aaaaaaaa-0000-0000-0000-000000000001'''
\set B '''bbbbbbbb-0000-0000-0000-000000000002'''
\set C '''cccccccc-0000-0000-0000-000000000003'''
insert into auth.users values (:A,'a'),(:B,'b'),(:C,'c');
update profiles set role='creator' where id=:A;
insert into creators (id, handle) values (:A, 'alice');
insert into consents (id,user_id,kind,document_version,text_hash) values ('11111111-0000-0000-0000-000000000000',:B,'immediate_access_waiver','v','h');
insert into packs (id,creator_id,title,price_cents,status,access_days) values
 ('00000000-0000-0000-0000-0000000000a1',:A,'unlimited',500,'draft',null),
 ('00000000-0000-0000-0000-0000000000a2',:A,'three days',500,'draft',3);
insert into pack_items (id,pack_id,kind,storage_key,csam_scan_status) values
 ('00000000-0000-0000-0000-0000000000f1','00000000-0000-0000-0000-0000000000a1','image','k1','clean'),
 ('00000000-0000-0000-0000-0000000000f2','00000000-0000-0000-0000-0000000000a2','image','k2','clean');

\echo '--- creator publish without KYC (expect 0 rows / error)'
set role authenticated; select set_config('request.jwt.claim.sub', :A, false);
update packs set status='published' where id='00000000-0000-0000-0000-0000000000a1';
reset role;
update creators set kyc_status='verified' where id=:A;
set role authenticated;
update packs set status='published' where creator_id=:A;
select title, status from packs order by title;
\echo '--- creator cannot set kyc_status (expect permission denied)'
update creators set kyc_status='verified' where id=:A;
\echo '--- creator can edit bio'
update creators set bio='hi' where id=:A;
reset role;

-- checkout snapshot + payment grant
insert into purchases (id,buyer_id,pack_id,amount_cents,currency,processor,access_consent_id,access_days)
 select '00000000-0000-0000-0000-0000000000b2',:B,id,500,'EUR','mock','11111111-0000-0000-0000-000000000000',access_days from packs where id='00000000-0000-0000-0000-0000000000a2';
\echo '--- authenticated cannot call grant (expect permission denied)'
set role authenticated; select set_config('request.jwt.claim.sub', :B, false);
select grant_purchase_access('00000000-0000-0000-0000-0000000000b2','x');
reset role;
select (grant_purchase_access('00000000-0000-0000-0000-0000000000b2','txn1')).access_expires_at - now() as expires_in;
select (grant_purchase_access('00000000-0000-0000-0000-0000000000b2','txn2')).processor_txn_id as idempotent_txn;
\echo '--- creator changes duration to 30; purchase keeps 3 days'
set role authenticated; select set_config('request.jwt.claim.sub', :A, false);
update packs set access_days=30 where id='00000000-0000-0000-0000-0000000000a2';
reset role;
select access_days, date_trunc('day', access_expires_at - paid_at) from purchases;

\echo '--- buyer B: item access (expect f2 only), profiles readable, role change denied'
set role authenticated; select set_config('request.jwt.claim.sub', :B, false);
select id from pack_items;
select id, role from profiles;
update profiles set role='admin' where id=:B;
update profiles set display_name='Bee' where id=:B;
select has_bought_from(:A) as bought;
insert into conversations (id, user_a, user_b) values ('00000000-0000-0000-0000-0000000000c1', :B, :A);
insert into messages (conversation_id, sender_id, body) values ('00000000-0000-0000-0000-0000000000c1', :B, 'hello');
reset role;
\echo '--- expire access'
update purchases set access_expires_at = now() - interval '1 minute';
set role authenticated; select set_config('request.jwt.claim.sub', :B, false);
select count(*) as items_after_expiry from pack_items;
select has_pack_access('00000000-0000-0000-0000-0000000000a2') as access;
\echo '--- buyer message after expiry (allowed since 0006: chat is open to all accounts)'
insert into messages (conversation_id, sender_id, body) values ('00000000-0000-0000-0000-0000000000c1', :B, 'again');
\echo '--- buyer still sees pack in library after unpublish'
reset role; update packs set status='draft' where id='00000000-0000-0000-0000-0000000000a2';
set role authenticated; select set_config('request.jwt.claim.sub', :B, false);
select title from packs;
select display_name from public_profiles;
set role authenticated; select set_config('request.jwt.claim.sub', :A, false);
\echo '--- creator reply ok after buyer expiry'
insert into messages (conversation_id, sender_id, body) values ('00000000-0000-0000-0000-0000000000c1', :A, 'reply');
select count(*) from messages;
\echo '--- C sees no conversations/messages'
select set_config('request.jwt.claim.sub', :C, false);
select count(*) from messages; select count(*) from purchases;
reset role;
\echo '--- delete buyer account'
delete from auth.users where id=:B;
select buyer_id, status from purchases;
