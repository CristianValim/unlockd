import Link from "next/link";
import { safeNext } from "@/lib/auth";
import { LoginForm } from "./LoginForm";

export const metadata = { title: "Sign in · Unlockd" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  return (
    <main>
      <h1>Sign in</h1>
      <LoginForm next={safeNext(next)} />
      <p className="muted">
        No account yet? <Link href="/signup">Create one</Link>
      </p>
    </main>
  );
}
