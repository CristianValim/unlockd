import Link from "next/link";
import { requireCreator } from "@/lib/creator";
import { PostList, type PostRow } from "@/components/PostList";
import { deletePost } from "./actions";
import { PostForm } from "./PostForm";

export const metadata = { title: "Posts · Unlockd" };

export default async function StudioPostsPage() {
  const { supabase, creator } = await requireCreator("/studio/posts");
  const [{ data: posts }, { data: packs }] = await Promise.all([
    supabase
      .from("posts")
      .select("id, body, visibility, created_at, pack_id, packs(title)")
      .eq("creator_id", creator.id)
      .order("created_at", { ascending: false })
      .returns<PostRow[]>(),
    supabase.from("packs").select("id, title").eq("creator_id", creator.id).eq("status", "published"),
  ]);

  return (
    <main className="stack">
      <p><Link href="/studio">← Studio</Link></p>
      <h1>Posts</h1>
      <PostForm packs={packs ?? []} />
      <PostList
        posts={posts ?? []}
        renderActions={(p) => (
          <form action={deletePost}>
            <input type="hidden" name="post_id" value={p.id} />
            <button type="submit" className="link">Delete</button>
          </form>
        )}
      />
    </main>
  );
}
