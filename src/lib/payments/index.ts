import { ccbill } from "./ccbill";
import type { PaymentProvider } from "./types";

const providers: Record<string, PaymentProvider> = { ccbill };

export function getPaymentProvider(): PaymentProvider {
  const name = process.env.PAYMENT_PROVIDER ?? "ccbill";
  const provider = providers[name];
  if (!provider) throw new Error(`Unknown payment provider: ${name}`);
  return provider;
}

export type { PaymentEvent, PaymentProvider } from "./types";
