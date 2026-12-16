import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";
import { devAutoVerifyEnabled } from "./dev-stub";

/**
 * STUB: age verification for buyers and creators. Plug in a provider (document/face estimation)
 * that meets the requirements validated by legal counsel for PT/EU. The provider's callback
 * must set profiles.age_verification and age_verified_at with the service role.
 */
export type VerificationResult = { status: "pending" | "verified" | "rejected"; reference: string };

/** Returns the URL to send the user to. */
export async function startAgeVerification(userId: string): Promise<{ redirectUrl: string }> {
  if (devAutoVerifyEnabled()) {
    const { error } = await createAdminClient()
      .from("profiles")
      .update({ age_verification: "verified", age_verified_at: new Date().toISOString() })
      .eq("id", userId);
    if (error) throw error;
    return { redirectUrl: "/account?age=verified" };
  }
  throw new Error("Age verification provider not configured");
}

export async function getAgeVerificationResult(_reference: string): Promise<VerificationResult> {
  throw new Error("Age verification not implemented");
}
