import "server-only";
import { cookies } from "next/headers";
import { followingHandles } from "./mock";

/**
 * Follows, saved posts and blocks are kept in cookies while there are no tables
 * for them. Swap these readers for Supabase queries when the tables exist.
 */

export const PREF_COOKIES = {
  following: "ul_following",
  saved: "ul_saved",
  blocked: "ul_blocked",
} as const;

export type PrefKey = keyof typeof PREF_COOKIES;

function parse(value: string | undefined): string[] {
  return value ? value.split(",").filter(Boolean) : [];
}

export async function readPref(key: PrefKey): Promise<string[]> {
  const store = await cookies();
  const raw = store.get(PREF_COOKIES[key])?.value;
  if (raw === undefined && key === "following") return [...followingHandles];
  return parse(raw);
}

export async function togglePref(key: PrefKey, value: string): Promise<boolean> {
  const list = await readPref(key);
  const on = !list.includes(value);
  const next = on ? [...list, value] : list.filter((v) => v !== value);
  const store = await cookies();
  store.set(PREF_COOKIES[key], next.slice(-200).join(","), {
    path: "/",
    sameSite: "lax",
    httpOnly: true,
    maxAge: 60 * 60 * 24 * 365,
  });
  return on;
}
