import Link from "next/link";
import { notFound } from "next/navigation";
import { Images, ShieldCheck } from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { SampleArt } from "@/components/ui/SampleArt";
import { formatAccessDuration } from "@/lib/access/duration";
import { formatPrice } from "@/lib/money";
import { getViewer } from "@/lib/data";
import { sample } from "@/lib/data/mock";

/** Pack page for sample packs: same layout as a real pack, checkout disabled. */
export async function SamplePack({ id }: { id: string }) {
  const owner = sample.people.find((p) => sample.profile(p.handle)?.packs.some((k) => k.id === id));
  const profile = owner ? sample.profile(owner.handle) : null;
  const pack = profile?.packs.find((k) => k.id === id);
  if (!profile || !pack) notFound();
  const viewer = await getViewer();
  const price = formatPrice(pack.priceCents, pack.currency);

  return (
    <main>
      <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1.3fr) minmax(16rem, 1fr)", gap: "1.5rem", alignItems: "start" }} className="pack-layout">
        <div className="stack">
          <div className="veiled" style={{ borderRadius: "var(--r-lg)" }}>
            <div className="under"><SampleArt seed={pack.coverSeed} ratio={4 / 3} label={null} /></div>
            <div className="veil">
              <span className="lock"><Images size={18} /></span>
              <p>{pack.itemCount} photos and clips unlock after purchase</p>
            </div>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "4px", borderRadius: "var(--r)", overflow: "hidden" }}>
            {[1, 2, 3].map((i) => <SampleArt key={i} seed={pack.coverSeed + i} ratio={1} label={i === 1 ? "Preview" : null} />)}
          </div>
        </div>
        <aside className="panel stack" style={{ position: "sticky", top: "1.5rem" }}>
          <Link href={`/u/${profile.handle}?tab=packs`} style={{ display: "flex", gap: "0.6rem", alignItems: "center", textDecoration: "none" }}>
            <Avatar person={profile} size={2.25} />
            <span style={{ display: "grid", lineHeight: 1.25 }}>
              <b style={{ fontWeight: 600 }}>{profile.name}</b>
              <span className="muted" style={{ fontSize: "0.8125rem" }}>@{profile.handle}</span>
            </span>
          </Link>
          <h1 style={{ margin: 0 }}>{pack.title}</h1>
          <p className="muted" style={{ margin: 0 }}>{pack.description}</p>
          <div className="price">{price}</div>
          <p style={{ margin: 0, fontSize: "0.875rem" }}>{formatAccessDuration(pack.accessDays)}. One-time payment, no subscription.</p>
          {viewer.signedIn ? (
            <button type="button" disabled>Sample pack: checkout disabled</button>
          ) : (
            <Link href={`/login?next=/p/${pack.id}`} className="button">Sign in to buy</Link>
          )}
          <p className="muted" style={{ margin: 0, fontSize: "0.8125rem", display: "flex", gap: "0.4rem", alignItems: "center" }}>
            <ShieldCheck size={15} /> Creators are ID-verified before they can sell.
          </p>
        </aside>
      </div>
    </main>
  );
}
