/**
 * STUB: age verification for buyers and creators. Plug in a provider (document/face estimation)
 * that meets the requirements validated by legal counsel for PT/EU.
 */
export type VerificationResult = { status: "pending" | "verified" | "rejected"; reference: string };

export async function startAgeVerification(_userId: string): Promise<{ redirectUrl: string }> {
  throw new Error("Age verification not implemented");
}

export async function getAgeVerificationResult(_reference: string): Promise<VerificationResult> {
  throw new Error("Age verification not implemented");
}
