/**
 * STUB: creator KYC (identity, age, payout eligibility). Creators cannot publish packs until
 * creators.kyc_status = 'verified' (enforced by RLS).
 */
export async function startCreatorKyc(_creatorId: string): Promise<{ redirectUrl: string }> {
  throw new Error("Creator KYC not implemented");
}
