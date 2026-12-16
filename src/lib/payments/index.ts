import "server-only";
import { devAutoVerifyEnabled } from "@/lib/compliance/dev-stub";
import { ccbill } from "./ccbill";
import { mock } from "./mock";
import type { PaymentProvider } from "./types";

const providers: Record<string, PaymentProvider> = { ccbill };

export function mockPaymentsEnabled(): boolean {
  return devAutoVerifyEnabled() && process.env.PAYMENT_PROVIDER === "mock";
}

export function getPaymentProvider(): PaymentProvider {
  if (mockPaymentsEnabled()) return mock;
  const name = process.env.PAYMENT_PROVIDER ?? "ccbill";
  const provider = providers[name];
  if (!provider) throw new Error(`Unknown payment provider: ${name}`);
  return provider;
}

export type { PaymentEvent, PaymentProvider } from "./types";
