import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";
import { devAutoVerifyEnabled } from "./dev-stub";

/**
 * STUB: creator KYC (identity, age, payout eligibility). Creators cannot publish packs until
 * creators.kyc_status = 'verified' (enforced by RLS). The provider's callback must set
 * kyc_status, kyc_verified_at and kyc_reference with the service role.
 */
export async function startCreatorKyc(creatorId: string): Promise<{ redirectUrl: string }> {
  if (devAutoVerifyEnabled()) {
    const { error } = await createAdminClient()
      .from("creators")
      .update({ kyc_status: "verified", kyc_verified_at: new Date().toISOString(), kyc_reference: "dev-stub" })
      .eq("id", creatorId);
    if (error) throw error;
    return { redirectUrl: "/studio?kyc=verified" };
  }
  throw new Error("KYC provider not configured");
}
