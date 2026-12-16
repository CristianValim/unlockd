import Link from "next/link";
import { Clock, HandHeart } from "lucide-react";
import { formatPrice } from "@/lib/money";
import type { ProfileSummary, Service } from "@/lib/data";

export function ServiceList({ services, person, signedIn, own }: { services: Service[]; person: ProfileSummary; signedIn: boolean; own: boolean }) {
  if (services.length === 0) {
    return (
      <div className="empty">
        <HandHeart size={28} />
        <h3>No services yet</h3>
        <p>{own ? "Offer custom sets, calls or voice notes. Buyers request them and you confirm each one." : `${person.name} isn't offering services right now.`}</p>
      </div>
    );
  }
  const requestHref = (s: Service) =>
    signedIn ? `/messages/preview/${person.handle}?service=${s.id}` : `/login?next=${encodeURIComponent(`/u/${person.handle}?tab=services`)}`;
  return (
    <ul className="service-list">
      {services.map((s) => (
        <li key={s.id} className="service">
          <h3>{s.title}</h3>
          <p>{s.description}</p>
          <span className="detail"><Clock size={14} /> {s.detail}</span>
          <div className="buy">
            <span className="price">{formatPrice(s.priceCents, s.currency)}</span>
            {!own && <Link href={requestHref(s)} className="button small">Request</Link>}
          </div>
        </li>
      ))}
    </ul>
  );
}
