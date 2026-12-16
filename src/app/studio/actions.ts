"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireCreator } from "@/lib/creator";
import { startCreatorKyc } from "@/lib/compliance/kyc";
import { parseAccessDays } from "@/lib/access/duration";
import { parsePriceToCents } from "@/lib/money";
import { deleteObject } from "@/lib/storage/signed-urls";
import type { FormState } from "@/app/(auth)/actions";
import { categories } from "@/lib/data/categories";

export async function verifyIdentity() {
  const { creator } = await requireCreator();
  let target: string;
  try {
    target = (await startCreatorKyc(creator.id)).redirectUrl;
  } catch {
    target = "/studio?kyc=unavailable";
  }
  redirect(target);
}

const CreatorProfile = z.object({
  handle: z.string().trim().toLowerCase().regex(/^[a-z0-9_]{3,30}$/, "Handle: 3 to 30 lowercase letters, digits or _"),
  bio: z.string().trim().max(500),
  tags: z.array(z.enum(categories as [string, ...string[]])).max(5, "Pick up to 5 categories"),
});

export async function updateCreatorProfile(_prev: FormState, formData: FormData): Promise<FormState> {
  const { supabase, creator } = await requireCreator();
  const parsed = CreatorProfile.safeParse({
    handle: formData.get("handle"),
    bio: formData.get("bio") ?? "",
    tags: formData.getAll("tags"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Invalid input" };
  const { error } = await supabase
    .from("creators")
    .update({ handle: parsed.data.handle, bio: parsed.data.bio || null, tags: parsed.data.tags })
    .eq("id", creator.id);
  if (error) return { error: error.code === "23505" ? "That handle is taken" : "Could not save" };
  revalidatePath("/studio");
  return { message: "Saved" };
}

const PackFields = z.object({
  title: z.string().trim().min(1, "Title is required").max(120),
  description: z.string().trim().max(5000),
  price: z.string(),
  access_mode: z.enum(["unlimited", "days"]),
  access_days: z.string().optional(),
});

function readPack(formData: FormData) {
  const parsed = PackFields.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Invalid input" } as const;
  const price_cents = parsePriceToCents(parsed.data.price);
  if (price_cents === undefined || price_cents < 100) return { error: "Price must be at least €1.00" } as const;
  const access_days = parsed.data.access_mode === "unlimited" ? null : parseAccessDays(parsed.data.access_days);
  if (access_days === undefined || (parsed.data.access_mode === "days" && access_days === null)) {
    return { error: "Access days must be a whole number from 1 to 3650" } as const;
  }
  return {
    values: {
      title: parsed.data.title,
      description: parsed.data.description || null,
      price_cents,
      access_days,
    },
  } as const;
}

export async function createPack(_prev: FormState, formData: FormData): Promise<FormState> {
  const { supabase, creator } = await requireCreator("/studio/packs/new");
  const result = readPack(formData);
  if ("error" in result) return { error: result.error };
  const { data, error } = await supabase
    .from("packs")
    .insert({ ...result.values, creator_id: creator.id, status: "draft" })
    .select("id")
    .single();
  if (error) return { error: "Could not create pack" };
  redirect(`/studio/packs/${data.id}`);
}

export async function updatePack(_prev: FormState, formData: FormData): Promise<FormState> {
  const packId = String(formData.get("pack_id"));
  const { supabase } = await requireCreator(`/studio/packs/${packId}`);
  const result = readPack(formData);
  if ("error" in result) return { error: result.error };
  // Changing access_days only applies to new purchases: each purchase keeps its own snapshot.
  const { error } = await supabase.from("packs").update(result.values).eq("id", packId);
  if (error) return { error: "Could not save" };
  revalidatePath(`/studio/packs/${packId}`);
  return { message: "Saved" };
}

export async function setPackStatus(formData: FormData) {
  const packId = String(formData.get("pack_id"));
  const status = formData.get("status") === "published" ? "published" : "draft";
  const { supabase, creator } = await requireCreator(`/studio/packs/${packId}`);
  if (status === "published" && creator.kyc_status !== "verified") redirect(`/studio/packs/${packId}?error=kyc`);
  if (status === "published") {
    const { count } = await supabase
      .from("pack_items")
      .select("id", { count: "exact", head: true })
      .eq("pack_id", packId)
      .eq("csam_scan_status", "clean");
    if (!count) redirect(`/studio/packs/${packId}?error=empty`);
  }
  await supabase.from("packs").update({ status }).eq("id", packId);
  revalidatePath(`/studio/packs/${packId}`);
  redirect(`/studio/packs/${packId}`);
}

export async function deletePack(formData: FormData) {
  const packId = String(formData.get("pack_id"));
  const { supabase } = await requireCreator();
  const { data: items } = await supabase.from("pack_items").select("storage_key").eq("pack_id", packId);
  // RLS only allows deleting drafts.
  const { error, count } = await supabase.from("packs").delete({ count: "exact" }).eq("id", packId);
  if (!error && count) await Promise.allSettled((items ?? []).map((i) => deleteObject(i.storage_key)));
  redirect("/studio");
}

export async function toggleItemPreview(formData: FormData) {
  const packId = String(formData.get("pack_id"));
  const itemId = String(formData.get("item_id"));
  const { supabase } = await requireCreator();
  await supabase
    .from("pack_items")
    .update({ is_preview: formData.get("is_preview") === "true" })
    .eq("id", itemId)
    .eq("pack_id", packId);
  revalidatePath(`/studio/packs/${packId}`);
}

export async function deleteItem(formData: FormData) {
  const packId = String(formData.get("pack_id"));
  const itemId = String(formData.get("item_id"));
  const { supabase } = await requireCreator();
  const { data: item } = await supabase
    .from("pack_items")
    .delete()
    .eq("id", itemId)
    .eq("pack_id", packId)
    .select("storage_key")
    .maybeSingle();
  if (item) await deleteObject(item.storage_key).catch(() => undefined);
  revalidatePath(`/studio/packs/${packId}`);
}
