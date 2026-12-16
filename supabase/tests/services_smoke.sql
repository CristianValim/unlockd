-- Checks for migration 0007 on a local Postgres: apply tests/local_shim.sql and migrations 0001-0007 first.
\set ON_ERROR_STOP 0
\set A '''a1000000-0000-0000-0000-000000000001'''
\set B '''b1000000-0000-0000-0000-000000000002'''
\set C '''c1000000-0000-0000-0000-000000000003'''
insert into auth.users values (:A,'a'),(:B,'b'),(:C,'c');
update profiles set role='creator' where id=:A;
insert into creators (id, handle, kyc_status) values (:A, 'alice', 'none');

\echo '--- creator creates a draft service; publish without KYC (expect RLS error)'
set role authenticated; select set_config('request.jwt.claim.sub', :A, false);
insert into services (id, creator_id, title, price_cents, delivery) values ('5e000000-0000-0000-0000-000000000001', :A, 'Custom set', 4500, 'Delivered in 5 days');
update services set status='published' where id='5e000000-0000-0000-0000-000000000001';
\echo '--- creator cannot set thumbnail fields (expect permission denied)'
update services set thumbnail_scan='clean' where id='5e000000-0000-0000-0000-000000000001';
reset role;
update creators set kyc_status='verified' where id=:A;
set role authenticated; select set_config('request.jwt.claim.sub', :A, false);
update services set status='published' where id='5e000000-0000-0000-0000-000000000001';
reset role;

\echo '--- visitor sees the published service (expect 1)'
set role anon; select set_config('request.jwt.claim.sub', '', false);
select count(*) from services;
reset role;

\echo '--- service purchase paid through the webhook function'
insert into consents (id,user_id,kind,document_version,text_hash) values ('c0000000-0000-0000-0000-0000000000c1',:B,'service_performance_waiver','v','h');
insert into purchases (id,buyer_id,service_id,amount_cents,currency,processor,access_consent_id,request_note)
  values ('d0000000-0000-0000-0000-0000000000d1',:B,'5e000000-0000-0000-0000-000000000001',4500,'EUR','mock','c0000000-0000-0000-0000-0000000000c1','Red dress please');
select status, access_expires_at from grant_purchase_access('d0000000-0000-0000-0000-0000000000d1','txn-s1');
\echo '--- a purchase cannot reference both a pack and a service (expect check violation)'
update purchases set pack_id = gen_random_uuid() where id='d0000000-0000-0000-0000-0000000000d1';

\echo '--- buyer sees the purchase, has_bought_from true; C sees nothing'
set role authenticated; select set_config('request.jwt.claim.sub', :B, false);
select request_note, delivered_at from purchases;
select has_bought_from(:A) as bought;
\echo '--- buyer cannot mark delivered (expect f)'
select mark_service_delivered('d0000000-0000-0000-0000-0000000000d1');
select set_config('request.jwt.claim.sub', :C, false);
select count(*) as c_purchases from purchases;
\echo '--- creator sees the order and marks it delivered (expect t, then a timestamp)'
select set_config('request.jwt.claim.sub', :A, false);
select request_note from purchases;
select mark_service_delivered('d0000000-0000-0000-0000-0000000000d1');
select delivered_at is not null as delivered from purchases;
\echo '--- unpublish: buyer still sees the service (expect 1), visitor does not (expect 0)'
update services set status='draft' where id='5e000000-0000-0000-0000-000000000001';
select set_config('request.jwt.claim.sub', :B, false);
select count(*) from services;
reset role; set role anon; select set_config('request.jwt.claim.sub', '', false);
select count(*) from services;
reset role;
\echo '--- creator cannot delete a draft that has purchases (expect FK error)'
set role authenticated; select set_config('request.jwt.claim.sub', :A, false);
delete from services where id='5e000000-0000-0000-0000-000000000001';
reset role;
