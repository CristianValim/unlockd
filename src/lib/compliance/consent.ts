import "server-only";
import { createHash } from "node:crypto";
import { createAdminClient } from "@/lib/supabase/admin";

// Draft wording: every text below must be validated by a lawyer before launch.
export const CONSENT_TEXTS = {
  terms: {
    version: "2026-12-draft",
    text: "I have read and accept the Terms of Service and the Privacy Policy.",
  },
  age_declaration: {
    version: "2026-12-draft",
    text: "I confirm that I am at least 18 years old and that viewing adult content is legal where I live.",
  },
  immediate_access_waiver: {
    version: "2026-12-draft",
    text: "I request immediate access to the digital content and acknowledge that I lose my right of withdrawal once access is granted.",
  },
  service_performance_waiver: {
    version: "2026-12-draft",
    text: "I ask the creator to start on this service right away and acknowledge that I lose my right of withdrawal once it has been fully delivered.",
  },
} as const;

export type ConsentKind = keyof typeof CONSENT_TEXTS;

/** Kept for existing imports. */
export const IMMEDIATE_ACCESS_TEXT = CONSENT_TEXTS.immediate_access_waiver.text;
export const IMMEDIATE_ACCESS_TEXT_VERSION = CONSENT_TEXTS.immediate_access_waiver.version;

/** Records a consent in the append-only log and returns its id. */
export async function recordConsent(userId: string, kind: ConsentKind, headers: Headers): Promise<string> {
  const { version, text } = CONSENT_TEXTS[kind];
  const { data, error } = await createAdminClient()
    .from("consents")
    .insert({
      user_id: userId,
      kind,
      document_version: version,
      text_hash: createHash("sha256").update(text).digest("hex"),
      ip: headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? null,
      user_agent: headers.get("user-agent"),
    })
    .select("id")
    .single();
  if (error) throw error;
  return data.id;
}

export function recordImmediateAccessConsent(userId: string, req: Request): Promise<string> {
  return recordConsent(userId, "immediate_access_waiver", req.headers);
}
