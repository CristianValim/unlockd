import "server-only";
import { DeleteObjectCommand, GetObjectCommand, HeadObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { requireEnv } from "@/lib/env";

let client: S3Client | undefined;

function s3() {
  client ??= new S3Client({
    endpoint: requireEnv("STORAGE_ENDPOINT"),
    region: process.env.STORAGE_REGION ?? "auto",
    credentials: {
      accessKeyId: requireEnv("STORAGE_ACCESS_KEY_ID"),
      secretAccessKey: requireEnv("STORAGE_SECRET_ACCESS_KEY"),
    },
  });
  return client;
}

/**
 * Short-lived download URL for an object in the private bucket. When the caller's access
 * expires sooner than the default TTL, the URL expires with it.
 */
export function signedDownloadUrl(storageKey: string, accessExpiresAt: Date | null = null): Promise<string> {
  let ttl = Number(process.env.SIGNED_URL_TTL_SECONDS ?? 300);
  if (accessExpiresAt) {
    const remaining = Math.floor((accessExpiresAt.getTime() - Date.now()) / 1000);
    ttl = Math.max(1, Math.min(ttl, remaining));
  }
  return getSignedUrl(
    s3(),
    new GetObjectCommand({ Bucket: requireEnv("STORAGE_BUCKET"), Key: storageKey }),
    { expiresIn: ttl },
  );
}

/** Short-lived URL the creator's browser uses to upload one object directly. */
export function signedUploadUrl(storageKey: string, contentType: string): Promise<string> {
  return getSignedUrl(
    s3(),
    new PutObjectCommand({ Bucket: requireEnv("STORAGE_BUCKET"), Key: storageKey, ContentType: contentType }),
    { expiresIn: 600 },
  );
}

/** Size and type of an uploaded object, or null if it does not exist. */
export async function headObject(storageKey: string): Promise<{ size: number; contentType?: string } | null> {
  try {
    const res = await s3().send(new HeadObjectCommand({ Bucket: requireEnv("STORAGE_BUCKET"), Key: storageKey }));
    return { size: res.ContentLength ?? 0, contentType: res.ContentType };
  } catch {
    return null;
  }
}

export async function deleteObject(storageKey: string): Promise<void> {
  await s3().send(new DeleteObjectCommand({ Bucket: requireEnv("STORAGE_BUCKET"), Key: storageKey }));
}
