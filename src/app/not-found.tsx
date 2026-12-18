import Link from "next/link";
import type { Metadata } from "next";
import { KeyRound, Search } from "lucide-react";

export const metadata: Metadata = { title: "Page not found · Unlockd" };

/**
 * Every unknown URL, and every notFound() in the app: a missing profile, pack, service or chat.
 * Most of these are real things that went away, so the page says why and offers the way back:
 * search by @handle, the feed, and the library where bought packs live.
 */
export default function NotFound() {
  return (
    <main className="lost">
      <span className="lost-mark" aria-hidden="true"><KeyRound size={24} /></span>
      <div className="lost-text">
        <h1>Page not found</h1>
        <p>
          This link doesn&apos;t lead anywhere. The pack or service may have been unpublished, or the account may have changed its
          handle or been deleted.
        </p>
      </div>
      <form action="/explore" role="search" className="search">
        <Search size={18} />
        <label htmlFor="lost-q" className="sr-only">Search for an account</label>
        <input id="lost-q" name="q" type="search" placeholder="Search by @handle or name" autoComplete="off" autoCapitalize="none" spellCheck={false} />
      </form>
      <nav className="lost-links" aria-label="Ways back">
        <Link href="/" className="button">Go to the feed</Link>
        <Link href="/library" className="button secondary">Your library</Link>
      </nav>
      <p className="lost-note">Looking for something you bought? Every pack and service order you&apos;ve paid for is listed in your library.</p>
    </main>
  );
}
