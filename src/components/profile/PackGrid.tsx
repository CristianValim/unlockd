import Link from "next/link";
import { Images } from "lucide-react";
import { SampleArt } from "@/components/ui/SampleArt";
import { formatAccessShort } from "@/lib/access/duration";
import { formatPrice } from "@/lib/money";
import type { Pack } from "@/lib/data";

export function PackGrid({ packs }: { packs: Pack[] }) {
  return (
    <div className="pack-grid">
      {packs.map((p) => (
        <Link key={p.id} href={`/p/${p.id}`} className="pack-card">
          <span className="cover">
            <SampleArt seed={p.coverSeed} ratio={4 / 3} label={p.itemCount ? `${p.itemCount} items` : null} />
          </span>
          <span className="body">
            <h3>{p.title}</h3>
            {p.description && <p>{p.description}</p>}
            <span className="row2">
              <span className="price">{formatPrice(p.priceCents, p.currency)}</span>
              <span className="dur">{formatAccessShort(p.accessDays)}</span>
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
