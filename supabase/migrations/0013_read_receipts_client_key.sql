-- 0013: "Seen" under your last message, and a client key that ties a sent message to its echo.

-- Read receipts ------------------------------------------------------------------------
-- Both people must have them on: turning them off also hides when others read your messages.
alter table profiles add column read_receipts boolean not null default true;
grant update (read_receipts) on profiles to authenticated;

-- When the other person in a conversation last read it, or null when either of you has
-- read receipts off. Security definer because conversation_reads only shows your own rows;
-- it answers only to someone in the conversation.
create function conversation_seen_at(p_conversation uuid) returns timestamptz
language sql stable security definer set search_path = public as $$
  select r.last_read_at
    from conversations c
    join conversation_reads r
      on r.conversation_id = c.id
     and r.user_id = case when c.user_a = auth.uid() then c.user_b else c.user_a end
    join profiles me on me.id = auth.uid()
    join profiles them on them.id = r.user_id
   where c.id = p_conversation
     and auth.uid() in (c.user_a, c.user_b)
     and me.read_receipts
     and them.read_receipts;
$$;
revoke execute on function conversation_seen_at(uuid) from public, anon;
grant execute on function conversation_seen_at(uuid) to authenticated;

-- Client key ---------------------------------------------------------------------------
-- The browser's id for a message it is sending, so the live echo replaces the right
-- "Sending…" copy even when two pending messages say the same thing.
alter table messages add column client_key uuid;
