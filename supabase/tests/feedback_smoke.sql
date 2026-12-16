-- Checks for migration 0008 on a local Postgres: run services_smoke.sql first (same database).
\set ON_ERROR_STOP 0
\set A '''a1000000-0000-0000-0000-000000000001'''
\set B '''b1000000-0000-0000-0000-000000000002'''
\set C '''c1000000-0000-0000-0000-000000000003'''

\echo '--- services_smoke created a sale notification for A and a delivered one for B (expect 2)'
select count(*) from notifications;

\echo '--- C (no purchase) cannot leave feedback (expect RLS error)'
set role authenticated; select set_config('request.jwt.claim.sub', :C, false);
insert into feedback (purchase_id, rating, body) values ('d0000000-0000-0000-0000-0000000000d1', 5, 'fake');
\echo '--- buyer leaves feedback; creator_id and about come from the trigger (expect alice id, Custom set)'
select set_config('request.jwt.claim.sub', :B, false);
insert into feedback (purchase_id, rating, body) values ('d0000000-0000-0000-0000-0000000000d1', 5, 'Lovely');
select creator_id = :A as right_creator, about from feedback;
\echo '--- second review of the same purchase (expect unique violation)'
insert into feedback (purchase_id, rating, body) values ('d0000000-0000-0000-0000-0000000000d1', 4, 'again');
\echo '--- buyer cannot move feedback to another creator (expect permission denied)'
update feedback set creator_id = :C;
reset role;

\echo '--- visitor reads feedback (expect 1)'
set role anon; select set_config('request.jwt.claim.sub', '', false);
select count(*) from feedback;
reset role;

\echo '--- follow, comment and chat create notifications for A'
set role authenticated; select set_config('request.jwt.claim.sub', :B, false);
insert into follows (follower_id, followee_id) values (:B, :A);
select set_config('request.jwt.claim.sub', :A, false);
insert into posts (id, author_id, creator_id, body) values ('90000000-0000-0000-0000-000000000001', :A, :A, 'hello');
select set_config('request.jwt.claim.sub', :C, false);
insert into comments (post_id, author_id, body) values ('90000000-0000-0000-0000-000000000001', :C, 'nice');
insert into conversations (user_a, user_b) values (:C, :A);
\echo '--- A commenting on own post does not notify'
select set_config('request.jwt.claim.sub', :A, false);
insert into comments (post_id, author_id, body) values ('90000000-0000-0000-0000-000000000001', :A, 'thanks');
\echo '--- A sees 5: sale, feedback, follow, comment, message'
select kind, text from notifications order by created_at;
\echo '--- B sees only their delivered notification (expect 1)'
select set_config('request.jwt.claim.sub', :B, false);
select count(*) from notifications;
\echo '--- A marks all read (expect 5), cannot change text (expect permission denied), cannot insert (expect permission denied)'
select set_config('request.jwt.claim.sub', :A, false);
update notifications set read_at = now() where read_at is null;
update notifications set text = 'x';
insert into notifications (user_id, kind, text) values (:A, 'follow', 'x');
\echo '--- direct notify() call is not allowed (expect permission denied)'
select notify(:A, 'follow', :B, null, 'spam');
reset role;

\echo '--- after C is blocked by A, C''s new follow does not notify A (expect 5 still)'
insert into blocks (blocker_id, blocked_id) values (:A, :C);
reset role;
insert into follows (follower_id, followee_id) values (:C, :A);
select count(*) from notifications where user_id = :A;
\echo '--- creator tags (expect ok, then check violation for 6 tags)'
set role authenticated; select set_config('request.jwt.claim.sub', :A, false);
update creators set tags = '{Photography,Film}' where id = :A;
update creators set tags = '{a,b,c,d,e,f}' where id = :A;
reset role;
