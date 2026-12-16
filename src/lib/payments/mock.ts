import type { CheckoutInput, PaymentEvent, PaymentProvider } from "./types";

/**
 * Local development only: "hosted checkout" is a page of this app that confirms the payment
 * through the same code path as the real webhook. Disabled in production builds.
 */
export const mock: PaymentProvider = {
  name: "mock",
  async createCheckout(input: CheckoutInput) {
    return { redirectUrl: `/dev/checkout/${input.purchaseId}` };
  },
  async parseWebhook(_rawBody: string, _headers: Headers): Promise<PaymentEvent | null> {
    throw new Error("The mock provider does not accept webhooks");
  },
};
