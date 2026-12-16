import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { PackCard } from "@/components/PackCard";

export default async function Home() {
  const supabase = await createClient();
  const { data: packs } = await supabase
    .from("packs")
    .select("id, title, price_cents, currency, access_days, creators(handle)")
    .eq("status", "published")
    .order("created_at", { ascending: false })
    .limit(24);

  return (
    <main className="stack">
      <section>
        <h1>Unlockd</h1>
        <p>Adults-only creator packs. Pay once per pack; each creator sets how long access lasts.</p>
        <p className="muted">You must be 18 or older to use this service.</p>
        <div className="row">
          <Link href="/signup" className="button">Create account</Link>
          <Link href="/account" className="button secondary">Sell your packs</Link>
        </div>
      </section>
      <section>
        <h2>Latest packs</h2>
        <div className="grid">
          {(packs ?? []).map((p) => (
            <PackCard
              key={p.id}
              pack={{ ...p, handle: (p.creators as unknown as { handle: string } | null)?.handle }}
            />
          ))}
        </div>
        {packs?.length === 0 && <p className="muted">No packs yet.</p>}
      </section>
    </main>
  );
}
