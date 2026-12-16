"use server";

import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";

/** Opens (or creates) the buyer's conversation with a creator they have bought from. */
export async function startConversation(formData: FormData) {
  const creatorId = String(formData.get("creator_id"));
  const handle = String(formData.get("handle"));
  const { supabase, user } = await requireUser(`/u/${handle}`);

  const { data: existing } = await supabase
    .from("conversations")
    .select("id")
    .eq("creator_id", creatorId)
    .eq("buyer_id", user.id)
    .maybeSingle();
  if (existing) redirect(`/messages/${existing.id}`);

  // RLS only allows this with active access to one of the creator's packs.
  const { data, error } = await supabase
    .from("conversations")
    .insert({ creator_id: creatorId, buyer_id: user.id })
    .select("id")
    .single();
  if (error) redirect(`/u/${handle}?error=chat`);
  redirect(`/messages/${data.id}`);
}
