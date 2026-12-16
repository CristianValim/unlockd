import "server-only";
import { GetObjectCommand, S3Client } from "@aws-sdk/client-s3";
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

/** Short-lived download URL for an object in the private bucket. */
export function signedDownloadUrl(storageKey: string): Promise<string> {
  const ttl = Number(process.env.SIGNED_URL_TTL_SECONDS ?? 300);
  return getSignedUrl(
    s3(),
    new GetObjectCommand({ Bucket: requireEnv("STORAGE_BUCKET"), Key: storageKey }),
    { expiresIn: ttl },
  );
}
