import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";
import { devAutoVerifyEnabled } from "./dev-stub";

/**
 * STUB: submit an uploaded item to a CSAM hash-matching / classification service. Items stay
 * 'pending' (never served) until the provider's callback marks them 'clean' or 'flagged'.
 * Flagged content must be preserved and reported as required by law.
 */
export async function submitForScan(itemId: string, _storageKey: string): Promise<void> {
  if (devAutoVerifyEnabled()) {
    await createAdminClient().from("pack_items").update({ csam_scan_status: "clean" }).eq("id", itemId);
    return;
  }
  console.warn(`CSAM scan provider not configured; item ${itemId} stays pending`);
}

/** STUB: same as submitForScan, for a pack or service thumbnail. Shown only once 'clean'. */
export async function submitThumbnailForScan(table: "packs" | "services", id: string, _storageKey: string): Promise<void> {
  if (devAutoVerifyEnabled()) {
    await createAdminClient().from(table).update({ thumbnail_scan: "clean" }).eq("id", id);
    return;
  }
  console.warn(`CSAM scan provider not configured; thumbnail of ${table} ${id} stays pending`);
}
