"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireCreator } from "@/lib/creator";
import type { FormState } from "@/app/(auth)/actions";

const Post = z.object({
  body: z.string().trim().min(1, "Write something").max(5000),
  visibility: z.enum(["public", "buyers"]),
  pack_id: z.union([z.uuid(), z.literal("")]),
});

export async function createPost(_prev: FormState, formData: FormData): Promise<FormState> {
  const { supabase, creator } = await requireCreator("/studio/posts");
  const parsed = Post.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Invalid input" };
  const { error } = await supabase.from("posts").insert({
    creator_id: creator.id,
    author_id: creator.id,
    body: parsed.data.body,
    visibility: parsed.data.visibility,
    pack_id: parsed.data.pack_id || null,
  });
  if (error) return { error: error.message.includes("rate_limited") ? "You've posted a lot in the last hour. Try again later." : "Could not publish the post" };
  revalidatePath("/studio/posts");
  return { message: "Posted" };
}

export async function deletePost(formData: FormData) {
  const { supabase } = await requireCreator("/studio/posts");
  await supabase.from("posts").delete().eq("id", String(formData.get("post_id")));
  revalidatePath("/studio/posts");
}
