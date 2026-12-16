import Link from "next/link";

export type PostRow = {
  id: string;
  body: string;
  visibility: "public" | "buyers";
  created_at: string;
  pack_id: string | null;
  packs?: { title: string } | null;
};

export function PostList({ posts, renderActions }: { posts: PostRow[]; renderActions?: (p: PostRow) => React.ReactNode }) {
  if (posts.length === 0) return <p className="muted">No posts yet.</p>;
  return (
    <ul className="list">
      {posts.map((p) => (
        <li key={p.id} className="stack" style={{ gap: "0.4rem" }}>
          <span className="muted" style={{ fontSize: "0.85rem" }}>
            {new Date(p.created_at).toLocaleDateString("en-GB", { dateStyle: "medium", timeZone: "Europe/Lisbon" })}
            {p.visibility === "buyers" && <span className="badge"> buyers only</span>}
          </span>
          <span style={{ whiteSpace: "pre-wrap" }}>{p.body}</span>
          {p.pack_id && p.packs && <Link href={`/p/${p.pack_id}`}>{p.packs.title} →</Link>}
          {renderActions?.(p)}
        </li>
      ))}
    </ul>
  );
}
