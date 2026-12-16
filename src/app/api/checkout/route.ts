import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { recordConsent } from "@/lib/compliance/consent";
import { getPaymentProvider } from "@/lib/payments";
import { getPackAccess } from "@/lib/access/pack-access";

const Body = z.union([
  z.object({ packId: z.uuid(), consent: z.literal(true) }),
  z.object({ serviceId: z.uuid(), consent: z.literal(true), requestNote: z.string().trim().max(2000).optional() }),
]);

type Item = {
  title: string;
  price_cents: number;
  currency: string;
  row: { pack_id: string; access_days: number | null } | { service_id: string; request_note: string | null };
};

export async function POST(req: Request) {
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid request" }, { status: 400 });

  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return NextResponse.json({ error: "Sign in to buy" }, { status: 401 });

  const { data: profile } = await supabase
    .from("profiles")
    .select("age_verification")
    .eq("id", auth.user.id)
    .single();
  if (profile?.age_verification !== "verified") {
    return NextResponse.json({ error: "Verify your age before buying" }, { status: 403 });
  }

  let item: Item;
  if ("packId" in parsed.data) {
    const { data: pack } = await supabase
      .from("packs")
      .select("id, title, price_cents, currency, access_days, creator_id")
      .eq("id", parsed.data.packId)
      .eq("status", "published")
      .single();
    if (!pack) return NextResponse.json({ error: "Pack not found" }, { status: 404 });
    if (pack.creator_id === auth.user.id) return NextResponse.json({ error: "This is your own pack" }, { status: 409 });
    const access = await getPackAccess(supabase, pack.id);
    if (access.granted) return NextResponse.json({ error: "You already have access to this pack" }, { status: 409 });
    // Snapshot: later changes to the pack's duration never affect this purchase.
    item = { title: pack.title, price_cents: pack.price_cents, currency: pack.currency, row: { pack_id: pack.id, access_days: pack.access_days } };
  } else {
    const { data: service } = await supabase
      .from("services")
      .select("id, title, price_cents, currency, creator_id")
      .eq("id", parsed.data.serviceId)
      .eq("status", "published")
      .single();
    if (!service) return NextResponse.json({ error: "Service not found" }, { status: 404 });
    if (service.creator_id === auth.user.id) return NextResponse.json({ error: "This is your own service" }, { status: 409 });
    item = {
      title: service.title,
      price_cents: service.price_cents,
      currency: service.currency,
      row: { service_id: service.id, request_note: parsed.data.requestNote || null },
    };
  }

  const consentId = await recordConsent(
    auth.user.id,
    "pack_id" in item.row ? "immediate_access_waiver" : "service_performance_waiver",
    req.headers,
  );
  const provider = getPaymentProvider();

  const { data: purchase, error } = await createAdminClient()
    .from("purchases")
    .insert({
      buyer_id: auth.user.id,
      amount_cents: item.price_cents,
      currency: item.currency,
      processor: provider.name,
      access_consent_id: consentId,
      ...item.row,
    })
    .select("id")
    .single();
  if (error) return NextResponse.json({ error: "Could not start the purchase" }, { status: 500 });

  const { redirectUrl } = await provider.createCheckout({
    purchaseId: purchase.id,
    amountCents: item.price_cents,
    currency: item.currency,
    description: item.title,
    returnUrl: new URL(`/library?purchase=${purchase.id}`, req.url).toString(),
  });
  return NextResponse.json({ redirectUrl });
}
