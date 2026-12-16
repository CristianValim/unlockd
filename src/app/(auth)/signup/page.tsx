import Link from "next/link";
import { CONSENT_TEXTS } from "@/lib/compliance/consent";
import { SignupForm } from "./SignupForm";

export const metadata = { title: "Create account · Unlockd" };

export default function SignupPage() {
  return (
    <main>
      <h1>Create your account</h1>
      <p className="muted">Unlockd is for adults only. You will need to verify your age before buying.</p>
      <SignupForm ageText={CONSENT_TEXTS.age_declaration.text} termsText={CONSENT_TEXTS.terms.text} />
      <p className="muted">
        Already have an account? <Link href="/login">Sign in</Link>
      </p>
    </main>
  );
}
