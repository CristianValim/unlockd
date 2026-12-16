"use server";

import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import type { FormState } from "@/app/(auth)/actions";

const Report = z.object({
  url: z.string().trim().min(1).max(500),
  reason: z.enum(["illegal", "minor", "non_consensual", "copyright", "other"]),
  explanation: z.string().trim().min(10, "Please explain in at least 10 characters").max(5000),
  email: z.union([z.email(), z.literal("")]),
});

const UUID = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i;

/** DSA notice-and-action intake. Review workflow and statements of reasons are still to be built. */
export async function submitReport(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = Report.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Invalid input" };
  const { user } = await getCurrentUser();
  const packId = parsed.data.url.match(/\/p\/([^/?#]+)/)?.[1];

  const { error } = await createAdminClient().from("reports").insert({
    reporter_id: user?.id ?? null,
    reporter_email: parsed.data.email || user?.email || null,
    pack_id: packId && UUID.test(packId) ? packId : null,
    reason: parsed.data.reason,
    explanation: `${parsed.data.url}\n\n${parsed.data.explanation}`,
  });
  if (error) return { error: "Could not send the report. Please try again." };
  return { message: "Thank you. Your report was received and will be reviewed." };
}
