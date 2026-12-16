import type { CheckoutInput, PaymentEvent, PaymentProvider } from "./types";

/**
 * STUB. Implement against the processor's real API once the merchant account is approved:
 * build the hosted form URL (with signed digest) and verify webhook authenticity.
 */
export const ccbill: PaymentProvider = {
  name: "ccbill",
  async createCheckout(_input: CheckoutInput) {
    throw new Error("CCBill checkout not implemented");
  },
  async parseWebhook(_rawBody: string, _headers: Headers): Promise<PaymentEvent | null> {
    throw new Error("CCBill webhook parsing not implemented");
  },
};
