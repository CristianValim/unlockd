import Link from "next/link";
import { formatAccessShort } from "@/lib/access/duration";
import { formatPrice } from "@/lib/money";

export type PackSummary = {
  id: string;
  title: string;
  price_cents: number;
  currency: string;
  access_days: number | null;
  handle?: string;
};

export function PackCard({ pack }: { pack: PackSummary }) {
  return (
    <Link href={`/p/${pack.id}`} className="card">
      <h3>{pack.title}</h3>
      {pack.handle && <span className="muted">@{pack.handle}</span>}
      <span>{formatPrice(pack.price_cents, pack.currency)} · <span className="muted">{formatAccessShort(pack.access_days)}</span></span>
    </Link>
  );
}
