import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { recordImmediateAccessConsent } from "@/lib/compliance/consent";
import { getPaymentProvider } from "@/lib/payments";
import { getPackAccess } from "@/lib/access/pack-access";

const Body = z.object({
  packId: z.uuid(),
  immediateAccessConsent: z.literal(true),
});

export async function POST(req: Request) {
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid request" }, { status: 400 });

  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data: profile } = await supabase
    .from("profiles")
    .select("age_verification")
    .eq("id", auth.user.id)
    .single();
  if (profile?.age_verification !== "verified") {
    return NextResponse.json({ error: "Age verification required" }, { status: 403 });
  }

  const { data: pack } = await supabase
    .from("packs")
    .select("id, title, price_cents, currency, status, access_days")
    .eq("id", parsed.data.packId)
    .eq("status", "published")
    .single();
  if (!pack) return NextResponse.json({ error: "Pack not found" }, { status: 404 });

  const access = await getPackAccess(supabase, pack.id);
  if (access.granted) return NextResponse.json({ error: "You already have access to this pack" }, { status: 409 });

  const consentId = await recordImmediateAccessConsent(auth.user.id, req);
  const provider = getPaymentProvider();

  const { data: purchase, error } = await createAdminClient()
    .from("purchases")
    .insert({
      buyer_id: auth.user.id,
      pack_id: pack.id,
      amount_cents: pack.price_cents,
      currency: pack.currency,
      // Snapshot: later changes to the pack's duration never affect this purchase.
      access_days: pack.access_days,
      processor: provider.name,
      access_consent_id: consentId,
    })
    .select("id")
    .single();
  if (error) return NextResponse.json({ error: "Could not create purchase" }, { status: 500 });

  const { redirectUrl } = await provider.createCheckout({
    purchaseId: purchase.id,
    amountCents: pack.price_cents,
    currency: pack.currency,
    description: pack.title,
    returnUrl: new URL(`/library?purchase=${purchase.id}`, req.url).toString(),
  });
  return NextResponse.json({ redirectUrl });
}
