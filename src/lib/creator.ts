import "server-only";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";

export type Creator = {
  id: string;
  handle: string;
  bio: string | null;
  tags: string[] | null;
  kyc_status: "none" | "pending" | "verified" | "rejected";
};

/** Signed-in creator, or a redirect to the account page to become one. */
export async function requireCreator(next = "/studio") {
  const ctx = await requireUser(next);
  const { data: creator } = await ctx.supabase
    .from("creators")
    .select("id, handle, bio, tags, kyc_status")
    .eq("id", ctx.user.id)
    .maybeSingle<Creator>();
  if (!creator) redirect("/account");
  return { ...ctx, creator };
}
