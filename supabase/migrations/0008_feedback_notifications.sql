-- 0008: buyer feedback on creators, in-app notifications, and creator categories.

-- Creator categories for Explore ------------------------------------------------------
alter table creators add column tags text[] not null default '{}'
  check (cardinality(tags) <= 5);
grant update (tags) on creators to authenticated;
create index creators_tags_idx on creators using gin (tags);

-- Feedback ----------------------------------------------------------------------------
-- One review per paid purchase. Buyers of a service can review it once it is delivered.
-- creator_id and about (the item's title) are filled by the trigger, never by the client.
create table feedback (
  id uuid primary key default gen_random_uuid(),
  purchase_id uuid not null unique references purchases(id) on delete cascade,
  creator_id uuid not null references creators(id) on delete cascade,
  author_id uuid not null default auth.uid() references profiles(id) on delete cascade,
  rating smallint not null check (rating between 1 and 5),
  body text not null default '' check (length(body) <= 1000),
  about text not null default '',
  created_at timestamptz not null default now()
);
create index feedback_creator_idx on feedback (creator_id, created_at desc);
alter table feedback enable row level security;

create function feedback_fill() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  p purchases%rowtype;
begin
  select * into p from purchases where id = new.purchase_id;
  if p.id is null then raise exception 'purchase not found'; end if;
  if p.pack_id is not null then
    select creator_id, title into new.creator_id, new.about from packs where id = p.pack_id;
  else
    select creator_id, title into new.creator_id, new.about from services where id = p.service_id;
  end if;
  return new;
end $$;
create trigger feedback_fill before insert on feedback for each row execute function feedback_fill();

-- Anyone can read feedback, except between people who blocked each other.
create policy feedback_select on feedback for select using (
  is_admin() or not is_blocked_between(auth.uid(), author_id)
);
-- Only the buyer of a paid purchase (a delivered one, for services) can review it.
create policy feedback_insert on feedback for insert with check (
  author_id = auth.uid()
  and exists (
    select 1 from purchases p
    where p.id = purchase_id
      and p.buyer_id = auth.uid()
      and p.status = 'paid'
      and (p.service_id is null or p.delivered_at is not null)
  )
);
create policy feedback_update_own on feedback for update using (author_id = auth.uid()) with check (author_id = auth.uid());
create policy feedback_delete on feedback for delete using (author_id = auth.uid() or is_admin());

grant select on feedback to anon, authenticated;
grant insert (purchase_id, rating, body) on feedback to authenticated;
grant update (rating, body) on feedback to authenticated;
grant delete on feedback to authenticated;
grant all on feedback to service_role;

-- Notifications -------------------------------------------------------------------
-- Written only by the triggers below. Users read them, mark them read and delete them.
create table notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id) on delete cascade,
  kind text not null check (kind in ('follow', 'comment', 'message', 'sale', 'feedback', 'delivered')),
  actor_id uuid references profiles(id) on delete cascade,
  -- The post, conversation or purchase it is about.
  subject_id uuid,
  text text not null check (length(text) <= 300),
  read_at timestamptz,
  created_at timestamptz not null default now()
);
create index notifications_user_idx on notifications (user_id, created_at desc);
alter table notifications enable row level security;
create policy notifications_own_select on notifications for select using (user_id = auth.uid());
create policy notifications_own_update on notifications for update using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy notifications_own_delete on notifications for delete using (user_id = auth.uid());
grant select, delete on notifications to authenticated;
grant update (read_at) on notifications to authenticated;
grant all on notifications to service_role;

create function notify(p_user uuid, p_kind text, p_actor uuid, p_subject uuid, p_text text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if p_user is null or p_user = p_actor then return; end if;
  if p_actor is not null and is_blocked_between(p_user, p_actor) then return; end if;
  insert into notifications (user_id, kind, actor_id, subject_id, text)
  values (p_user, p_kind, p_actor, p_subject, left(p_text, 300));
end $$;
revoke execute on function notify(uuid, text, uuid, uuid, text) from public, anon, authenticated;

create function notify_on_event() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  v_owner uuid;
  v_title text;
begin
  if TG_TABLE_NAME = 'follows' then
    perform notify(new.followee_id, 'follow', new.follower_id, null, 'started following you');
  elsif TG_TABLE_NAME = 'comments' then
    select author_id into v_owner from posts where id = new.post_id;
    perform notify(v_owner, 'comment', new.author_id, new.post_id, 'commented on your post');
  elsif TG_TABLE_NAME = 'conversations' then
    perform notify(new.user_b, 'message', new.user_a, new.id, 'started a chat with you');
  elsif TG_TABLE_NAME = 'feedback' then
    perform notify(new.creator_id, 'feedback', new.author_id, new.id,
      'left ' || new.rating || '-star feedback on ' || new.about);
  elsif TG_TABLE_NAME = 'purchases' then
    if new.pack_id is not null then
      select creator_id, title into v_owner, v_title from packs where id = new.pack_id;
    else
      select creator_id, title into v_owner, v_title from services where id = new.service_id;
    end if;
    if new.status = 'paid' and old.status is distinct from 'paid' then
      perform notify(v_owner, 'sale', new.buyer_id, new.id,
        case when new.pack_id is not null then 'bought ' else 'ordered ' end || v_title);
    end if;
    if new.delivered_at is not null and old.delivered_at is null then
      perform notify(new.buyer_id, 'delivered', v_owner, new.id, 'marked ' || v_title || ' as delivered');
    end if;
  end if;
  return null;
end $$;

create trigger follows_notify after insert on follows for each row execute function notify_on_event();
create trigger comments_notify after insert on comments for each row execute function notify_on_event();
create trigger conversations_notify after insert on conversations for each row execute function notify_on_event();
create trigger feedback_notify after insert on feedback for each row execute function notify_on_event();
create trigger purchases_notify after update of status, delivered_at on purchases for each row execute function notify_on_event();
