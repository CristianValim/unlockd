-- 0011: unread counters for the notification and message badges, and blurred previews.

-- When each person last read each conversation -----------------------------------------
create table conversation_reads (
  conversation_id uuid not null references conversations(id) on delete cascade,
  user_id uuid not null references profiles(id) on delete cascade,
  last_read_at timestamptz not null default now(),
  primary key (conversation_id, user_id)
);
alter table conversation_reads enable row level security;
create policy conversation_reads_own on conversation_reads for all
  using (user_id = auth.uid())
  with check (
    user_id = auth.uid()
    and exists (select 1 from conversations c where c.id = conversation_id and (c.user_a = auth.uid() or c.user_b = auth.uid()))
  );
grant select, insert, update on conversation_reads to authenticated;
grant all on conversation_reads to service_role;

-- Marks a conversation read up to now (the server clock, not the browser's).
create function mark_conversation_read(p_conversation uuid) returns void
language sql security invoker set search_path = public as $$
  insert into conversation_reads (conversation_id, user_id, last_read_at)
  values (p_conversation, auth.uid(), now())
  on conflict (conversation_id, user_id) do update set last_read_at = excluded.last_read_at;
$$;

-- Unread notifications and messages for the signed-in person. Runs with their rights,
-- so RLS limits it to their own rows; messages from blocked people don't count.
create function my_unread_counts() returns table (notifications bigint, messages bigint)
language sql stable security invoker set search_path = public as $$
  select
    (select count(*) from notifications n where n.user_id = auth.uid() and n.read_at is null),
    (select count(*)
       from messages m
       join conversations c on c.id = m.conversation_id
       left join conversation_reads r on r.conversation_id = c.id and r.user_id = auth.uid()
      where (c.user_a = auth.uid() or c.user_b = auth.uid())
        and m.sender_id <> auth.uid()
        and m.created_at > coalesce(r.last_read_at, '-infinity'::timestamptz)
        and not is_blocked_between(auth.uid(), m.sender_id));
$$;
grant execute on function mark_conversation_read(uuid) to authenticated;
grant execute on function my_unread_counts() to authenticated;

-- New notifications reach the browser live (RLS: only the owner receives them).
alter publication supabase_realtime add table notifications;

-- Blurred previews ---------------------------------------------------------------------
-- A small, heavily blurred copy of each image, made on the server. People who haven't
-- bought the pack only ever get this copy, never the original.
alter table pack_items add column blur_key text;
