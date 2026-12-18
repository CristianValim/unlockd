import Link from "next/link";
import { Users } from "lucide-react";
import { PostCard } from "@/components/feed/PostCard";
import { OnlineStrip } from "@/components/feed/OnlineNow";
import { Composer } from "@/components/feed/Composer";
import { getBlockedHandles, getFeed, getFollowingFeed, getOnlineCreators, getSavedIds, getViewer } from "@/lib/data";

/** One centred column, Instagram-style: who's online across the top, then large posts. */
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
    <div className="page feed-page">
      <h1 className="sr-only">Home feed</h1>
      <OnlineStrip people={online} hidden={hidden} selfId={viewer.userId} />

      {viewer.signedIn ? (
        <nav className="segmented" aria-label="Feed">
          <Link href="/" aria-current={!following ? "page" : undefined}>For you</Link>
          <Link href="/?tab=following" aria-current={following ? "page" : undefined}>Following</Link>
        </nav>
      ) : (
        <section className="guest glass" aria-labelledby="guest-h">
          <div>
            <h2 id="guest-h">New to unlockd?</h2>
            <p>Pay once per pack, no subscriptions. Adult posts stay hidden until you sign in.</p>
          </div>
          <Link href="/signup" className="button">Create free account</Link>
        </section>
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
  );
}
