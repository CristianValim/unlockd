import Link from "next/link";
import { Bookmark } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { PostCard } from "@/components/feed/PostCard";
import { getSavedPosts } from "@/lib/data";

export const metadata = { title: "Saved · unlockd" };

export default async function SavedPage() {
  const { user } = await requireUser("/saved");
  const posts = await getSavedPosts();
  return (
    <main style={{ maxWidth: "40rem" }}>
      <div className="page-head"><h1>Saved</h1></div>
      {posts.length === 0 ? (
        <div className="empty">
          <Bookmark size={28} />
          <h3>Nothing saved yet</h3>
          <p>Tap the bookmark on any post to keep it here for later. Only you can see what you save.</p>
          <Link href="/" className="button small">Browse the feed</Link>
        </div>
      ) : (
        <div className="feed">
          {posts.map((p) => (
            <PostCard key={p.id} post={p} signedIn saved ownsIt={p.author.id === user.id} />
          ))}
        </div>
      )}
    </main>
  );
}
