import Link from "next/link";
import { Avatar } from "@/components/ui/Avatar";
import { FollowButton } from "@/components/ui/FollowButton";
import { CardThumb } from "@/components/profile/PackGrid";
import { formatPrice } from "@/lib/money";
import type { Post, ProfileSummary } from "@/lib/data/types";

type SuggestedPack = { id: string; title: string; priceCents: number; currency: string; seed: number; author: ProfileSummary };

/** Stable number from a string, for packs whose posts carry no media seed. */
function seedOf(id: string) {
  let h = 0;
  for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return h;
}

/** Packs and creators drawn from the whole feed, so the column never repeats the post you're looking at. */
export function suggestionsFrom(feed: Post[], opts: { following: string[]; hidden: string[]; selfId: string | null }) {
  const packs: SuggestedPack[] = [];
  const creators: ProfileSummary[] = [];
  for (const p of feed) {
    if (opts.hidden.includes(p.author.handle) || p.author.id === opts.selfId) continue;
    if (p.pack && !packs.some((x) => x.id === p.pack!.id)) {
      packs.push({ ...p.pack, seed: p.media[0]?.seed ?? seedOf(p.pack.id), author: p.author });
    }
    if (p.author.kind === "creator" && !opts.following.includes(p.author.handle) && !creators.some((c) => c.id === p.author.id)) {
      creators.push(p.author);
    }
  }
  return { packs: packs.slice(0, 4), creators: creators.slice(0, 4) };
}

export function FeedAside({
  packs,
  creators,
  signedIn,
}: {
  packs: SuggestedPack[];
  creators: ProfileSummary[];
  signedIn: boolean;
}) {
  return (
    <aside className="feed-aside" aria-label="Suggestions">
      {packs.length > 0 && (
        <section aria-labelledby="sug-packs">
          <div className="aside-head">
            <h2 id="sug-packs">Packs you might like</h2>
            <Link href="/explore">See all</Link>
          </div>
          <ul className="mini-packs">
            {packs.map((p) => (
              <li key={p.id}>
                <Link href={`/p/${p.id}`} className="mini-pack">
                  <span className="thumb"><CardThumb seed={p.seed} ratio={1} blurred={!signedIn} /></span>
                  <span className="t">
                    <b>{p.title}</b>
                    <span>{p.author.name}</span>
                  </span>
                  <span className="price-btn">{formatPrice(p.priceCents, p.currency)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {creators.length > 0 && (
        <section aria-labelledby="sug-people">
          <div className="aside-head">
            <h2 id="sug-people">Creators to follow</h2>
            <Link href="/explore">See all</Link>
          </div>
          <ul className="mini-people">
            {creators.map((c) => (
              <li key={c.id}>
                <Link href={`/u/${c.handle}`} className="who">
                  <Avatar person={c} size={2.5} decorative />
                  <span className="t">
                    <b>{c.name}</b>
                    <span>@{c.handle}</span>
                  </span>
                </Link>
                {signedIn ? (
                  <FollowButton handle={c.handle} following={false} small />
                ) : (
                  <Link href={`/u/${c.handle}`} className="button small secondary">View</Link>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}

      <footer className="aside-foot">
        <nav aria-label="More">
          <Link href="/explore">Explore</Link>
          <Link href="/report">Report content</Link>
          <Link href="/terms">Terms</Link>
          <Link href="/privacy">Privacy</Link>
        </nav>
        <p>18+ only. Pay once per pack, no subscriptions.</p>
        <p>© {new Date().getFullYear()} unlockd</p>
      </footer>
    </aside>
  );
}
