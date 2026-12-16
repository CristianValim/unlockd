import Link from "next/link";
import { notFound } from "next/navigation";
import { Images, ShieldCheck } from "lucide-react";
import { SampleArt } from "@/components/ui/SampleArt";
import { Cover } from "@/components/product/Cover";
import { CreatorChip } from "@/components/product/CreatorChip";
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
    <main className="product">
      <div className="product-media">
        <Cover url={null} seed={pack.coverSeed} blurred={!viewer.signedIn} next={`/p/${pack.id}`} caption={`Sample · ${pack.itemCount} items`} />
        {viewer.signedIn && (
          <section aria-labelledby="prev-h">
            <h2 id="prev-h">Preview</h2>
            <div className="preview-row">
              {[1, 2, 3].map((i) => <SampleArt key={i} seed={pack.coverSeed + i} ratio={1} label={null} />)}
            </div>
          </section>
        )}
      </div>
      <aside className="product-panel panel">
        <CreatorChip handle={profile.handle} name={profile.name} online={profile.online} />
        <h1>{pack.title}</h1>
        <p className="product-desc">{pack.description}</p>
        <div className="product-price">
          <span className="price">{price}</span>
          <span className="muted">{formatAccessDuration(pack.accessDays)}. One-time payment, no subscription.</span>
        </div>
        {viewer.signedIn ? (
          <button type="button" disabled style={{ width: "100%" }}>Sample pack: checkout disabled</button>
        ) : (
          <Link href={`/login?next=/p/${pack.id}`} className="button" style={{ width: "100%" }}>Sign in to buy</Link>
        )}
        <p className="trust"><Images size={15} /> {pack.itemCount} photos and clips unlock after purchase.</p>
        <p className="trust"><ShieldCheck size={15} /> Creators are ID-verified before they can sell.</p>
      </aside>
    </main>
  );
}
