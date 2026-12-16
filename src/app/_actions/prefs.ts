"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { togglePref } from "@/lib/data/prefs";

const HANDLE = /^[a-z0-9_]{3,30}$/;
const ID = /^[a-z0-9-]{3,64}$/;

export async function toggleFollow(handle: string): Promise<boolean> {
  if (!HANDLE.test(handle)) return false;
  const on = await togglePref("following", handle);
  revalidatePath("/", "layout");
  return on;
}

export async function toggleSave(postId: string): Promise<boolean> {
  if (!ID.test(postId)) return false;
  const on = await togglePref("saved", postId);
  revalidatePath("/saved");
  return on;
}

export async function toggleBlock(handle: string): Promise<boolean> {
  if (!HANDLE.test(handle)) return false;
  const on = await togglePref("blocked", handle);
  revalidatePath("/", "layout");
  return on;
}

/** Records the visitor's 18+ confirmation for a year. */
export async function confirmAdult() {
  const store = await cookies();
  store.set("ul_adult", "1", { path: "/", sameSite: "lax", httpOnly: true, maxAge: 60 * 60 * 24 * 365 });
  revalidatePath("/", "layout");
}
