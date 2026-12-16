import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";
import type { PaymentEvent } from "./types";

/**
 * The only place that grants or revokes access. On payment the database fixes
 * access_expires_at from the duration snapshotted on the purchase at checkout.
 */
export async function applyPaymentEvent(event: PaymentEvent): Promise<void> {
  const db = createAdminClient();

  if (event.type === "payment.succeeded") {
    const { error } = await db.rpc("grant_purchase_access", {
      p_purchase: event.purchaseId,
      p_txn: event.processorTxnId,
    });
    if (error) throw error;
    return;
  }

  const status = event.type === "payment.refunded" ? "refunded" : "chargeback";
  const { error } = await db.from("purchases").update({ status }).eq("id", event.purchaseId);
  if (error) throw error;
}
