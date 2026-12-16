import Link from "next/link";
import { requireCreator } from "@/lib/creator";
import { formatAccessShort } from "@/lib/access/duration";
import { formatPrice } from "@/lib/money";
import { verifyIdentity } from "./actions";
import { CreatorProfileForm } from "./StudioForms";

export const metadata = { title: "Studio · Unlockd" };

const KYC_LABEL = { none: "Not verified", pending: "Pending review", verified: "Verified", rejected: "Rejected" } as const;

export default async function StudioPage({ searchParams }: { searchParams: Promise<{ kyc?: string }> }) {
  const { supabase, creator } = await requireCreator();
  const { kyc } = await searchParams;
  const { data: packs } = await supabase
    .from("packs")
    .select("id, title, price_cents, currency, access_days, status")
    .eq("creator_id", creator.id)
    .order("created_at", { ascending: false });

  return (
    <main className="stack">
      <div className="row" style={{ justifyContent: "space-between" }}>
        <h1 style={{ margin: 0 }}>Studio</h1>
        <div className="row">
          <Link href={`/u/${creator.handle}`}>Public page</Link>
          <Link href="/studio/posts">Posts</Link>
          <Link href="/studio/packs/new" className="button">New pack</Link>
        </div>
      </div>

      <section>
        <h2>Identity verification</h2>
        <p>
          Status:{" "}
          <span className={`badge ${creator.kyc_status === "verified" ? "ok" : "warn"}`}>{KYC_LABEL[creator.kyc_status]}</span>
        </p>
        {kyc === "unavailable" && <p className="error">Identity verification is not available yet. Please try again later.</p>}
        {creator.kyc_status !== "verified" && creator.kyc_status !== "pending" && (
          <>
            <p className="muted">You can prepare drafts now. Publishing requires a verified identity.</p>
            <form action={verifyIdentity}>
              <button type="submit">Verify my identity</button>
            </form>
          </>
        )}
      </section>

      <section>
        <h2>Packs</h2>
        <div className="grid">
          {(packs ?? []).map((p) => (
            <Link key={p.id} href={`/studio/packs/${p.id}`} className="card">
              <h3>{p.title}</h3>
              <span className="muted">{formatPrice(p.price_cents, p.currency)} · {formatAccessShort(p.access_days)}</span>
              <span className={`badge ${p.status === "published" ? "ok" : "warn"}`} style={{ width: "fit-content" }}>{p.status}</span>
            </Link>
          ))}
        </div>
        {packs?.length === 0 && <p className="muted">No packs yet.</p>}
      </section>

      <section>
        <h2>Profile</h2>
        <CreatorProfileForm handle={creator.handle} bio={creator.bio ?? ""} />
      </section>
    </main>
  );
}
