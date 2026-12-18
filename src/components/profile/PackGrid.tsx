import Link from "next/link";
import { Images, Lock } from "lucide-react";
import { SampleArt } from "@/components/ui/SampleArt";
import { formatAccessShort } from "@/lib/access/duration";
import { formatPrice } from "@/lib/money";
import type { Pack } from "@/lib/data";

/** Thumbnail for a card: the real image, or generated art. Blurred for signed-out visitors. */
export function CardThumb({
  url,
  seed,
  ratio,
  label,
  blurred,
  pos,
}: {
  url?: string | null;
  seed: number;
  ratio: number;
  label?: string | null;
  blurred: boolean;
  pos?: string;
}) {
  const art = url ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={url} alt="" className="cover-img" style={pos ? { objectPosition: pos } : undefined} />
  ) : (
    <SampleArt seed={seed} ratio={ratio} label={blurred ? null : label} />
  );
  if (!blurred) return art;
  return (
    <span className="veiled card-veil">
      <span className="under">{art}</span>
      <span className="veil"><span className="lock" aria-hidden="true"><Lock size={15} /></span></span>
    </span>
  );
}

export function PackGrid({ packs, signedIn }: { packs: Pack[]; signedIn: boolean }) {
  return (
    <div className="pack-grid">
      {packs.map((p) => (
        <Link key={p.id} href={`/p/${p.id}`} className="pack-card">
          <span className="cover">
            <CardThumb url={p.thumbnailUrl} seed={p.coverSeed} ratio={4 / 3} label={p.itemCount ? `${p.itemCount} items` : null} blurred={!signedIn} pos={p.thumbnailPos} />
          </span>
          <span className="body">
            <h3>{p.title}</h3>
            {p.description && <p>{p.description}</p>}
            <span className="row2">
              <span className="dur">{formatAccessShort(p.accessDays)}</span>
              <span className="price-btn">{formatPrice(p.priceCents, p.currency)}</span>
            </span>
          </span>
        </Link>
      ))}
    </div>
  );
}

export function NoPacks({ own }: { own: boolean }) {
  return (
    <div className="empty">
      <Images size={28} />
      <h3>No packs yet</h3>
      <p>{own ? "Create your first pack in the studio. You choose the price and how long buyers keep access." : "This creator hasn't published a pack yet."}</p>
      {own && <Link href="/studio/packs/new" className="button small">Create a pack</Link>}
    </div>
  );
}
