import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { getCurrentUser } from "@/lib/auth";
import { followingHandles } from "./mock";

/**
 * Follows, saved posts and blocks. Real accounts and posts are stored in Supabase
 * (follows, saved_posts, blocks). Sample people and posts only exist in this app,
 * so choices about them are kept in cookies.
 */

export const PREF_COOKIES = {
  following: "ul_following",
  saved: "ul_saved",
  blocked: "ul_blocked",
} as const;

export type PrefKey = keyof typeof PREF_COOKIES;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const session = cache(async () => {
  try {
    const { supabase, user } = await getCurrentUser();
    return user ? { supabase, userId: user.id } : null;
  } catch {
    return null;
  }
});

function parse(value: string | undefined): string[] {
  return value ? value.split(",").filter(Boolean) : [];
}

async function readCookie(key: PrefKey): Promise<string[]> {
  const raw = (await cookies()).get(PREF_COOKIES[key])?.value;
  if (raw === undefined && key === "following") return [...followingHandles];
  return parse(raw);
}

async function writeCookie(key: PrefKey, list: string[]) {
  (await cookies()).set(PREF_COOKIES[key], list.slice(-200).join(","), {
    path: "/",
    sameSite: "lax",
    httpOnly: true,
    maxAge: 60 * 60 * 24 * 365,
  });
}

/** Handles for following/blocked, post ids for saved. */
async function readDb(key: PrefKey): Promise<string[]> {
  const s = await session();
  if (!s) return [];
  try {
    if (key === "saved") {
      const { data } = await s.supabase.from("saved_posts").select("post_id").eq("user_id", s.userId);
      return (data ?? []).map((r) => r.post_id);
    }
    const { data } =
      key === "following"
        ? await s.supabase.from("follows").select("other:followee_id").eq("follower_id", s.userId)
        : await s.supabase.from("blocks").select("other:blocked_id").eq("blocker_id", s.userId);
    const ids = (data ?? []).map((r) => r.other as string);
    if (ids.length === 0) return [];
    const { data: people } = await s.supabase.from("public_profiles").select("handle").in("id", ids);
    return (people ?? []).map((p) => p.handle as string);
  } catch {
    return [];
  }
}

export const readPref = cache(async (key: PrefKey): Promise<string[]> => {
  const [fromCookie, fromDb] = await Promise.all([readCookie(key), readDb(key)]);
  return [...new Set([...fromCookie, ...fromDb])];
});

async function idForHandle(handle: string): Promise<string | null> {
  const s = await session();
  if (!s) return null;
  const { data } = await s.supabase.from("public_profiles").select("id").eq("handle", handle).maybeSingle();
  return (data?.id as string | undefined) ?? null;
}

/** Turns a preference on or off and returns the new state. */
export async function togglePref(key: PrefKey, value: string): Promise<boolean> {
  const s = await session();
  const current = await readPref(key);
  const on = !current.includes(value);

  const targetId = key === "saved" ? (UUID.test(value) ? value : null) : await idForHandle(value);
  if (s && targetId) {
    const table = key === "saved" ? "saved_posts" : key === "following" ? "follows" : "blocks";
    const row: Record<string, string> =
      key === "saved"
        ? { user_id: s.userId, post_id: targetId }
        : key === "following"
          ? { follower_id: s.userId, followee_id: targetId }
          : { blocker_id: s.userId, blocked_id: targetId };
    if (on) {
      await s.supabase.from(table).insert(row);
      // Blocking also ends following in both directions.
      if (key === "blocked") {
        await s.supabase.from("follows").delete().eq("follower_id", s.userId).eq("followee_id", targetId);
      }
    } else {
      let del = s.supabase.from(table).delete();
      for (const [k, v] of Object.entries(row)) del = del.eq(k, v);
      await del;
    }
    return on;
  }

  const list = await readCookie(key);
  await writeCookie(key, on ? [...list.filter((v) => v !== value), value] : list.filter((v) => v !== value));
  return on;
}
