import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { verifyAge } from "./actions";
import { BecomeCreatorForm, ProfileForm } from "./AccountForms";

export const metadata = { title: "Account · Unlockd" };

const AGE_LABEL = { none: "Not verified", pending: "Pending", verified: "Verified", rejected: "Rejected" } as const;

export default async function AccountPage({ searchParams }: { searchParams: Promise<{ age?: string }> }) {
  const { supabase, user, profile } = await requireUser("/account");
  const { data: me } = await supabase.from("public_profiles").select("handle").eq("id", user.id).maybeSingle();
  const { age } = await searchParams;

  return (
    <main className="stack">
      <h1>Account</h1>
      <p className="muted">{user.email}</p>

      <section>
        <h2>Profile</h2>
        <ProfileForm displayName={profile.display_name ?? ""} handle={(me?.handle as string | undefined) ?? ""} />
      </section>

      <section>
        <h2>Age verification</h2>
        <p>
          Status:{" "}
          <span className={`badge ${profile.age_verification === "verified" ? "ok" : "warn"}`}>
            {AGE_LABEL[profile.age_verification]}
          </span>
        </p>
        {age === "unavailable" && <p className="error">Age verification is not available yet. Please try again later.</p>}
        {profile.age_verification !== "verified" && (
          <>
            <p className="muted">You need to verify your age before you can buy a pack.</p>
            <form action={verifyAge}>
              <button type="submit">Verify my age</button>
            </form>
          </>
        )}
      </section>

      <section>
        <h2>Creator</h2>
        {profile.role === "buyer" ? (
          <>
            <p className="muted">Sell packs of your own content. You will need to verify your identity before publishing.</p>
            <BecomeCreatorForm />
          </>
        ) : (
          <p>
            <Link href="/studio">Open your studio</Link>
          </p>
        )}
      </section>
    </main>
  );
}
