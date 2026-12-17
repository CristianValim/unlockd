import "server-only";
import { DeleteObjectCommand, GetObjectCommand, HeadObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { requireEnv } from "@/lib/env";
import { createAdminClient } from "@/lib/supabase/admin";

/**
 * Where files live. Production uses the private S3-compatible bucket (STORAGE_*).
 * In development, when STORAGE_* is not set, a private Supabase Storage bucket
 * stands in so uploads can be tested without setting up R2 or B2.
 */
const DEV_BUCKET = "dev-content";
function useDevStorage(): boolean {
  return !process.env.STORAGE_ENDPOINT && process.env.NODE_ENV !== "production";
}

let devBucketReady: Promise<void> | undefined;
function devStorage() {
  const admin = createAdminClient();
  devBucketReady ??= (async () => {
    const { error } = await admin.storage.getBucket(DEV_BUCKET);
    if (error) {
      const created = await admin.storage.createBucket(DEV_BUCKET, { public: false });
      if (created.error && !/exists/i.test(created.error.message)) {
        devBucketReady = undefined;
        throw created.error;
      }
    }
  })();
  return devBucketReady.then(() => admin.storage.from(DEV_BUCKET));
}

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
  if (useDevStorage()) {
    return devStorage().then(async (b) => {
      const { data, error } = await b.createSignedUrl(storageKey, ttl);
      if (error) throw error;
      return data.signedUrl;
    });
  }
  return getSignedUrl(
    s3(),
    new GetObjectCommand({ Bucket: requireEnv("STORAGE_BUCKET"), Key: storageKey }),
    { expiresIn: ttl },
  );
}

/** Short-lived URL the creator's browser uses to upload one object directly. */
export async function signedUploadUrl(storageKey: string, contentType: string): Promise<string> {
  if (useDevStorage()) {
    const { data, error } = await (await devStorage()).createSignedUploadUrl(storageKey);
    if (error) throw error;
    return data.signedUrl;
  }
  return getSignedUrl(
    s3(),
    new PutObjectCommand({ Bucket: requireEnv("STORAGE_BUCKET"), Key: storageKey, ContentType: contentType }),
    { expiresIn: 600 },
  );
}

/** Size and type of an uploaded object, or null if it does not exist. */
export async function headObject(storageKey: string): Promise<{ size: number; contentType?: string } | null> {
  try {
    if (useDevStorage()) {
      const { data, error } = await (await devStorage()).info(storageKey);
      if (error || !data) return null;
      return { size: data.size ?? 0, contentType: data.contentType };
    }
    const res = await s3().send(new HeadObjectCommand({ Bucket: requireEnv("STORAGE_BUCKET"), Key: storageKey }));
    return { size: res.ContentLength ?? 0, contentType: res.ContentType };
  } catch {
    return null;
  }
}

export async function deleteObject(storageKey: string): Promise<void> {
  if (useDevStorage()) {
    await (await devStorage()).remove([storageKey]);
    return;
  }
  await s3().send(new DeleteObjectCommand({ Bucket: requireEnv("STORAGE_BUCKET"), Key: storageKey }));
}

/** Reads a whole object (for small server-side jobs such as making a blurred preview). */
export async function getObjectBytes(storageKey: string): Promise<Buffer> {
  if (useDevStorage()) {
    const { data, error } = await (await devStorage()).download(storageKey);
    if (error) throw error;
    return Buffer.from(await data.arrayBuffer());
  }
  const res = await s3().send(new GetObjectCommand({ Bucket: requireEnv("STORAGE_BUCKET"), Key: storageKey }));
  return Buffer.from(await res.Body!.transformToByteArray());
}

/** Writes an object from the server. */
export async function putObject(storageKey: string, body: Buffer, contentType: string): Promise<void> {
  if (useDevStorage()) {
    const { error } = await (await devStorage()).upload(storageKey, body, { contentType, upsert: true });
    if (error) throw error;
    return;
  }
  await s3().send(new PutObjectCommand({ Bucket: requireEnv("STORAGE_BUCKET"), Key: storageKey, Body: body, ContentType: contentType }));
}
