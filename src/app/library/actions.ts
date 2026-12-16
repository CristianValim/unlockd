"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireUser } from "@/lib/auth";
import type { FormState } from "@/app/(auth)/actions";

const Feedback = z.object({
  purchase_id: z.string().uuid(),
  rating: z.coerce.number().int().min(1, "Pick a rating from 1 to 5 stars").max(5),
  body: z.string().trim().max(1000, "Keep it under 1000 characters"),
});

export async function leaveFeedback(_prev: FormState, formData: FormData): Promise<FormState> {
  const { supabase } = await requireUser("/library");
  const parsed = Feedback.safeParse({
    purchase_id: formData.get("purchase_id"),
    rating: formData.get("rating") ?? 0,
    body: formData.get("body") ?? "",
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Invalid input" };
  const { error } = await supabase.from("feedback").insert(parsed.data);
  if (error) {
    return { error: error.code === "23505" ? "You already reviewed this purchase." : "Couldn't save your feedback. Try again." };
  }
  revalidatePath("/library");
  return { message: "Thanks. Your feedback is on the creator's profile." };
}
