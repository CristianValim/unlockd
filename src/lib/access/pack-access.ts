import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { isAccessActive } from "./duration";

export type PackAccess =
  | { granted: false; userId: string | null }
  | { granted: true; userId: string; isOwner: boolean; expiresAt: Date | null };

/** Access check for the signed-in user (owner, or a paid purchase that has not expired). */
export async function getPackAccess(supabase: SupabaseClient, packId: string): Promise<PackAccess> {
  const { data: auth } = await supabase.auth.getUser();
  const user = auth.user;
  if (!user) return { granted: false, userId: null };

  const { data: pack } = await supabase.from("packs").select("creator_id").eq("id", packId).maybeSingle();
  if (pack?.creator_id === user.id) {
    return { granted: true, userId: user.id, isOwner: true, expiresAt: null };
  }

  const { data: purchases } = await supabase
    .from("purchases")
    .select("status, access_expires_at")
    .eq("pack_id", packId)
    .eq("buyer_id", user.id)
    .eq("status", "paid");

  const active = (purchases ?? []).filter((p) => isAccessActive(p));
  if (active.length === 0) return { granted: false, userId: user.id };

  // Unlimited wins; otherwise the latest expiry.
  if (active.some((p) => p.access_expires_at === null)) {
    return { granted: true, userId: user.id, isOwner: false, expiresAt: null };
  }
  const latest = Math.max(...active.map((p) => new Date(p.access_expires_at!).getTime()));
  return { granted: true, userId: user.id, isOwner: false, expiresAt: new Date(latest) };
}
