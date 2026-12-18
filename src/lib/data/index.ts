import "server-only";
import { cache } from "react";
import { getCurrentUser } from "@/lib/auth";
import { cookies } from "next/headers";
import { categories, sample, store } from "./mock";
import { readPref } from "./prefs";
import { thumbnailUrl } from "@/lib/storage/thumbnails";
import { hueFor } from "@/lib/hue";
import { focusPos } from "@/lib/thumb-focus";
import type { ChatMessage, Comment, ConversationSummary, Earnings, Feedback, Notification, Pack, Post, Profile, ProfileSummary, Service } from "./types";

export type { ChatMessage, Comment, ConversationSummary, Earnings, Feedback, Media, Notification, Pack, Payout, Post, Profile, ProfileSummary, Sale, Service } from "./types";

/**
 * One place for the pages to read from. Real Supabase rows come first; sample
 * data fills the gaps until presence, services, feedback and media are built.
 * When a part goes live, replace its sample source here and the pages stay the same.
 */

export type Viewer = {
  signedIn: boolean;
  userId: string | null;
  isCreator: boolean;
  /** The viewer as an author of posts and comments. */
  me: ProfileSummary | null;
};

/** One auth lookup per request, however many readers ask. */
const ctx = cache(async () => {
  try {
    return await getCurrentUser();
  } catch {
    return null;
  }
});

/**
 * Sample creators, posts and notifications fill the app while it is empty.
 * On by default outside production; set SAMPLE_DATA=off (or on) to choose.
 */
export const showSamples =
  process.env.SAMPLE_DATA ? process.env.SAMPLE_DATA !== "off" : process.env.NODE_ENV !== "production";
const samples = {
  posts: showSamples ? sample.posts : [],
  people: showSamples ? sample.people : [],
  notifications: showSamples ? sample.notifications : [],
};

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const isRealId = (id: string) => UUID.test(id);

export const getViewer = cache(async (): Promise<Viewer> => {
  const c = await ctx();
  if (!c?.user || !c.profile) return { signedIn: false, userId: null, isCreator: false, me: null };
  const isCreator = c.profile.role !== "buyer";
  const { data } = await c.supabase.from("public_profiles").select("handle").eq("id", c.user.id).maybeSingle();
  const handle: string = data?.handle ?? `member_${c.user.id.replace(/-/g, "").slice(0, 8)}`;
  return {
    signedIn: true,
    userId: c.user.id,
    isCreator,
    me: {
      id: c.user.id,
      handle,
      name: c.profile.display_name || handle,
      kind: isCreator ? "creator" : "member",
      hue: hueFor(handle),
      online: true,
      tags: [],
      sample: false,
    },
  };
});

export { hueFor };

type PostRow = {
  id: string;
  body: string;
  visibility: "public" | "buyers";
  adult: boolean;
  created_at: string;
  pack_id: string | null;
  author_id: string;
  creator_id: string | null;
  packs: { title: string; price_cents: number; currency: string } | null;
};
type CommentRow = { id: string; post_id: string; author_id: string; body: string; created_at: string };
type PersonRow = { id: string; display_name: string | null; handle: string; is_creator: boolean };

/** Public names and handles for a set of account ids, plus which of them are creators. */
async function people(ids: string[]): Promise<Map<string, ProfileSummary>> {
  const c = await ctx();
  const unique = [...new Set(ids)];
  if (!c || unique.length === 0) return new Map();
  const [{ data: rows }, { data: creators }] = await Promise.all([
    c.supabase.from("public_profiles").select("id, display_name, handle, is_creator").in("id", unique).returns<PersonRow[]>(),
    c.supabase.from("creators").select("id, tags").in("id", unique),
  ]);
  const creatorTags = new Map((creators ?? []).map((r) => [r.id as string, (r.tags as string[] | null) ?? []]));
  return new Map(
    (rows ?? []).map((r) => [
      r.id,
      {
        id: r.id,
        handle: r.handle,
        name: r.display_name || r.handle,
        kind: r.is_creator ? "creator" : "member",
        hue: hueFor(r.handle),
        online: false,
        tags: creatorTags.get(r.id) ?? [],
        sample: false,
      } satisfies ProfileSummary,
    ]),
  );
}

/** Posts from Supabase. RLS already hides posts and comments across blocks. */
async function realPosts(filter?: { authorId: string }): Promise<Post[]> {
  const c = await ctx();
  if (!c) return [];
  try {
    let query = c.supabase
      .from("posts")
      .select("id, body, visibility, adult, created_at, pack_id, author_id, creator_id, packs(title, price_cents, currency)")
      .order("created_at", { ascending: false })
      .limit(50);
    if (filter) query = query.eq("author_id", filter.authorId);
    const { data: rows, error } = await query.returns<PostRow[]>();
    if (error || !rows?.length) return [];
    const { data: commentRows } = await c.supabase
      .from("comments")
      .select("id, post_id, author_id, body, created_at")
      .in("post_id", rows.map((r) => r.id))
      .order("created_at")
      .returns<CommentRow[]>();
    const who = await people([...rows.map((r) => r.author_id), ...(commentRows ?? []).map((r) => r.author_id)]);
    const commentsByPost = new Map<string, Comment[]>();
    for (const r of commentRows ?? []) {
      const author = who.get(r.author_id);
      if (!author) continue;
      const list = commentsByPost.get(r.post_id) ?? [];
      list.push({ id: r.id, author, body: r.body, createdAt: r.created_at });
      commentsByPost.set(r.post_id, list);
    }
    return rows.flatMap((r): Post[] => {
      const author = who.get(r.author_id);
      if (!author) return [];
      return [
        {
          id: r.id,
          author,
          body: r.body,
          createdAt: r.created_at,
          adult: r.adult,
          buyersOnly: r.visibility === "buyers",
          media: [],
          pack: r.pack_id && r.packs
            ? { id: r.pack_id, title: r.packs.title, priceCents: r.packs.price_cents, currency: r.packs.currency }
            : undefined,
          comments: commentsByPost.get(r.id) ?? [],
        },
      ];
    });
  } catch {
    return [];
  }
}

export async function getFeed(): Promise<Post[]> {
  const [real, blocked] = await Promise.all([realPosts(), readPref("blocked")]);
  return [...real, ...samples.posts]
    .filter((p) => !blocked.includes(p.author.handle))
    .map((p) => ({
      ...p,
      // Comments added to sample posts live in server memory; blocked people's comments are hidden.
      comments: [...p.comments, ...(store.comments[p.id] ?? [])].filter((c) => !blocked.includes(c.author.handle)),
    }))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export type WriteResult<T> = { ok: true; value: T } | { ok: false; error: string };

function writeError(message: string, fallback: string): string {
  return message.includes("rate_limited") ? "You've posted a lot in the last hour. Try again later." : fallback;
}

export async function addPost(input: { body: string; adult: boolean }): Promise<WriteResult<string>> {
  const c = await ctx();
  const viewer = await getViewer();
  if (!c || !viewer.me) return { ok: false, error: "Sign in to post." };
  const { data, error } = await c.supabase
    .from("posts")
    .insert({
      author_id: viewer.me.id,
      creator_id: viewer.isCreator ? viewer.me.id : null,
      body: input.body,
      adult: input.adult,
      visibility: "public",
    })
    .select("id")
    .single();
  if (error) return { ok: false, error: writeError(error.message, "Couldn't publish your post. Try again.") };
  return { ok: true, value: data.id };
}

export async function addComment(postId: string, body: string): Promise<WriteResult<Comment>> {
  const c = await ctx();
  const viewer = await getViewer();
  if (!c || !viewer.me) return { ok: false, error: "Sign in to comment." };
  if (!isRealId(postId)) {
    // Sample posts aren't in the database; keep their comments in server memory.
    const comment: Comment = { id: `local-comment-${crypto.randomUUID()}`, author: viewer.me, body, createdAt: new Date().toISOString() };
    (store.comments[postId] ??= []).push(comment);
    return { ok: true, value: comment };
  }
  const { data, error } = await c.supabase
    .from("comments")
    .insert({ post_id: postId, author_id: viewer.me.id, body })
    .select("id, created_at")
    .single();
  if (error) return { ok: false, error: writeError(error.message, "Couldn't post your comment. If one of you blocked the other, comments are closed.") };
  return { ok: true, value: { id: data.id, author: viewer.me, body, createdAt: data.created_at } };
}

export async function getFollowingFeed(): Promise<Post[]> {
  const [all, following] = await Promise.all([getFeed(), readPref("following")]);
  return all.filter((p) => following.includes(p.author.handle));
}

export async function isFollowing(handle: string): Promise<boolean> {
  return (await readPref("following")).includes(handle);
}

export const exploreCategories = categories;

export async function searchExplore(
  query: string,
  category?: string,
): Promise<{ creators: ProfileSummary[]; people: ProfileSummary[]; posts: Post[] }> {
  // "@cris" and "cris" find the same account.
  const q = query.trim().toLowerCase().replace(/^@+/, "");
  const matchesPerson = (p: ProfileSummary) =>
    (!q || p.handle.includes(q) || p.name.toLowerCase().includes(q) || p.tags.some((t) => t.toLowerCase().includes(q))) &&
    (!category || p.tags.includes(category));
  const [real, members, blocked, feed] = await Promise.all([
    realCreators(q, category),
    // Members have no categories, so they only come up for a typed search.
    q && !category ? realMembers(q) : Promise.resolve([] as ProfileSummary[]),
    readPref("blocked"),
    getFeed(),
  ]);
  const visible = (p: ProfileSummary) => !blocked.includes(p.handle);
  const creators = [...real, ...samples.people.filter((p) => p.kind === "creator" && matchesPerson(p))].filter(visible);
  const people = [...members, ...(q && !category ? samples.people.filter((p) => p.kind === "member" && matchesPerson(p)) : [])].filter(visible);
  // The results grid shows media, so only posts with media are listed.
  const posts = feed.filter(
    (p) => p.media.length > 0 && (matchesPerson(p.author) || (!!q && p.body.toLowerCase().includes(q))),
  );
  return { creators, people, posts };
}

/** Accounts that aren't creators whose handle or name matches, exact handle first. */
async function realMembers(q: string): Promise<ProfileSummary[]> {
  const c = await ctx();
  if (!c) return [];
  try {
    // Commas and brackets would break the or() filter syntax; they never appear in a handle.
    const like = `%${q.replace(/[,()"]/g, " ").replace(/[\\%_]/g, (m) => `\\${m}`)}%`;
    const { data } = await c.supabase
      .from("public_profiles")
      .select("id")
      .or(`handle.ilike.${like},display_name.ilike.${like}`)
      .limit(30);
    const who = await people((data ?? []).map((r) => r.id as string));
    return [...who.values()]
      .filter((p) => p.kind === "member" && p.id !== c.user?.id)
      .sort((a, b) => Number(b.handle === q) - Number(a.handle === q) || a.handle.localeCompare(b.handle));
  } catch {
    return [];
  }
}

/** Creators from Supabase whose handle, name or category matches. */
async function realCreators(q: string, category?: string): Promise<ProfileSummary[]> {
  const c = await ctx();
  if (!c) return [];
  try {
    const like = `%${q.replace(/[\\%_]/g, (m) => `\\${m}`)}%`;
    let byHandle = c.supabase.from("creators").select("id").order("created_at", { ascending: false }).limit(30);
    if (q) byHandle = byHandle.ilike("handle", like);
    if (category) byHandle = byHandle.contains("tags", [category]);
    const [{ data: handleRows }, { data: nameRows }] = await Promise.all([
      byHandle,
      q ? c.supabase.from("public_profiles").select("id").ilike("display_name", like).limit(30) : Promise.resolve({ data: [] }),
    ]);
    const ids = [...(handleRows ?? []), ...(nameRows ?? [])].map((r) => r.id as string);
    const who = await people(ids);
    return [...who.values()].filter((p) => p.kind === "creator" && (!category || p.tags.includes(category)));
  } catch {
    return [];
  }
}

type NotificationRow = {
  id: string;
  kind: "follow" | "comment" | "message" | "sale" | "feedback" | "delivered";
  actor_id: string | null;
  subject_id: string | null;
  text: string;
  read_at: string | null;
  created_at: string;
};

/** Sample notifications have no rows to update, so "read" and "cleared" for them live in a cookie. */
const SAMPLE_NOTIF_COOKIE = "ul_notif_samples";
async function sampleNotifState(): Promise<"unread" | "read" | "cleared"> {
  if (samples.notifications.length === 0) return "unread";
  const v = (await cookies()).get(SAMPLE_NOTIF_COOKIE)?.value;
  return v === "read" || v === "cleared" ? v : "unread";
}
async function setSampleNotifState(state: "read" | "cleared") {
  if (samples.notifications.length === 0) return;
  if (state === "read" && (await sampleNotifState()) === "cleared") return;
  (await cookies()).set(SAMPLE_NOTIF_COOKIE, state, { path: "/", sameSite: "lax", httpOnly: true, maxAge: 60 * 60 * 24 * 365 });
}
async function visibleSampleNotifications(): Promise<Notification[]> {
  const state = await sampleNotifState();
  if (state === "cleared") return [];
  return state === "read" ? samples.notifications.map((n) => ({ ...n, unread: false })) : samples.notifications;
}

export async function getNotifications(): Promise<Notification[]> {
  const c = await ctx();
  const viewer = await getViewer();
  let real: Notification[] = [];
  if (c && viewer.me) {
    const { data: rows } = await c.supabase
      .from("notifications")
      .select("id, kind, actor_id, subject_id, text, read_at, created_at")
      .order("created_at", { ascending: false })
      .limit(100)
      .returns<NotificationRow[]>();
    const who = await people((rows ?? []).flatMap((r) => (r.actor_id ? [r.actor_id] : [])));
    const me = viewer.me;
    real = (rows ?? []).flatMap((r): Notification[] => {
      const actor = r.actor_id ? who.get(r.actor_id) : undefined;
      if (!actor) return [];
      const href = {
        follow: `/u/${actor.handle}`,
        comment: `/u/${me.handle}#${r.subject_id}`,
        message: `/messages/${r.subject_id}`,
        sale: "/studio",
        feedback: `/u/${me.handle}?tab=feedback`,
        delivered: "/library",
      }[r.kind];
      const chatId = r.kind === "message" && r.subject_id ? r.subject_id : undefined;
      return [{ id: r.id, kind: r.kind, actor, text: r.text, createdAt: r.created_at, unread: !r.read_at, href, chatId }];
    });
  }
  return [...real, ...(await visibleSampleNotifications())].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

/** Unread notifications (real ones plus sample ones) and unread messages, for the badges. */
export async function getUnreadCounts(): Promise<{ notifications: number; messages: number; sampleNotifications: number }> {
  const c = await ctx();
  const sampleNotifications = (await visibleSampleNotifications()).filter((n) => n.unread).length;
  let real = { notifications: 0, messages: 0 };
  if (c?.user) {
    const { data } = await c.supabase.rpc("my_unread_counts").maybeSingle<{ notifications: number; messages: number }>();
    if (data) real = { notifications: Number(data.notifications), messages: Number(data.messages) };
  }
  return { notifications: real.notifications + sampleNotifications, messages: real.messages, sampleNotifications };
}

export async function markNotificationsRead(): Promise<void> {
  const c = await ctx();
  if (!c?.user) return;
  await c.supabase.from("notifications").update({ read_at: new Date().toISOString() }).is("read_at", null);
  await setSampleNotifState("read");
}

/** Deletes all of the signed-in person's notifications (RLS: only their own rows). */
export async function clearNotifications(): Promise<boolean> {
  const c = await ctx();
  if (!c?.user) return false;
  const { error } = await c.supabase.from("notifications").delete().eq("user_id", c.user.id);
  if (error) return false;
  await setSampleNotifState("cleared");
  return true;
}

type ConversationRow = { id: string; user_a: string; user_b: string; created_at: string };
type LastMessageRow = { conversation_id: string; sender_id: string; body: string; created_at: string };
type SaleRow = { buyer_id: string; packs: { creator_id: string } | null; services: { creator_id: string } | null };

/**
 * The signed-in person's chats, most recent activity first, with the last message and
 * how many messages from the other person arrived since they last read it.
 * Chats with people they blocked are left out.
 */
export async function getConversations(): Promise<ConversationSummary[]> {
  const c = await ctx();
  if (!c?.user) return [];
  const blockedHandles = await readPref("blocked");
  // Sample chats (dev data) open as preview chats: their id is "sample:<handle>".
  const sampleChats: ConversationSummary[] = samples.people
    .filter((p) => sample.chatHandles.includes(p.handle) && !blockedHandles.includes(p.handle))
    .map((p) => {
      const msgs = sample.chat(p.handle);
      const m = msgs[msgs.length - 1];
      return {
        id: `sample:${p.handle}`,
        other: p,
        lastMessage: m ? { body: m.body, mine: m.mine, createdAt: m.createdAt } : null,
        unread: 0,
        updatedAt: m?.createdAt ?? new Date(0).toISOString(),
      };
    });
  const me = c.user.id;
  const { data: convs } = await c.supabase
    .from("conversations")
    .select("id, user_a, user_b, created_at")
    .or(`user_a.eq.${me},user_b.eq.${me}`)
    .order("created_at", { ascending: false })
    .limit(100)
    .returns<ConversationRow[]>();
  if (!convs?.length) return sampleChats;
  const ids = convs.map((v) => v.id);
  const otherIds = convs.map((v) => (v.user_a === me ? v.user_b : v.user_a));
  const [{ data: recent }, { data: reads }, who, blocked, { data: sales }] = await Promise.all([
    c.supabase
      .from("messages")
      .select("conversation_id, sender_id, body, created_at")
      .in("conversation_id", ids)
      .order("created_at", { ascending: false })
      .limit(1000)
      .returns<LastMessageRow[]>(),
    c.supabase.from("conversation_reads").select("conversation_id, last_read_at").eq("user_id", me),
    people(otherIds),
    Promise.resolve(blockedHandles),
    // Paid purchases of my packs and services by the people I chat with (RLS shows a creator only their own sales).
    c.supabase
      .from("purchases")
      .select("buyer_id, packs(creator_id), services(creator_id)")
      .in("buyer_id", otherIds)
      .eq("status", "paid")
      .returns<SaleRow[]>(),
  ]);
  const buyers = new Set(
    (sales ?? []).filter((s) => (s.packs?.creator_id ?? s.services?.creator_id) === me).map((s) => s.buyer_id),
  );
  const readAt = new Map((reads ?? []).map((r) => [r.conversation_id as string, r.last_read_at as string]));
  const last = new Map<string, LastMessageRow>();
  const unread = new Map<string, number>();
  for (const m of recent ?? []) {
    if (!last.has(m.conversation_id)) last.set(m.conversation_id, m);
    const seen = readAt.get(m.conversation_id);
    if (m.sender_id !== me && (!seen || m.created_at > seen)) unread.set(m.conversation_id, (unread.get(m.conversation_id) ?? 0) + 1);
  }
  const real = convs
    .flatMap((v): ConversationSummary[] => {
      const other = who.get(v.user_a === me ? v.user_b : v.user_a);
      if (!other || blocked.includes(other.handle)) return [];
      const m = last.get(v.id);
      return [{
        id: v.id,
        other,
        lastMessage: m ? { body: m.body, mine: m.sender_id === me, createdAt: m.created_at } : null,
        unread: unread.get(v.id) ?? 0,
        updatedAt: m?.created_at ?? v.created_at,
        buyer: buyers.has(v.user_a === me ? v.user_b : v.user_a),
      }];
    });
  return [...real, ...sampleChats].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export async function getEarnings(): Promise<Earnings> {
  return sample.earnings;
}

export async function getSampleChat(handle: string): Promise<{ person: ProfileSummary; messages: ChatMessage[] } | null> {
  const person = sample.people.find((p) => p.handle === handle);
  if (!person) return null;
  return { person, messages: sample.chat(handle) };
}

export async function getSavedPosts(): Promise<Post[]> {
  const [feed, ids] = await Promise.all([getFeed(), readPref("saved")]);
  return feed.filter((p) => ids.includes(p.id));
}

export async function getSavedIds(): Promise<string[]> {
  return readPref("saved");
}

export async function getBlockedHandles(): Promise<string[]> {
  return readPref("blocked");
}

export async function isBlocked(handle: string): Promise<boolean> {
  return (await readPref("blocked")).includes(handle);
}

/** Sample creators shown as online. Real presence comes from Supabase Realtime in the browser (PresenceProvider). */
export async function getOnlineCreators(): Promise<ProfileSummary[]> {
  const blocked = await readPref("blocked");
  return samples.people.filter((p) => p.kind === "creator" && p.online && !blocked.includes(p.handle));
}

export async function getProfile(handle: string): Promise<Profile | null> {
  const clean = handle.toLowerCase();
  const found = (await realProfile(clean)) ?? (showSamples ? sample.profile(clean) : null);
  if (!found) return null;
  // Sample profiles get their comments from the feed (which merges in-memory ones).
  if (found.sample) {
    const feed = await getFeed();
    return { ...found, posts: feed.filter((p) => p.author.handle === clean) };
  }
  return found;
}

async function realProfile(handle: string): Promise<Profile | null> {
  const c = await ctx();
  if (!c) return null;
  try {
    const { data: person, error } = await c.supabase
      .from("public_profiles")
      .select("id, display_name, handle, is_creator")
      .eq("handle", handle)
      .maybeSingle<PersonRow>();
    // A failed query (e.g. a migration not applied) must not pass silently as "no such profile".
    if (error) console.error(`[profile] lookup of @${handle} failed:`, error.message);
    if (!person) return null;
    const [{ data: creator }, { data: packRows }, { data: serviceRows }, posts, feedback] = await Promise.all([
      c.supabase.from("creators").select("bio, tags, created_at").eq("id", person.id).maybeSingle(),
      c.supabase
        .from("packs")
        .select("id, title, description, price_cents, currency, access_days, thumbnail_key, thumbnail_scan, thumb_x, thumb_y")
        .eq("creator_id", person.id)
        .eq("status", "published")
        .order("created_at", { ascending: false }),
      c.supabase
        .from("services")
        .select("id, title, description, price_cents, currency, delivery, thumbnail_key, thumbnail_scan, thumb_x, thumb_y")
        .eq("creator_id", person.id)
        .eq("status", "published")
        .order("created_at", { ascending: false }),
      realPosts({ authorId: person.id }),
      realFeedback(person.id),
    ]);
    const packs: Pack[] = await Promise.all(
      (packRows ?? []).map(async (p) => ({
        id: p.id,
        title: p.title,
        description: p.description ?? "",
        priceCents: p.price_cents,
        currency: p.currency,
        accessDays: p.access_days,
        itemCount: 0,
        coverSeed: hueFor(p.id),
        thumbnailUrl: await thumbnailUrl(p.thumbnail_key, p.thumbnail_scan),
        thumbnailPos: focusPos(p.thumb_x, p.thumb_y),
      })),
    );
    const services: Service[] = await Promise.all(
      (serviceRows ?? []).map(async (sv) => ({
        id: sv.id,
        title: sv.title,
        description: sv.description ?? "",
        priceCents: sv.price_cents,
        currency: sv.currency,
        detail: sv.delivery ?? "",
        coverSeed: hueFor(sv.id),
        thumbnailUrl: await thumbnailUrl(sv.thumbnail_key, sv.thumbnail_scan),
        thumbnailPos: focusPos(sv.thumb_x, sv.thumb_y),
      })),
    );
    return {
      id: person.id,
      handle: person.handle,
      name: person.display_name || person.handle,
      kind: person.is_creator ? "creator" : "member",
      hue: hueFor(person.handle),
      online: false,
      tags: (creator?.tags as string[] | null) ?? [],
      sample: false,
      bio: creator?.bio ?? "",
      joinedAt: creator?.created_at ?? new Date().toISOString(),
      posts,
      packs,
      services,
      feedback,
    };
  } catch {
    return null;
  }
}

type FeedbackRow = { id: string; author_id: string; rating: number; body: string; about: string; created_at: string };

async function realFeedback(creatorId: string): Promise<Feedback[]> {
  const c = await ctx();
  if (!c) return [];
  const { data: rows } = await c.supabase
    .from("feedback")
    .select("id, author_id, rating, body, about, created_at")
    .eq("creator_id", creatorId)
    .order("created_at", { ascending: false })
    .limit(100)
    .returns<FeedbackRow[]>();
  const who = await people((rows ?? []).map((r) => r.author_id));
  return (rows ?? []).map((r) => ({
    id: r.id,
    authorName: who.get(r.author_id)?.name ?? "Buyer",
    rating: Math.min(5, Math.max(1, r.rating)) as Feedback["rating"],
    body: r.body,
    createdAt: r.created_at,
    about: r.about || undefined,
  }));
}

/** Profile summaries by account id (real accounts only). */
export async function getPeopleById(ids: string[]): Promise<Map<string, ProfileSummary>> {
  return people(ids);
}
