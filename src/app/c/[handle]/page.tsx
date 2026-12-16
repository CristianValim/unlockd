import { notFound } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { PackCard } from "@/components/PackCard";
import { PostList, type PostRow } from "@/components/PostList";
import { startConversation } from "@/app/messages/actions";

export default async function CreatorPage({
  params,
  searchParams,
}: {
  params: Promise<{ handle: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { handle } = await params;
  const { error } = await searchParams;
  const { supabase, user } = await getCurrentUser();
  const { data: creator } = await supabase
    .from("creators")
    .select("id, handle, bio")
    .eq("handle", handle.toLowerCase())
    .maybeSingle();
  if (!creator) notFound();

  const [{ data: packs }, { data: posts }, { data: hasBought }] = await Promise.all([
    supabase
      .from("packs")
      .select("id, title, price_cents, currency, access_days")
      .eq("creator_id", creator.id)
      .eq("status", "published")
      .order("created_at", { ascending: false }),
    // RLS hides buyer-only posts from people without active access.
    supabase
      .from("posts")
      .select("id, body, visibility, created_at, pack_id, packs(title)")
      .eq("creator_id", creator.id)
      .order("created_at", { ascending: false })
      .limit(50)
      .returns<PostRow[]>(),
    user && user.id !== creator.id
      ? supabase.rpc("has_bought_from", { p_creator: creator.id })
      : Promise.resolve({ data: false }),
  ]);

  return (
    <main className="stack">
      <div>
        <h1 style={{ marginBottom: "0.25rem" }}>@{creator.handle}</h1>
        {creator.bio && <p className="muted" style={{ whiteSpace: "pre-wrap" }}>{creator.bio}</p>}
        {hasBought && (
          <form action={startConversation}>
            <input type="hidden" name="creator_id" value={creator.id} />
            <input type="hidden" name="handle" value={creator.handle} />
            <button type="submit" className="secondary">Message</button>
          </form>
        )}
        {error === "chat" && <p className="error">You can message a creator while you have access to one of their packs.</p>}
      </div>
      <section>
        <h2>Packs</h2>
        <div className="grid">
          {(packs ?? []).map((p) => <PackCard key={p.id} pack={p} />)}
        </div>
        {packs?.length === 0 && <p className="muted">No packs yet.</p>}
      </section>
      <section>
        <h2>Posts</h2>
        <PostList posts={posts ?? []} />
      </section>
    </main>
  );
}
