import Link from "next/link";
import { Users } from "lucide-react";
import { PostCard } from "@/components/feed/PostCard";
import { OnlinePanel, OnlineStrip } from "@/components/feed/OnlineNow";
import { Composer } from "@/components/feed/Composer";
import { getBlockedHandles, getFeed, getFollowingFeed, getOnlineCreators, getSavedIds, getViewer } from "@/lib/data";

export default async function Home({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const { tab } = await searchParams;
  const viewer = await getViewer();
  const following = viewer.signedIn && tab === "following";
  const [posts, online, savedIds, hidden] = await Promise.all([
    following ? getFollowingFeed() : getFeed(),
    getOnlineCreators(),
    viewer.signedIn ? getSavedIds() : Promise.resolve([] as string[]),
    getBlockedHandles(),
  ]);

  return (
    <div className="page feed-layout">
      <div className="feed-col">
        <h1 className="sr-only">Home feed</h1>
        <OnlineStrip people={online} hidden={hidden} selfId={viewer.userId} />
        {viewer.signedIn ? (
          <nav className="tabs" aria-label="Feed">
            <Link href="/" aria-current={!following ? "page" : undefined}>For you</Link>
            <Link href="/?tab=following" aria-current={following ? "page" : undefined}>Following</Link>
          </nav>
        ) : (
          <div className="panel" style={{ marginBottom: "1rem", display: "flex", gap: "1rem", alignItems: "center", flexWrap: "wrap" }}>
            <p style={{ margin: 0, flex: "1 1 16rem" }}>
              <b>You&apos;re browsing as a guest.</b> <span className="muted">Adult posts stay hidden until you sign in.</span>
            </p>
            <Link href="/signup" className="button small">Create account</Link>
          </div>
        )}

        {viewer.me && !following && <Composer me={viewer.me} />}

        {posts.length === 0 ? (
          <div className="empty">
            <Users size={28} />
            <h3>{following ? "Nobody to show yet" : "No posts yet"}</h3>
            <p>{following ? "Follow creators you like and their posts will show up here." : "Posts from creators will appear here."}</p>
            {following && <Link href="/explore" className="button small">Find creators</Link>}
          </div>
        ) : (
          <div className="feed">
            {posts.map((p) => (
              <PostCard key={p.id} post={p} signedIn={viewer.signedIn} saved={savedIds.includes(p.id)} ownsIt={p.author.id === viewer.userId} myHandle={viewer.me?.handle ?? null} />
            ))}
          </div>
        )}
      </div>
      <aside className="aside" aria-label="Sidebar">
        <OnlinePanel people={online} signedIn={viewer.signedIn} hidden={hidden} selfId={viewer.userId} />
        {!viewer.signedIn && (
          <section className="panel">
            <h2>New to Unlockd?</h2>
            <p className="muted" style={{ margin: "0 0 0.85rem", fontSize: "0.875rem" }}>
              Pay once per pack. Each creator sets how long your access lasts. No subscriptions.
            </p>
            <Link href="/signup" className="button" style={{ width: "100%" }}>Create free account</Link>
          </section>
        )}
      </aside>
    </div>
  );
}
