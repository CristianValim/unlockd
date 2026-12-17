import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { signedUploadUrl } from "@/lib/storage/signed-urls";
import { kindForContentType } from "@/lib/storage/kinds";

type Ctx = { params: Promise<{ packId: string }> };

const Body = z.object({
  contentType: z.string().max(100),
  size: z.number().int().positive(),
});

/** Creates the item row and returns a presigned URL the browser uploads the file to. */
export async function POST(req: Request, { params }: Ctx) {
  const { packId } = await params;
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid request" }, { status: 400 });

  const kind = kindForContentType(parsed.data.contentType);
  if (!kind) return NextResponse.json({ error: "File type not allowed" }, { status: 415 });
  const maxBytes = Number(process.env.MAX_UPLOAD_BYTES ?? 2 * 1024 ** 3);
  if (parsed.data.size > maxBytes) return NextResponse.json({ error: "File too large" }, { status: 413 });

  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { data: pack } = await supabase
    .from("packs")
    .select("id")
    .eq("id", packId)
    .eq("creator_id", auth.user.id)
    .neq("status", "suspended")
    .maybeSingle();
  if (!pack) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const db = createAdminClient();
  const { count } = await db.from("pack_items").select("id", { count: "exact", head: true }).eq("pack_id", packId);
  const storageKey = `packs/${packId}/${randomUUID()}`;
  const { data: item, error } = await db
    .from("pack_items")
    .insert({
      pack_id: packId,
      kind,
      storage_key: storageKey,
      mime_type: parsed.data.contentType,
      position: count ?? 0,
    })
    .select("id")
    .single();
  if (error) return NextResponse.json({ error: "Could not create item" }, { status: 500 });

  let uploadUrl: string;
  try {
    uploadUrl = await signedUploadUrl(storageKey, parsed.data.contentType);
  } catch {
    await db.from("pack_items").delete().eq("id", item.id);
    return NextResponse.json({ error: "File storage isn't configured yet" }, { status: 503 });
  }
  return NextResponse.json({ itemId: item.id, uploadUrl }, { headers: { "Cache-Control": "no-store" } });
}
