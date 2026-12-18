import "server-only";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";

export type Creator = {
  id: string;
  handle: string;
  bio: string | null;
  tags: string[] | null;
  kyc_status: "none" | "pending" | "verified" | "rejected";
};

const COLUMNS = "id, handle, bio, tags, kyc_status";

/**
 * Signed-in account with its studio workspace. Anyone can sell: the workspace
 * (creators row) is opened on first visit, and the account only shows as a creator
 * once it publishes a pack or service (a database trigger sets the role).
 */
export async function requireCreator(next = "/studio") {
  const ctx = await requireUser(next);
  const { data: existing } = await ctx.supabase.from("creators").select(COLUMNS).eq("id", ctx.user.id).maybeSingle<Creator>();
  if (existing) return { ...ctx, creator: existing };

  // Workspace rows are server-controlled (no client insert policy). The handle is
  // copied from the username by a trigger; it is passed here only because the column
  // is required.
  const { data: me } = await ctx.supabase.from("public_profiles").select("handle").eq("id", ctx.user.id).maybeSingle();
  const db = createAdminClient();
  const { data: created, error } = await db
    .from("creators")
    .upsert({ id: ctx.user.id, handle: me?.handle as string }, { onConflict: "id", ignoreDuplicates: true })
    .select(COLUMNS)
    .maybeSingle<Creator>();
  if (created) return { ...ctx, creator: created };
  const { data: again } = await ctx.supabase.from("creators").select(COLUMNS).eq("id", ctx.user.id).maybeSingle<Creator>();
  if (!again) {
    console.error("Could not open studio workspace", error);
    redirect("/account?studio=unavailable");
  }
  return { ...ctx, creator: again };
}
