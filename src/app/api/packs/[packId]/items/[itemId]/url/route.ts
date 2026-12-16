import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { signedDownloadUrl } from "@/lib/storage/signed-urls";

type Ctx = { params: Promise<{ packId: string; itemId: string }> };

export async function GET(_req: Request, { params }: Ctx) {
  const { packId, itemId } = await params;
  const supabase = await createClient();

  // RLS only returns the row if the caller owns the pack or has a paid purchase.
  const { data: item } = await supabase
    .from("pack_items")
    .select("storage_key, csam_scan_status")
    .eq("id", itemId)
    .eq("pack_id", packId)
    .single();
  if (!item || item.csam_scan_status !== "clean") {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const url = await signedDownloadUrl(item.storage_key);
  return NextResponse.json({ url }, { headers: { "Cache-Control": "no-store" } });
}
