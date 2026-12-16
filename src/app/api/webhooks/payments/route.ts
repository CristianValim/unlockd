import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getPaymentProvider } from "@/lib/payments";

/** The only place that grants (or revokes) access: a paid purchase row = lifetime access. */
export async function POST(req: Request) {
  const rawBody = await req.text();

  let event;
  try {
    event = await getPaymentProvider().parseWebhook(rawBody, req.headers);
  } catch {
    return NextResponse.json({ error: "Invalid webhook" }, { status: 400 });
  }
  if (!event) return NextResponse.json({ ok: true });

  const db = createAdminClient();
  const update =
    event.type === "payment.succeeded"
      ? { status: "paid" as const, paid_at: new Date().toISOString(), processor_txn_id: event.processorTxnId }
      : { status: event.type === "payment.refunded" ? ("refunded" as const) : ("chargeback" as const) };

  // Idempotent: a retried delivery re-applies the same state.
  const { error } = await db.from("purchases").update(update).eq("id", event.purchaseId);
  if (error) return NextResponse.json({ error: "Update failed" }, { status: 500 });
  return NextResponse.json({ ok: true });
}
