import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";
import { signedDownloadUrl } from "@/lib/storage/signed-urls";

export type ItemWithUrl = { id: string; kind: "image" | "video" | "audio" | "file"; mime_type: string | null; url: string };

/** Preview items of a published pack, visible to everyone. */
export async function getPreviewItems(packId: string): Promise<ItemWithUrl[]> {
  const db = createAdminClient();
  const { data: pack } = await db.from("packs").select("status").eq("id", packId).maybeSingle();
  if (pack?.status !== "published") return [];
  const { data: items } = await db
    .from("pack_items")
    .select("id, kind, mime_type, storage_key")
    .eq("pack_id", packId)
    .eq("is_preview", true)
    .eq("csam_scan_status", "clean")
    .order("position");
  return Promise.all(
    (items ?? []).map(async (i) => ({ id: i.id, kind: i.kind, mime_type: i.mime_type, url: await signedDownloadUrl(i.storage_key) })),
  );
}
