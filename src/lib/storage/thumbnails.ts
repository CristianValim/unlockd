import "server-only";
import { signedDownloadUrl } from "./signed-urls";

export type ThumbnailScan = "none" | "pending" | "clean" | "flagged";

/** Signed URL for a thumbnail that passed the safety scan, or null (no thumbnail, not scanned, or storage not configured). */
export async function thumbnailUrl(key: string | null | undefined, scan: ThumbnailScan | string | null | undefined): Promise<string | null> {
  if (!key || scan !== "clean") return null;
  try {
    return await signedDownloadUrl(key);
  } catch {
    return null;
  }
}

export const THUMBNAIL_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif"];
export const THUMBNAIL_MAX_BYTES = 10 * 1024 * 1024;
