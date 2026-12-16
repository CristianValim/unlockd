export type CheckoutInput = {
  purchaseId: string;
  amountCents: number;
  currency: string;
  description: string;
  returnUrl: string;
};

export type PaymentEvent =
  | { type: "payment.succeeded"; purchaseId: string; processorTxnId: string }
  | { type: "payment.refunded"; purchaseId: string; processorTxnId: string }
  | { type: "payment.chargeback"; purchaseId: string; processorTxnId: string };

/** Abstraction over a high-risk processor (CCBill, Segpay, Epoch). No Stripe. */
export interface PaymentProvider {
  readonly name: string;
  /** Returns the hosted checkout URL the buyer is redirected to. */
  createCheckout(input: CheckoutInput): Promise<{ redirectUrl: string }>;
  /** Verifies the signature and normalises the processor payload. Throws if invalid. */
  parseWebhook(rawBody: string, headers: Headers): Promise<PaymentEvent | null>;
}
