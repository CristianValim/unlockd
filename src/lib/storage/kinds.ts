export type ItemKind = "image" | "video" | "audio" | "file";

const FILE_TYPES = new Set(["application/pdf", "application/zip"]);

/** Allowed upload types and the item kind they map to. */
export function kindForContentType(contentType: string): ItemKind | null {
  if (/^image\/(jpeg|png|webp|gif|avif)$/.test(contentType)) return "image";
  if (/^video\/(mp4|webm|quicktime)$/.test(contentType)) return "video";
  if (/^audio\/(mpeg|mp4|ogg|wav|webm|aac)$/.test(contentType)) return "audio";
  if (FILE_TYPES.has(contentType)) return "file";
  return null;
}

export const ACCEPT_ATTR = "image/jpeg,image/png,image/webp,image/gif,image/avif,video/mp4,video/webm,video/quicktime,audio/*,application/pdf,application/zip";
