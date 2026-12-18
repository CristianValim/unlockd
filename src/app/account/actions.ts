"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { startAgeVerification } from "@/lib/compliance/age-verification";
import type { FormState } from "@/app/(auth)/actions";

const ProfileFields = z.object({
  display_name: z.string().trim().min(1, "Add a display name (up to 50 characters)").max(50, "Display names can be up to 50 characters"),
  handle: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9_]{3,30}$/, "Usernames are 3 to 30 characters: lowercase letters, numbers or _"),
});

/** One name and one username for every account, buyer or creator. */
export async function updateProfile(_prev: FormState, formData: FormData): Promise<FormState> {
  const { supabase, user } = await requireUser("/account");
  const parsed = ProfileFields.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Check the fields and try again" };
  const { error } = await supabase
    .from("profiles")
    .update({ display_name: parsed.data.display_name, handle: parsed.data.handle })
    .eq("id", user.id);
  if (error) {
    if (error.code === "23505") return { error: `@${parsed.data.handle} is taken. Try another username.` };
    return { error: "Couldn't save your profile. Try again in a moment." };
  }
  revalidatePath("/", "layout");
  return { message: "Profile saved" };
}

/** Read receipts work both ways: with them off you don't show "Seen" and don't see it either. */
export async function setReadReceipts(formData: FormData) {
  const { supabase, user } = await requireUser("/account");
  await supabase.from("profiles").update({ read_receipts: formData.get("on") === "1" }).eq("id", user.id);
  revalidatePath("/account");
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
