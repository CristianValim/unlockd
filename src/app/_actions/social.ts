"use server";

import { revalidatePath } from "next/cache";
import { addComment, addPost, type Comment } from "@/lib/data";
import { readPref } from "@/lib/data/prefs";

export type ComposeState = { error?: string; ok?: boolean };

export async function createPost(_prev: ComposeState, formData: FormData): Promise<ComposeState> {
  const body = String(formData.get("body") ?? "").trim();
  if (!body) return { error: "Write something first." };
  if (body.length > 2000) return { error: "Posts can be up to 2,000 characters." };
  const res = await addPost({ body, adult: formData.get("adult") === "on" });
  if (!res.ok) return { error: res.error };
  revalidatePath("/", "layout");
  return { ok: true };
}

export async function postComment(postId: string, authorHandle: string, body: string): Promise<{ comment?: Comment; error?: string }> {
  const text = body.trim();
  if (!text) return { error: "Write a comment first." };
  if (text.length > 1000) return { error: "Comments can be up to 1,000 characters." };
  if ((await readPref("blocked")).includes(authorHandle)) return { error: "You blocked this person, so you can't comment here." };
  const res = await addComment(postId, text);
  if (!res.ok) return { error: res.error };
  revalidatePath("/", "layout");
  return { comment: res.value };
}
