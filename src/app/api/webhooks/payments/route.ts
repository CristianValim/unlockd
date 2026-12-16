import { NextResponse } from "next/server";
import { getPaymentProvider } from "@/lib/payments";
import { applyPaymentEvent } from "@/lib/payments/apply-event";

export async function POST(req: Request) {
  const rawBody = await req.text();

  let event;
  try {
    event = await getPaymentProvider().parseWebhook(rawBody, req.headers);
  } catch {
    return NextResponse.json({ error: "Invalid webhook" }, { status: 400 });
  }
  if (!event) return NextResponse.json({ ok: true });

  try {
    // Idempotent: a retried delivery re-applies the same state.
    await applyPaymentEvent(event);
  } catch {
    return NextResponse.json({ error: "Update failed" }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
