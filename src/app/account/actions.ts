"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { startAgeVerification } from "@/lib/compliance/age-verification";
import type { FormState } from "@/app/(auth)/actions";

const ProfileFields = z.object({
  display_name: z.string().trim().min(1, "Display name must be 1 to 50 characters").max(50, "Display name must be 1 to 50 characters"),
  handle: z.string().trim().toLowerCase().regex(/^[a-z0-9_]{3,30}$/, "Username: 3 to 30 lowercase letters, digits or _"),
});

export async function updateProfile(_prev: FormState, formData: FormData): Promise<FormState> {
  const { supabase, user, profile } = await requireUser("/account");
  const parsed = ProfileFields.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Invalid input" };
  const { error } = await supabase.from("profiles").update({ display_name: parsed.data.display_name }).eq("id", user.id);
  if (error) return { error: "Could not save" };
  // Creators keep their handle on the creators row (a trigger copies it to profiles).
  const { error: handleError } =
    profile.role === "buyer"
      ? await supabase.from("profiles").update({ handle: parsed.data.handle }).eq("id", user.id)
      : await supabase.from("creators").update({ handle: parsed.data.handle }).eq("id", user.id);
  if (handleError) return { error: handleError.code === "23505" ? "That username is taken" : "Could not save the username" };
  revalidatePath("/", "layout");
  return { message: "Saved" };
}

export async function verifyAge() {
  const { user } = await requireUser("/account");
  let target: string;
  try {
    target = (await startAgeVerification(user.id)).redirectUrl;
  } catch {
    target = "/account?age=unavailable";
  }
  redirect(target);
}

const BecomeCreator = z.object({
  handle: z.string().trim().toLowerCase().regex(/^[a-z0-9_]{3,30}$/, "Handle: 3 to 30 lowercase letters, digits or _"),
  bio: z.string().trim().max(500).optional(),
});

export async function becomeCreator(_prev: FormState, formData: FormData): Promise<FormState> {
  const { user, profile } = await requireUser("/account");
  if (profile.role !== "buyer") redirect("/studio");
  const parsed = BecomeCreator.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Invalid input" };

  // Role and creator rows are server-controlled (no client insert policy).
  const db = createAdminClient();
  const { error } = await db.from("creators").insert({ id: user.id, handle: parsed.data.handle, bio: parsed.data.bio || null });
  if (error) return { error: error.code === "23505" ? "That handle is taken" : "Could not create creator profile" };
  await db.from("profiles").update({ role: "creator" }).eq("id", user.id);
  redirect("/studio");
}
