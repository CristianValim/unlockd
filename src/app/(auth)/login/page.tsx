import Link from "next/link";
import { safeNext } from "@/lib/auth";
import { AuthFrame } from "@/components/auth/AuthFrame";
import { LoginForm } from "./LoginForm";

export const metadata = { title: "Sign in · unlockd" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  return (
    <AuthFrame>
      <header className="auth-head">
        <h1>Welcome back</h1>
        <p className="muted">Sign in to see your library, messages and the creators you follow.</p>
      </header>
      <LoginForm next={safeNext(next)} />
      <p className="auth-switch">
        No account yet? <Link href="/signup">Create one</Link>
      </p>
    </AuthFrame>
  );
}
