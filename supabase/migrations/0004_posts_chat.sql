-- Display names are shown to the other side of a conversation.
create view public_profiles as select id, display_name from profiles;
grant select on public_profiles to authenticated;

-- Buyers can only write while they have active access to one of the creator's packs;
-- creators can always reply in their own conversations.
drop policy messages_insert on messages;
create policy messages_insert on messages for insert with check (
  sender_id = auth.uid()
  and exists (
    select 1 from conversations c
    where c.id = conversation_id
      and (c.creator_id = auth.uid() or (c.buyer_id = auth.uid() and has_bought_from(c.creator_id)))
  )
);
revoke update, delete on messages from anon, authenticated;

create index posts_creator_idx on posts (creator_id, created_at desc);
