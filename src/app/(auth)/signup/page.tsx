import Link from "next/link";
import { CONSENT_TEXTS } from "@/lib/compliance/consent";
import { AuthFrame } from "@/components/auth/AuthFrame";
import { SignupForm } from "./SignupForm";

export const metadata = { title: "Create account · Unlockd" };

export default function SignupPage() {
  return (
    <AuthFrame>
      <header className="auth-head">
        <h1>Create your account</h1>
        <p className="muted">Follow creators, chat and unlock packs. Unlockd is for adults only; you’ll verify your age before your first purchase.</p>
      </header>
      <SignupForm ageText={CONSENT_TEXTS.age_declaration.text} termsText={CONSENT_TEXTS.terms.text} />
      <p className="auth-switch">
        Already have an account? <Link href="/login">Sign in</Link>
      </p>
    </AuthFrame>
  );
}
