import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { PackCard } from "@/components/PackCard";

export default async function CreatorPage({ params }: { params: Promise<{ handle: string }> }) {
  const { handle } = await params;
  const supabase = await createClient();
  const { data: creator } = await supabase
    .from("creators")
    .select("id, handle, bio")
    .eq("handle", handle.toLowerCase())
    .maybeSingle();
  if (!creator) notFound();

  const { data: packs } = await supabase
    .from("packs")
    .select("id, title, price_cents, currency, access_days")
    .eq("creator_id", creator.id)
    .eq("status", "published")
    .order("created_at", { ascending: false });

  return (
    <main className="stack">
      <div>
        <h1 style={{ marginBottom: "0.25rem" }}>@{creator.handle}</h1>
        {creator.bio && <p className="muted" style={{ whiteSpace: "pre-wrap" }}>{creator.bio}</p>}
      </div>
      <section>
        <h2>Packs</h2>
        <div className="grid">
          {(packs ?? []).map((p) => <PackCard key={p.id} pack={p} />)}
        </div>
        {packs?.length === 0 && <p className="muted">No packs yet.</p>}
      </section>
    </main>
  );
}
