"use server";

import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";

/** Opens (or creates) a conversation with any other account. Blocks and rate limits are enforced by RLS and triggers. */
export async function startConversation(formData: FormData) {
  const otherId = String(formData.get("user_id"));
  const handle = String(formData.get("handle"));
  const { supabase, user } = await requireUser(`/u/${handle}`);
  if (otherId === user.id) redirect(`/u/${handle}`);

  const { data: existing } = await supabase
    .from("conversations")
    .select("id")
    .or(`and(user_a.eq.${user.id},user_b.eq.${otherId}),and(user_a.eq.${otherId},user_b.eq.${user.id})`)
    .maybeSingle();
  if (existing) redirect(`/messages/${existing.id}`);

  const { data, error } = await supabase
    .from("conversations")
    .insert({ user_a: user.id, user_b: otherId })
    .select("id")
    .single();
  if (error) redirect(`/u/${handle}?error=${error.message.includes("rate_limited") ? "rate" : "chat"}`);
  redirect(`/messages/${data.id}`);
}
