-- Display names are shown to the other side of a conversation (and to the user themself).
create view public_profiles as
  select p.id, p.display_name from profiles p
  where p.id = auth.uid()
     or exists (
       select 1 from conversations c
       where (c.buyer_id = p.id and c.creator_id = auth.uid())
          or (c.creator_id = p.id and c.buyer_id = auth.uid())
     );
revoke all on public_profiles from anon;
grant select on public_profiles to authenticated;

-- Deleting an account removes the user's messages (their conversations go with them).
alter table messages drop constraint messages_sender_id_fkey;
alter table messages
  add constraint messages_sender_id_fkey foreign key (sender_id) references profiles(id) on delete cascade;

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
