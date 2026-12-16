import "server-only";
import { getCurrentUser } from "@/lib/auth";
import { categories, sample } from "./mock";
import { readPref } from "./prefs";
import type { ChatMessage, Earnings, Notification, Pack, Post, Profile, ProfileSummary } from "./types";

export type { ChatMessage, Earnings, Feedback, Media, Notification, Pack, Payout, Post, Profile, ProfileSummary, Sale, Service } from "./types";

/**
 * One place for the pages to read from. Real Supabase rows come first; sample
 * data fills the gaps until presence, services, feedback and media are built.
 * When a part goes live, replace its sample source here and the pages stay the same.
 */

export type Viewer = {
  signedIn: boolean;
  userId: string | null;
  isCreator: boolean;
};

export async function getViewer(): Promise<Viewer> {
  try {
    const { user, profile } = await getCurrentUser();
    return { signedIn: !!user, userId: user?.id ?? null, isCreator: !!profile && profile.role !== "buyer" };
  } catch {
    return { signedIn: false, userId: null, isCreator: false };
  }
}

function hueFor(text: string): number {
  let h = 0;
  for (const ch of text) h = (h * 31 + ch.charCodeAt(0)) % 360;
  return h;
}

type RealPostRow = {
  id: string;
  body: string;
  visibility: "public" | "buyers";
  created_at: string;
  pack_id: string | null;
  creator_id: string;
  creators: { handle: string } | null;
  packs: { title: string; price_cents: number; currency: string } | null;
};

function realAuthor(id: string, handle: string): ProfileSummary {
  return { id, handle, name: handle, kind: "creator", hue: hueFor(handle), online: false, tags: [], sample: false };
}

function mapRealPost(row: RealPostRow): Post | null {
  if (!row.creators) return null;
  return {
    id: row.id,
    author: realAuthor(row.creator_id, row.creators.handle),
    body: row.body,
    createdAt: row.created_at,
    // Everything on Unlockd is adults-only until posts carry their own flag.
    adult: true,
    buyersOnly: row.visibility === "buyers",
    media: [],
    pack: row.pack_id && row.packs
      ? { id: row.pack_id, title: row.packs.title, priceCents: row.packs.price_cents, currency: row.packs.currency }
      : undefined,
  };
}

async function realPosts(filter?: { creatorId: string }): Promise<Post[]> {
  try {
    const { supabase } = await getCurrentUser();
    let query = supabase
      .from("posts")
      .select("id, body, visibility, created_at, pack_id, creator_id, creators(handle), packs(title, price_cents, currency)")
      .order("created_at", { ascending: false })
      .limit(30);
    if (filter) query = query.eq("creator_id", filter.creatorId);
    const { data } = await query.returns<RealPostRow[]>();
    return (data ?? []).map(mapRealPost).filter((p): p is Post => p !== null);
  } catch {
    return [];
  }
}

export async function getFeed(): Promise<Post[]> {
  const [real, blocked] = await Promise.all([realPosts(), readPref("blocked")]);
  return [...real, ...sample.posts]
    .filter((p) => !blocked.includes(p.author.handle))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function getFollowingFeed(): Promise<Post[]> {
  const [all, following] = await Promise.all([getFeed(), readPref("following")]);
  return all.filter((p) => following.includes(p.author.handle));
}

export async function isFollowing(handle: string): Promise<boolean> {
  return (await readPref("following")).includes(handle);
}

export const exploreCategories = categories;

export async function searchExplore(query: string, category?: string): Promise<{ creators: ProfileSummary[]; posts: Post[] }> {
  const q = query.trim().toLowerCase();
  const matchesPerson = (p: ProfileSummary) =>
    (!q || p.handle.includes(q) || p.name.toLowerCase().includes(q) || p.tags.some((t) => t.toLowerCase().includes(q))) &&
    (!category || p.tags.includes(category));
  const creators = sample.people.filter((p) => p.kind === "creator" && matchesPerson(p));
  const feed = await getFeed();
  const posts = feed.filter(
    (p) => p.media.length > 0 && (matchesPerson(p.author) || (!!q && p.body.toLowerCase().includes(q))),
  );
  return { creators, posts };
}

export async function getNotifications(): Promise<Notification[]> {
  return sample.notifications;
}

export async function getUnreadCount(): Promise<number> {
  return sample.notifications.filter((n) => n.unread).length;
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

export async function isBlocked(handle: string): Promise<boolean> {
  return (await readPref("blocked")).includes(handle);
}

export async function getOnlineCreators(): Promise<ProfileSummary[]> {
  // Sample presence. Later: Supabase Realtime presence channel.
  const blocked = await readPref("blocked");
  return sample.people.filter((p) => p.kind === "creator" && p.online && !blocked.includes(p.handle));
}

export async function getProfile(handle: string): Promise<Profile | null> {
  const clean = handle.toLowerCase();
  const real = await realCreatorProfile(clean);
  return real ?? sample.profile(clean);
}

async function realCreatorProfile(handle: string): Promise<Profile | null> {
  try {
    const { supabase } = await getCurrentUser();
    const { data: creator } = await supabase
      .from("creators")
      .select("id, handle, bio, created_at")
      .eq("handle", handle)
      .maybeSingle();
    if (!creator) return null;
    const [{ data: packRows }, posts] = await Promise.all([
      supabase
        .from("packs")
        .select("id, title, description, price_cents, currency, access_days")
        .eq("creator_id", creator.id)
        .eq("status", "published")
        .order("created_at", { ascending: false }),
      realPosts({ creatorId: creator.id }),
    ]);
    const packs: Pack[] = (packRows ?? []).map((p, i) => ({
      id: p.id,
      title: p.title,
      description: p.description ?? "",
      priceCents: p.price_cents,
      currency: p.currency,
      accessDays: p.access_days,
      itemCount: 0,
      coverSeed: hueFor(p.id) + i,
    }));
    return {
      ...realAuthor(creator.id, creator.handle),
      bio: creator.bio ?? "",
      joinedAt: creator.created_at,
      posts,
      packs,
      services: [],
      feedback: [],
    };
  } catch {
    return null;
  }
}
