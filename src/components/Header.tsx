import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { signOut } from "@/app/(auth)/actions";

export async function Header() {
  const { profile } = await getCurrentUser();
  return (
    <header className="site-header">
      <Link href="/" className="brand">Unlockd</Link>
      <nav>
        {profile ? (
          <>
            <Link href="/library">Library</Link>
            <Link href="/messages">Messages</Link>
            {profile.role !== "buyer" && <Link href="/studio">Studio</Link>}
            <Link href="/account">Account</Link>
            <form action={signOut}>
              <button type="submit" className="link">Sign out</button>
            </form>
          </>
        ) : (
          <>
            <Link href="/login">Sign in</Link>
            <Link href="/signup" className="button">Join</Link>
          </>
        )}
      </nav>
    </header>
  );
}
