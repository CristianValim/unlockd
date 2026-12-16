import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { deleteObject, headObject } from "@/lib/storage/signed-urls";
import { submitForScan } from "@/lib/compliance/csam";

type Ctx = { params: Promise<{ packId: string; itemId: string }> };

/** Called after the browser finished uploading: records the real size and queues the scan. */
export async function POST(_req: Request, { params }: Ctx) {
  const { packId, itemId } = await params;
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  // RLS: only the pack owner can read the row.
  const { data: item } = await supabase
    .from("pack_items")
    .select("id, storage_key, mime_type")
    .eq("id", itemId)
    .eq("pack_id", packId)
    .maybeSingle();
  if (!item) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const db = createAdminClient();
  const head = await headObject(item.storage_key);
  const maxBytes = Number(process.env.MAX_UPLOAD_BYTES ?? 2 * 1024 ** 3);
  if (!head || head.size > maxBytes || (head.contentType && head.contentType !== item.mime_type)) {
    if (head) await deleteObject(item.storage_key).catch(() => undefined);
    await db.from("pack_items").delete().eq("id", item.id);
    return NextResponse.json({ error: "Upload rejected" }, { status: 422 });
  }

  await db.from("pack_items").update({ size_bytes: head.size }).eq("id", item.id);
  await submitForScan(item.id, item.storage_key);
  return NextResponse.json({ ok: true });
}
