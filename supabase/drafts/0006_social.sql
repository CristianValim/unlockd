-- DRAFT, NOT APPLIED. Move to supabase/migrations/ only after review and the owner's OK.
--
-- Decided 2026-12-16: any signed-in account can chat with any other account, and
-- every account (not only creators) can post to the feed and comment on posts.
-- Blocking must stop messages and comments in both directions; reports can target
-- comments and messages.

-- Handles for every account -----------------------------------------------------
alter table profiles add column handle text unique check (handle ~ '^[a-z0-9_]{3,30}$');
update profiles p set handle = c.handle from creators c where c.id = p.id;
grant update (handle) on profiles to authenticated;

-- Blocks ------------------------------------------------------------------------
create table blocks (
  blocker_id uuid not null references profiles(id) on delete cascade,
  blocked_id uuid not null references profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (blocker_id, blocked_id),
  check (blocker_id <> blocked_id)
);
alter table blocks enable row level security;
create policy blocks_own on blocks for all
  using (blocker_id = auth.uid()) with check (blocker_id = auth.uid());

-- True when either side blocked the other. security definer: the blocked person
-- cannot read the blocker's rows, but the check must still see them.
create function is_blocked_between(a uuid, b uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from blocks
    where (blocker_id = a and blocked_id = b) or (blocker_id = b and blocked_id = a)
  );
$$;

-- Posts by any account ------------------------------------------------------------
-- creator_id stays for creator posts (buyers-only visibility, linked packs).
alter table posts add column author_id uuid references profiles(id) on delete cascade;
update posts set author_id = creator_id;
alter table posts alter column author_id set not null;
alter table posts alter column creator_id drop not null;
alter table posts add column adult boolean not null default true;
alter table posts add constraint posts_creator_is_author check (creator_id is null or creator_id = author_id);
-- Only creators can make buyers-only posts or link a pack.
alter table posts add constraint posts_member_public check (creator_id is not null or (visibility = 'public' and pack_id is null));
create index posts_author_idx on posts (author_id, created_at desc);
create index posts_feed_idx on posts (created_at desc);

drop policy posts_select on posts;
create policy posts_select on posts for select using (
  author_id = auth.uid()
  or is_admin()
  or (
    not is_blocked_between(auth.uid(), author_id)
    and (
      -- Signed-out visitors only get non-adult public posts; the UI blurs the rest.
      (visibility = 'public' and (auth.uid() is not null or not adult))
      or (visibility = 'buyers' and has_bought_from(creator_id))
    )
  )
);
drop policy posts_insert_own on posts;
create policy posts_insert_own on posts for insert with check (
  author_id = auth.uid()
  and (creator_id is null or creator_id = auth.uid())
);
drop policy posts_update_own on posts;
create policy posts_update_own on posts for update using (author_id = auth.uid()) with check (author_id = auth.uid());
drop policy posts_delete_own on posts;
create policy posts_delete_own on posts for delete using (author_id = auth.uid());

-- Comments --------------------------------------------------------------------------
create table comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references posts(id) on delete cascade,
  author_id uuid not null references profiles(id) on delete cascade,
  body text not null check (length(body) between 1 and 1000),
  created_at timestamptz not null default now()
);
create index comments_post_idx on comments (post_id, created_at);
alter table comments enable row level security;

-- Reads go through the post policy (the post must be visible to you) and hide
-- comments by people you blocked or who blocked you.
create policy comments_select on comments for select using (
  is_admin()
  or (
    exists (select 1 from posts p where p.id = post_id)
    and not is_blocked_between(auth.uid(), author_id)
  )
);
-- You can comment only on posts you can see, and not when you and the post's
-- author have blocked each other.
create policy comments_insert on comments for insert with check (
  author_id = auth.uid()
  and exists (
    select 1 from posts p
    where p.id = post_id and not is_blocked_between(auth.uid(), p.author_id)
  )
);
-- Authors delete their own comments; post authors can remove comments on their posts.
create policy comments_delete on comments for delete using (
  author_id = auth.uid()
  or exists (select 1 from posts p where p.id = post_id and p.author_id = auth.uid())
  or is_admin()
);

-- Follows and saved posts ------------------------------------------------------------
create table follows (
  follower_id uuid not null references profiles(id) on delete cascade,
  followee_id uuid not null references profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (follower_id, followee_id),
  check (follower_id <> followee_id)
);
alter table follows enable row level security;
create policy follows_select on follows for select using (follower_id = auth.uid() or followee_id = auth.uid());
create policy follows_insert on follows for insert with check (follower_id = auth.uid() and not is_blocked_between(follower_id, followee_id));
create policy follows_delete on follows for delete using (follower_id = auth.uid());

create table saved_posts (
  user_id uuid not null references profiles(id) on delete cascade,
  post_id uuid not null references posts(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, post_id)
);
alter table saved_posts enable row level security;
create policy saved_own on saved_posts for all using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Chat between any two accounts ----------------------------------------------------
-- buyer_id/creator_id become user_a (who started it) and user_b.
alter table conversations drop constraint conversations_creator_id_fkey;
alter table conversations rename column buyer_id to user_a;
alter table conversations rename column creator_id to user_b;
alter table conversations add constraint conversations_user_b_fkey foreign key (user_b) references profiles(id) on delete cascade;
alter table conversations add constraint conversations_two_people check (user_a <> user_b);
-- One conversation per pair, whoever started it.
alter table conversations drop constraint conversations_creator_id_buyer_id_key;
create unique index conversations_pair_idx on conversations (least(user_a, user_b), greatest(user_a, user_b));

drop policy conversations_select on conversations;
create policy conversations_select on conversations for select
  using (user_a = auth.uid() or user_b = auth.uid() or is_admin());
drop policy conversations_insert on conversations;
create policy conversations_insert on conversations for insert
  with check (user_a = auth.uid() and not is_blocked_between(user_a, user_b));

drop policy messages_select on messages;
create policy messages_select on messages for select using (
  exists (select 1 from conversations c where c.id = conversation_id
          and (c.user_a = auth.uid() or c.user_b = auth.uid()))
  or is_admin()
);
-- A block stops new messages in both directions; the history stays readable.
drop policy messages_insert on messages;
create policy messages_insert on messages for insert with check (
  sender_id = auth.uid()
  and exists (
    select 1 from conversations c
    where c.id = conversation_id
      and (c.user_a = auth.uid() or c.user_b = auth.uid())
      and not is_blocked_between(c.user_a, c.user_b)
  )
);

-- Names and handles are public now that anyone can post and chat.
create or replace view public_profiles as
  select p.id, p.display_name, p.handle from profiles p;
grant select on public_profiles to anon, authenticated;

-- Reports can point at comments and messages --------------------------------------
alter table reports add column comment_id uuid references comments(id) on delete set null;
alter table reports add column message_id uuid references messages(id) on delete set null;
alter table reports add column reported_user_id uuid references profiles(id) on delete set null;

-- Grants (see 0005: new tables get none automatically) ----------------------------
grant select on comments to anon;
grant select, insert, delete on comments, follows, saved_posts, blocks to authenticated;
grant execute on function is_blocked_between(uuid, uuid) to anon, authenticated;
grant all on comments, follows, saved_posts, blocks to service_role;

alter publication supabase_realtime add table comments;

-- Still to decide before applying:
-- * Rate limits for new accounts (posts, comments, first messages), e.g. a trigger
--   counting rows in the last hour, to keep spam down now that chat is open to all.
-- * Moderation of member posts with media: same CSAM scan as pack items.
