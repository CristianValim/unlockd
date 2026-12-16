import { notFound, redirect } from "next/navigation";
import { randomUUID } from "node:crypto";
import { requireUser } from "@/lib/auth";
import { mockPaymentsEnabled } from "@/lib/payments";
import { applyPaymentEvent } from "@/lib/payments/apply-event";
import { formatPrice } from "@/lib/money";
import { formatAccessDuration } from "@/lib/access/duration";

export const metadata = { title: "Test checkout · Unlockd" };

export default async function MockCheckoutPage({ params }: { params: Promise<{ purchaseId: string }> }) {
  if (!mockPaymentsEnabled()) notFound();
  const { purchaseId } = await params;
  const { supabase, user } = await requireUser(`/dev/checkout/${purchaseId}`);
  const { data: purchase } = await supabase
    .from("purchases")
    .select("id, amount_cents, currency, access_days, status, pack_id, service_id")
    .eq("id", purchaseId)
    .eq("buyer_id", user.id)
    .maybeSingle();
  if (!purchase) notFound();

  async function pay() {
    "use server";
    if (!mockPaymentsEnabled()) notFound();
    const { supabase, user } = await requireUser("/library");
    const { data } = await supabase.from("purchases").select("id").eq("id", purchaseId).eq("buyer_id", user.id).maybeSingle();
    if (!data) notFound();
    await applyPaymentEvent({ type: "payment.succeeded", purchaseId, processorTxnId: `mock-${randomUUID()}` });
    redirect(`/library?purchase=${purchaseId}`);
  }

  return (
    <main className="stack">
      <h1>Test checkout</h1>
      <p className="error">Development only. No real payment is made.</p>
      <p>
        {formatPrice(purchase.amount_cents, purchase.currency)} · {purchase.service_id ? "Service" : formatAccessDuration(purchase.access_days)} · status: {purchase.status}
      </p>
      {purchase.status === "pending" && (
        <form action={pay}>
          <button type="submit">Simulate successful payment</button>
        </form>
      )}
    </main>
  );
}
