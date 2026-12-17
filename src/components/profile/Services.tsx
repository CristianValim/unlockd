import Link from "next/link";
import { Clock, HandHeart } from "lucide-react";
import { formatPrice } from "@/lib/money";
import { hueFor, type ProfileSummary, type Service } from "@/lib/data";
import { CardThumb } from "./PackGrid";

export function ServiceList({ services, person, signedIn, own }: { services: Service[]; person: ProfileSummary; signedIn: boolean; own: boolean }) {
  if (services.length === 0) {
    return (
      <div className="empty">
        <HandHeart size={28} />
        <h3>No services yet</h3>
        <p>{own ? "Offer custom sets, calls or voice notes. Buyers pay, tell you what they want, and you deliver." : `${person.name} isn't offering services right now.`}</p>
        {own && <Link href="/studio/services/new" className="button small">Create a service</Link>}
      </div>
    );
  }
  return (
    <ul className="service-list">
      {services.map((s) => (
        <li key={s.id}>
          <Link href={own && !s.id.startsWith("sample-") ? `/studio/services/${s.id}` : `/s/${s.id}`} className="service with-thumb">
            <span className="s-thumb">
              <CardThumb url={s.thumbnailUrl} seed={s.coverSeed ?? hueFor(s.id)} ratio={1} blurred={!signedIn} pos={s.thumbnailPos} />
            </span>
            <span className="s-text">
              <h3>{s.title}</h3>
              {s.description && <p>{s.description}</p>}
              {s.detail && <span className="detail"><Clock size={14} /> {s.detail}</span>}
            </span>
            <span className="buy">
              <span className="price">{formatPrice(s.priceCents, s.currency)}</span>
              {!own && <span className="button small" aria-hidden="true">Order</span>}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
