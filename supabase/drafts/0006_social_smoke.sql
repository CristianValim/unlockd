-- Checks for drafts/0006_social.sql on a local Postgres: apply tests/local_shim.sql, migrations 0001-0005 and the draft first.
\set ON_ERROR_STOP 0
insert into auth.users values ('00000000-0000-0000-0000-00000000000a','a@x'),('00000000-0000-0000-0000-00000000000b','b@x'),('00000000-0000-0000-0000-00000000000c','c@x');
update profiles set handle = 'user_' || right(id::text, 1);
set role authenticated;
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-00000000000a',false);
insert into posts (author_id, body, adult) values ('00000000-0000-0000-0000-00000000000a','hello from member A', false);
insert into conversations (user_a, user_b) values ('00000000-0000-0000-0000-00000000000a','00000000-0000-0000-0000-00000000000b');
insert into messages (conversation_id, sender_id, body) select id, auth.uid(), 'hi B' from conversations;
-- B comments, then blocks A
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-00000000000b',false);
insert into comments (post_id, author_id, body) select id, auth.uid(), 'nice' from posts;
insert into blocks values ('00000000-0000-0000-0000-00000000000b','00000000-0000-0000-0000-00000000000a');
select 'B sees A posts after block (expect 0)', count(*) from posts;
insert into messages (conversation_id, sender_id, body) select id, auth.uid(), 'should fail' from conversations;
-- A tries to message/comment
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-00000000000a',false);
insert into messages (conversation_id, sender_id, body) select id, auth.uid(), 'should fail too' from conversations;
select 'A sees B comment (expect 0)', count(*) from comments;
select 'A sees own post', count(*) from posts;
-- C can comment
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-00000000000c',false);
insert into comments (post_id, author_id, body) select id, auth.uid(), 'from C' from posts;
select 'C sees comments (expect 2)', count(*) from comments;
reset role;
set role anon;
select set_config('request.jwt.claim.sub','',false);
select 'anon sees non-adult post (expect 1)', count(*) from posts;
select 'messages total', count(*) from messages;
