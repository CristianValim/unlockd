import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";
import { getObjectBytes, putObject, signedDownloadUrl } from "@/lib/storage/signed-urls";

export type ItemWithUrl = {
  id: string;
  kind: "image" | "video" | "audio" | "file";
  mime_type: string | null;
  url: string;
  /** Blurred stand-in shown before purchase; the original is not sent. */
  locked?: boolean;
};

/** Makes and stores a small, heavily blurred JPEG of an image. Returns its key. */
async function makeBlur(itemId: string, storageKey: string): Promise<string> {
  const sharp = (await import("sharp")).default;
  const original = await getObjectBytes(storageKey);
  // Shrinking to 48 px wide throws away the detail for good; the blur hides the pixels.
  const blurred = await sharp(original, { failOn: "none" })
    .rotate()
    .resize({ width: 48, withoutEnlargement: true })
    .blur(4)
    .resize({ width: 480 })
    .blur(18)
    .jpeg({ quality: 60 })
    .toBuffer();
  const key = `${storageKey}.blur.jpg`;
  await putObject(key, blurred, "image/jpeg");
  await createAdminClient().from("pack_items").update({ blur_key: key }).eq("id", itemId);
  return key;
}

/**
 * What someone who hasn't bought a published pack sees: every scanned image as a
 * blurred copy made on the server, plus a count of the videos and other files.
 */
export async function getLockedPreview(packId: string): Promise<{ images: ItemWithUrl[]; others: number }> {
  const db = createAdminClient();
  const { data: pack } = await db.from("packs").select("status").eq("id", packId).maybeSingle();
  if (pack?.status !== "published") return { images: [], others: 0 };
  const { data: items } = await db
    .from("pack_items")
    .select("id, kind, mime_type, storage_key, blur_key")
    .eq("pack_id", packId)
    .eq("csam_scan_status", "clean")
    .order("position");
  const list = items ?? [];
  const images = (
    await Promise.all(
      list
        .filter((i) => i.kind === "image")
        .map(async (i): Promise<ItemWithUrl | null> => {
          try {
            const key = i.blur_key ?? (await makeBlur(i.id, i.storage_key));
            return { id: i.id, kind: "image", mime_type: "image/jpeg", url: await signedDownloadUrl(key), locked: true };
          } catch {
            return null;
          }
        }),
    )
  ).filter((x): x is ItemWithUrl => x !== null);
  return { images, others: list.filter((i) => i.kind !== "image").length };
}
