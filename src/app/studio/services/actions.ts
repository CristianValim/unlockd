"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireCreator } from "@/lib/creator";
import { parsePriceToCents } from "@/lib/money";
import { deleteObject } from "@/lib/storage/signed-urls";
import type { FormState } from "@/app/(auth)/actions";

const Fields = z.object({
  title: z.string().trim().min(1, "Title is required").max(120),
  description: z.string().trim().max(5000),
  price: z.string(),
  delivery: z.string().trim().max(80),
});

function readService(formData: FormData) {
  const parsed = Fields.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Invalid input" } as const;
  const price_cents = parsePriceToCents(parsed.data.price);
  if (price_cents === undefined || price_cents < 100) return { error: "Price must be at least €1.00" } as const;
  return {
    values: {
      title: parsed.data.title,
      description: parsed.data.description || null,
      price_cents,
      delivery: parsed.data.delivery || null,
    },
  } as const;
}

export async function createService(_prev: FormState, formData: FormData): Promise<FormState> {
  const { supabase, creator } = await requireCreator("/studio/services/new");
  const result = readService(formData);
  if ("error" in result) return { error: result.error };
  const { data, error } = await supabase
    .from("services")
    .insert({ ...result.values, creator_id: creator.id, status: "draft" })
    .select("id")
    .single();
  if (error) return { error: "Could not create the service" };
  redirect(`/studio/services/${data.id}`);
}

export async function updateService(_prev: FormState, formData: FormData): Promise<FormState> {
  const id = String(formData.get("service_id"));
  const { supabase } = await requireCreator(`/studio/services/${id}`);
  const result = readService(formData);
  if ("error" in result) return { error: result.error };
  const { error } = await supabase.from("services").update(result.values).eq("id", id);
  if (error) return { error: "Could not save" };
  revalidatePath(`/studio/services/${id}`);
  return { message: "Saved" };
}

export async function setServiceStatus(formData: FormData) {
  const id = String(formData.get("service_id"));
  const status = formData.get("status") === "published" ? "published" : "draft";
  const { supabase, creator } = await requireCreator(`/studio/services/${id}`);
  if (status === "published" && creator.kyc_status !== "verified") redirect(`/studio/services/${id}?error=kyc`);
  await supabase.from("services").update({ status }).eq("id", id);
  revalidatePath(`/studio/services/${id}`);
  redirect(`/studio/services/${id}`);
}

export async function deleteService(formData: FormData) {
  const id = String(formData.get("service_id"));
  const { supabase } = await requireCreator();
  // RLS only allows deleting drafts; purchases keep sold services from being deleted.
  const { data, error } = await supabase.from("services").delete().eq("id", id).select("thumbnail_key").maybeSingle();
  if (error || !data) redirect(`/studio/services/${id}?error=delete`);
  if (data.thumbnail_key) await deleteObject(data.thumbnail_key).catch(() => undefined);
  redirect("/studio");
}

export async function markDelivered(formData: FormData) {
  const purchaseId = String(formData.get("purchase_id"));
  const { supabase } = await requireCreator();
  await supabase.rpc("mark_service_delivered", { p_purchase: purchaseId });
  revalidatePath("/studio");
}
