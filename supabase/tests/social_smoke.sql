-- Checks for migration 0006 on a local Postgres: apply tests/local_shim.sql and migrations 0001-0006 first.
\set ON_ERROR_STOP 0
insert into auth.users values ('a0000000-0000-0000-0000-00000000000a','a@x'),('b0000000-0000-0000-0000-00000000000b','b@x'),('c0000000-0000-0000-0000-00000000000c','c@x');
set role authenticated;
select set_config('request.jwt.claim.sub','a0000000-0000-0000-0000-00000000000a',false);
insert into posts (author_id, body, adult) values ('a0000000-0000-0000-0000-00000000000a','hello from member A', false);
insert into conversations (user_a, user_b) values ('a0000000-0000-0000-0000-00000000000a','b0000000-0000-0000-0000-00000000000b');
insert into messages (conversation_id, sender_id, body) select id, auth.uid(), 'hi B' from conversations;
-- B comments, then blocks A
select set_config('request.jwt.claim.sub','b0000000-0000-0000-0000-00000000000b',false);
insert into comments (post_id, author_id, body) select id, auth.uid(), 'nice' from posts;
insert into blocks values ('b0000000-0000-0000-0000-00000000000b','a0000000-0000-0000-0000-00000000000a');
select 'B sees A posts after block (expect 0)', count(*) from posts;
insert into messages (conversation_id, sender_id, body) select id, auth.uid(), 'should fail' from conversations;
-- A tries to message/comment
select set_config('request.jwt.claim.sub','a0000000-0000-0000-0000-00000000000a',false);
insert into messages (conversation_id, sender_id, body) select id, auth.uid(), 'should fail too' from conversations;
select 'A sees B comment (expect 0)', count(*) from comments;
select 'A sees own post', count(*) from posts;
-- C can comment
select set_config('request.jwt.claim.sub','c0000000-0000-0000-0000-00000000000c',false);
insert into comments (post_id, author_id, body) select id, auth.uid(), 'from C' from posts;
select 'C sees comments (expect 2)', count(*) from comments;
reset role;
set role anon;
select set_config('request.jwt.claim.sub','',false);
select 'anon sees non-adult post (expect 1)', count(*) from posts;
select 'messages total', count(*) from messages;
reset role;
\echo '--- rate limit: 6th post within the hour for a new account (expect rate_limited)'
set role authenticated;
select set_config('request.jwt.claim.sub','c0000000-0000-0000-0000-00000000000c',false);
insert into posts (author_id, body, adult) select auth.uid(), 'spam ' || g, false from generate_series(1, 6) g;
select 'C posts (expect 0, whole insert rejected)', count(*) from posts where author_id = auth.uid();
reset role;
select 'handles', string_agg(handle, ', ' order by handle) from profiles;
