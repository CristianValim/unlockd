"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireCreator } from "@/lib/creator";

const Focus = z.object({
  target: z.enum(["pack", "service"]),
  id: z.string().uuid(),
  x: z.number().int().min(0).max(100),
  y: z.number().int().min(0).max(100),
});

/** Saves which part of the thumbnail stays visible when cards crop it. */
export async function setThumbnailFocus(input: { target: "pack" | "service"; id: string; x: number; y: number }): Promise<{ ok: boolean }> {
  const parsed = Focus.safeParse(input);
  if (!parsed.success) return { ok: false };
  const { supabase, creator } = await requireCreator();
  const { target, id, x, y } = parsed.data;
  const { error } = await supabase
    .from(target === "pack" ? "packs" : "services")
    .update({ thumb_x: x, thumb_y: y })
    .eq("id", id)
    .eq("creator_id", creator.id);
  if (error) return { ok: false };
  revalidatePath("/", "layout");
  return { ok: true };
}
