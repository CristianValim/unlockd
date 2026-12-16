import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { signedUploadUrl } from "@/lib/storage/signed-urls";
import { THUMBNAIL_MAX_BYTES, THUMBNAIL_TYPES } from "@/lib/storage/thumbnails";

const Body = z.object({
  target: z.enum(["pack", "service"]),
  id: z.uuid(),
  contentType: z.string().max(100),
  size: z.number().int().positive(),
});

/** Returns a presigned URL for the creator's browser to upload a pack or service thumbnail. */
export async function POST(req: Request) {
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  const { target, id, contentType, size } = parsed.data;
  if (!THUMBNAIL_TYPES.includes(contentType)) return NextResponse.json({ error: "Use a JPEG, PNG, WebP or AVIF image" }, { status: 415 });
  if (size > THUMBNAIL_MAX_BYTES) return NextResponse.json({ error: "Thumbnails can be up to 10 MB" }, { status: 413 });

  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { data: row } = await supabase
    .from(target === "pack" ? "packs" : "services")
    .select("id")
    .eq("id", id)
    .eq("creator_id", auth.user.id)
    .neq("status", "suspended")
    .maybeSingle();
  if (!row) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const key = `thumbs/${target}s/${id}/${randomUUID()}`;
  try {
    const uploadUrl = await signedUploadUrl(key, contentType);
    return NextResponse.json({ key, uploadUrl }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ error: "File storage isn't configured yet" }, { status: 503 });
  }
}
