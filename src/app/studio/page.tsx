import { focusPos } from "@/lib/thumb-focus";
import Link from "next/link";
import { BadgeCheck, HandHeart, Images, MessageCircle, Plus, ShieldAlert, Wallet } from "lucide-react";
import { requireCreator } from "@/lib/creator";
import { formatAccessShort } from "@/lib/access/duration";
import { formatPrice } from "@/lib/money";
import { thumbnailUrl } from "@/lib/storage/thumbnails";
import { timeAgo } from "@/lib/format";
import { SampleArt } from "@/components/ui/SampleArt";
import { startConversation } from "@/app/messages/actions";
import { verifyIdentity } from "./actions";
import { markDelivered } from "./services/actions";
import { CreatorProfileForm } from "./StudioForms";

export const metadata = { title: "Studio · Unlockd" };

type Order = {
  id: string;
  buyer_id: string | null;
  request_note: string | null;
  delivered_at: string | null;
  paid_at: string | null;
  services: { title: string } | null;
};

export default async function StudioPage({ searchParams }: { searchParams: Promise<{ kyc?: string }> }) {
  const { supabase, creator } = await requireCreator();
  const { kyc } = await searchParams;
  const [{ data: packs }, { data: services }, { data: orders }] = await Promise.all([
    supabase
      .from("packs")
      .select("id, title, price_cents, currency, access_days, status, thumbnail_key, thumbnail_scan, thumb_x, thumb_y")
      .eq("creator_id", creator.id)
      .order("created_at", { ascending: false }),
    supabase
      .from("services")
      .select("id, title, price_cents, currency, delivery, status, thumbnail_key, thumbnail_scan, thumb_x, thumb_y")
      .eq("creator_id", creator.id)
      .order("created_at", { ascending: false }),
    supabase
      .from("purchases")
      .select("id, buyer_id, request_note, delivered_at, paid_at, services!inner(title, creator_id)")
      .eq("services.creator_id", creator.id)
      .eq("status", "paid")
      .order("paid_at", { ascending: false })
      .limit(30)
      .returns<Order[]>(),
  ]);
  const buyerIds = [...new Set((orders ?? []).map((o) => o.buyer_id).filter((x): x is string => !!x))];
  const { data: buyers } = buyerIds.length
    ? await supabase.from("public_profiles").select("id, display_name, handle").in("id", buyerIds)
    : { data: [] as { id: string; display_name: string | null; handle: string }[] };
  const buyerOf = new Map((buyers ?? []).map((b) => [b.id, b]));
  const [packThumbs, serviceThumbs] = await Promise.all([
    Promise.all((packs ?? []).map((p) => thumbnailUrl(p.thumbnail_key, p.thumbnail_scan))),
    Promise.all((services ?? []).map((s) => thumbnailUrl(s.thumbnail_key, s.thumbnail_scan))),
  ]);
  const open = (orders ?? []).filter((o) => !o.delivered_at);
  const verified = creator.kyc_status === "verified";

  return (
    <main>
      <div className="page-head">
        <h1>Studio</h1>
        <div className="row">
          <Link href={`/u/${creator.handle}`} className="button ghost small">View my profile</Link>
          <Link href="/studio/earnings" className="button secondary small"><Wallet size={15} /> Earnings</Link>
        </div>
      </div>

      {!verified && (
        <section className="callout" aria-labelledby="kyc-h">
          <ShieldAlert size={22} />
          <div>
            <h2 id="kyc-h">{creator.kyc_status === "pending" ? "Identity check in progress" : "Verify your identity to start selling"}</h2>
            <p>You can prepare packs and services as drafts now. Publishing needs a verified identity.</p>
            {kyc === "unavailable" && <p className="error">Identity verification isn&apos;t available yet. Try again later.</p>}
          </div>
          {creator.kyc_status !== "pending" && (
            <form action={verifyIdentity}><button type="submit" className="small">Verify identity</button></form>
          )}
        </section>
      )}
      {verified && (
        <p className="muted" style={{ display: "flex", gap: "0.4rem", alignItems: "center", marginTop: 0 }}>
          <BadgeCheck size={16} style={{ color: "var(--ok)" }} /> Identity verified. You can publish packs and services.
        </p>
      )}

      {open.length > 0 && (
        <section aria-labelledby="orders-h">
          <h2 id="orders-h">Orders to deliver <span className="muted num" style={{ fontWeight: 500 }}>{open.length}</span></h2>
          <ul className="rows">
            {open.map((o) => {
              const buyer = o.buyer_id ? buyerOf.get(o.buyer_id) : undefined;
              return (
                <li key={o.id} className="order">
                  <div className="order-main">
                    <b>{o.services?.title}</b>
                    <span className="muted">
                      {buyer ? `${buyer.display_name || `@${buyer.handle}`}` : "Deleted account"} · paid {o.paid_at ? timeAgo(o.paid_at) : ""}
                    </span>
                    {o.request_note && <p className="order-note">“{o.request_note}”</p>}
                  </div>
                  <div className="order-actions">
                    {buyer && (
                      <form action={startConversation}>
                        <input type="hidden" name="user_id" value={buyer.id} />
                        <input type="hidden" name="handle" value={buyer.handle} />
                        <button type="submit" className="secondary small"><MessageCircle size={15} /> Message</button>
                      </form>
                    )}
                    <form action={markDelivered}>
                      <input type="hidden" name="purchase_id" value={o.id} />
                      <button type="submit" className="small">Mark delivered</button>
                    </form>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      <section aria-labelledby="packs-h">
        <div className="section-head">
          <h2 id="packs-h">Packs</h2>
          <Link href="/studio/packs/new" className="button small"><Plus size={15} /> New pack</Link>
        </div>
        {packs && packs.length > 0 ? (
          <div className="pack-grid">
            {packs.map((p, i) => (
              <Link key={p.id} href={`/studio/packs/${p.id}`} className="pack-card">
                <span className="cover">
                  {packThumbs[i] ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={packThumbs[i]!} alt="" className="cover-img" style={{ objectPosition: focusPos(p.thumb_x, p.thumb_y) }} />
                  ) : (
                    <SampleArt seed={i + 3} ratio={4 / 3} label={p.thumbnail_scan === "pending" ? "Scanning thumbnail" : "No thumbnail"} />
                  )}
                </span>
                <span className="body">
                  <span className="row2" style={{ marginTop: 0 }}>
                    <h3>{p.title}</h3>
                    <span className={`status ${p.status === "published" ? "paid" : p.status === "suspended" ? "refunded" : "pending"}`}>{p.status}</span>
                  </span>
                  <span className="row2">
                    <span className="price">{formatPrice(p.price_cents, p.currency)}</span>
                    <span className="dur">{formatAccessShort(p.access_days)}</span>
                  </span>
                </span>
              </Link>
            ))}
          </div>
        ) : (
          <div className="empty">
            <Images size={28} />
            <h3>No packs yet</h3>
            <p>A pack is a set of photos, videos or files sold for one price. You choose how long buyers keep access.</p>
            <Link href="/studio/packs/new" className="button small">Create a pack</Link>
          </div>
        )}
      </section>

      <section aria-labelledby="services-h">
        <div className="section-head">
          <h2 id="services-h">Services</h2>
          <Link href="/studio/services/new" className="button small"><Plus size={15} /> New service</Link>
        </div>
        {services && services.length > 0 ? (
          <ul className="service-list">
            {services.map((s, i) => (
              <li key={s.id}>
                <Link href={`/studio/services/${s.id}`} className="service with-thumb">
                  <span className="s-thumb">
                    {serviceThumbs[i] ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={serviceThumbs[i]!} alt="" style={{ objectPosition: focusPos(s.thumb_x, s.thumb_y) }} />
                    ) : (
                      <SampleArt seed={i + 40} ratio={1} label={null} />
                    )}
                  </span>
                  <span className="s-text">
                    <h3>{s.title}</h3>
                    {s.delivery && <span className="detail">{s.delivery}</span>}
                  </span>
                  <span className="buy">
                    <span className="price">{formatPrice(s.price_cents, s.currency)}</span>
                    <span className={`status ${s.status === "published" ? "paid" : s.status === "suspended" ? "refunded" : "pending"}`}>{s.status}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <div className="empty">
            <HandHeart size={28} />
            <h3>No services yet</h3>
            <p>Offer things you make to order, like custom sets, calls or voice notes. Buyers pay first and tell you what they want.</p>
            <Link href="/studio/services/new" className="button small">Create a service</Link>
          </div>
        )}
      </section>

      <section aria-labelledby="profile-h">
        <h2 id="profile-h">Seller profile</h2>
        <p className="muted" style={{ marginTop: "-0.4rem" }}>
          Shown on your profile once you publish. Your name and username are in <Link href="/account">account settings</Link>.
        </p>
        <div className="panel" style={{ maxWidth: "32rem" }}>
          <CreatorProfileForm bio={creator.bio ?? ""} tags={creator.tags ?? []} />
        </div>
      </section>
    </main>
  );
}
