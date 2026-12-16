import "server-only";
import { createHash } from "node:crypto";
import { createAdminClient } from "@/lib/supabase/admin";

export const IMMEDIATE_ACCESS_TEXT_VERSION = "2026-12-draft";
// Draft wording: must be validated by a lawyer before launch.
export const IMMEDIATE_ACCESS_TEXT =
  "I request immediate access to the digital content and acknowledge that I lose my right of withdrawal once access is granted.";

/** Records the checkout consent in the append-only log and returns its id. */
export async function recordImmediateAccessConsent(
  userId: string,
  req: Request,
): Promise<string> {
  const { data, error } = await createAdminClient()
    .from("consents")
    .insert({
      user_id: userId,
      kind: "immediate_access_waiver",
      document_version: IMMEDIATE_ACCESS_TEXT_VERSION,
      text_hash: createHash("sha256").update(IMMEDIATE_ACCESS_TEXT).digest("hex"),
      ip: req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? null,
      user_agent: req.headers.get("user-agent"),
    })
    .select("id")
    .single();
  if (error) throw error;
  return data.id;
}
