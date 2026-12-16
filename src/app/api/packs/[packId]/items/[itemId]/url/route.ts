import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { signedDownloadUrl } from "@/lib/storage/signed-urls";
import { getPackAccess } from "@/lib/access/pack-access";

type Ctx = { params: Promise<{ packId: string; itemId: string }> };

export async function GET(_req: Request, { params }: Ctx) {
  const { packId, itemId } = await params;
  const supabase = await createClient();

  const access = await getPackAccess(supabase, packId);
  if (!access.granted) return NextResponse.json({ error: "Not found" }, { status: 404 });

  // RLS (has_pack_access) also only returns the row while access is active.
  const { data: item } = await supabase
    .from("pack_items")
    .select("storage_key, csam_scan_status")
    .eq("id", itemId)
    .eq("pack_id", packId)
    .single();
  if (!item || item.csam_scan_status !== "clean") {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  // A signed URL never outlives the buyer's access.
  const url = await signedDownloadUrl(item.storage_key, access.expiresAt);
  return NextResponse.json({ url }, { headers: { "Cache-Control": "no-store" } });
}
