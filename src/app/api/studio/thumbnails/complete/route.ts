import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { deleteObject, headObject } from "@/lib/storage/signed-urls";
import { THUMBNAIL_MAX_BYTES, THUMBNAIL_TYPES } from "@/lib/storage/thumbnails";
import { submitThumbnailForScan } from "@/lib/compliance/csam";

const Body = z.object({
  target: z.enum(["pack", "service"]),
  id: z.uuid(),
  key: z.string().max(200),
});

/** Called after the browser uploaded the thumbnail: checks it, swaps it in and queues the scan. */
export async function POST(req: Request) {
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  const { target, id, key } = parsed.data;
  const table = target === "pack" ? "packs" : "services";
  if (!key.startsWith(`thumbs/${table}/${id}/`)) return NextResponse.json({ error: "Invalid key" }, { status: 400 });

  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { data: row } = await supabase
    .from(table)
    .select("id, thumbnail_key")
    .eq("id", id)
    .eq("creator_id", auth.user.id)
    .neq("status", "suspended")
    .maybeSingle();
  if (!row) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const head = await headObject(key);
  if (!head || head.size > THUMBNAIL_MAX_BYTES || !head.contentType || !THUMBNAIL_TYPES.includes(head.contentType)) {
    if (head) await deleteObject(key).catch(() => undefined);
    return NextResponse.json({ error: "Upload rejected" }, { status: 422 });
  }

  const { error } = await createAdminClient().from(table).update({ thumbnail_key: key, thumbnail_scan: "pending", thumb_x: 50, thumb_y: 50 }).eq("id", id);
  if (error) return NextResponse.json({ error: "Could not save" }, { status: 500 });
  if (row.thumbnail_key && row.thumbnail_key !== key) await deleteObject(row.thumbnail_key).catch(() => undefined);
  await submitThumbnailForScan(table, id, key);
  return NextResponse.json({ ok: true });
}
