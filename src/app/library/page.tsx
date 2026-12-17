import Link from "next/link";
import { HandHeart, LibraryBig, MessageCircle } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { isAccessActive } from "@/lib/access/duration";
import { formatPrice } from "@/lib/money";
import { thumbnailUrl } from "@/lib/storage/thumbnails";
import { hueFor } from "@/lib/data";
import { focusPos } from "@/lib/thumb-focus";
import { SampleArt } from "@/components/ui/SampleArt";
import { startConversation } from "@/app/messages/actions";
import { FeedbackForm } from "./FeedbackForm";

export const metadata = { title: "Library · Unlockd" };

type Row = {
  id: string;
  status: "pending" | "paid" | "refunded" | "chargeback";
  amount_cents: number;
  currency: string;
  access_days: number | null;
  access_expires_at: string | null;
  paid_at: string | null;
  created_at: string;
  request_note: string | null;
  delivered_at: string | null;
  packs: { id: string; title: string; thumbnail_key: string | null; thumbnail_scan: string; thumb_x: number; thumb_y: number; creators: { id: string; handle: string } | null } | null;
  services: { id: string; title: string; thumbnail_key: string | null; thumbnail_scan: string; thumb_x: number; thumb_y: number; creators: { id: string; handle: string } | null } | null;
};

const fmt = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Europe/Lisbon" });

function packStatus(p: Row): { text: string; tone: string } {
  if (p.status === "refunded") return { text: "Refunded", tone: "refunded" };
  if (p.status === "chargeback") return { text: "Charged back", tone: "refunded" };
  if (isAccessActive(p)) return p.access_expires_at ? { text: `Until ${fmt(p.access_expires_at)}`, tone: "paid" } : { text: "Unlimited", tone: "paid" };
  return { text: `Expired ${fmt(p.access_expires_at!)}`, tone: "" };
}

export default async function LibraryPage({ searchParams }: { searchParams: Promise<{ purchase?: string }> }) {
  const { supabase, user } = await requireUser("/library");
  const { purchase: justBought } = await searchParams;
  const { data } = await supabase
    .from("purchases")
    .select(
      "id, status, amount_cents, currency, access_days, access_expires_at, paid_at, created_at, request_note, delivered_at, packs(id, title, thumbnail_key, thumbnail_scan, thumb_x, thumb_y, creators(id, handle)), services(id, title, thumbnail_key, thumbnail_scan, thumb_x, thumb_y, creators(id, handle))",
    )
    .eq("buyer_id", user.id)
    .neq("status", "pending")
    .order("created_at", { ascending: false })
    .returns<Row[]>();

  let pendingNotice = false;
  if (justBought) {
    const { data: p } = await supabase.from("purchases").select("status").eq("id", justBought).eq("buyer_id", user.id).maybeSingle();
    pendingNotice = p?.status === "pending";
  }

  const rows = data ?? [];
  const packRows = rows.filter((r) => r.packs);
  const active = packRows.filter((r) => isAccessActive(r));
  const past = packRows.filter((r) => !isAccessActive(r));
  const orders = rows.filter((r) => r.services);
  // Paid packs and delivered services the buyer hasn't reviewed yet.
  const reviewable = rows.filter((r) => r.status === "paid" && (r.packs || r.delivered_at));
  const { data: reviewed } = reviewable.length
    ? await supabase.from("feedback").select("purchase_id").in("purchase_id", reviewable.map((r) => r.id))
    : { data: [] as { purchase_id: string }[] };
  const reviewedIds = new Set((reviewed ?? []).map((r) => r.purchase_id));
  const toReview = reviewable.filter((r) => !reviewedIds.has(r.id)).slice(0, 10);
  const thumbs = new Map(
    await Promise.all(
      rows.map(async (r) => {
        const t = r.packs ?? r.services;
        return [r.id, await thumbnailUrl(t?.thumbnail_key, t?.thumbnail_scan)] as const;
      }),
    ),
  );

  return (
    <main>
      <div className="page-head"><h1>Library</h1></div>
      {pendingNotice && (
        <p className="notice" role="status">We&apos;re waiting for the payment confirmation. Your purchase appears here as soon as it arrives.</p>
      )}

      <section aria-labelledby="packs-h">
        <h2 id="packs-h" style={{ marginTop: 0 }}>Your packs</h2>
        {active.length > 0 ? (
          <div className="pack-grid">
            {active.map((r) => <PackTile key={r.id} row={r} thumb={thumbs.get(r.id) ?? null} />)}
          </div>
        ) : (
          <div className="empty">
            <LibraryBig size={28} />
            <h3>No packs yet</h3>
            <p>Packs you buy show up here, with how long your access lasts.</p>
            <Link href="/explore" className="button small">Find creators</Link>
          </div>
        )}
      </section>

      {orders.length > 0 && (
        <section aria-labelledby="orders-h">
          <h2 id="orders-h">Your orders</h2>
          <ul className="rows">
            {orders.map((r) => {
              const s = r.services!;
              const delivered = !!r.delivered_at;
              const state =
                r.status !== "paid" ? { text: r.status === "refunded" ? "Refunded" : "Charged back", tone: "refunded" }
                : delivered ? { text: `Delivered ${fmt(r.delivered_at!)}`, tone: "paid" }
                : { text: "Waiting for delivery", tone: "pending" };
              return (
                <li key={r.id} className="order">
                  <span className="s-thumb">
                    {thumbs.get(r.id) ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={thumbs.get(r.id)!} alt="" style={{ objectPosition: focusPos(s.thumb_x, s.thumb_y) }} />
                    ) : (
                      <SampleArt seed={hueFor(s.id)} ratio={1} label={null} />
                    )}
                  </span>
                  <div className="order-main">
                    <Link href={`/s/${s.id}`}><b>{s.title}</b></Link>
                    <span className="muted">
                      {s.creators ? `@${s.creators.handle} · ` : ""}{formatPrice(r.amount_cents, r.currency)} · {fmt(r.created_at)}
                    </span>
                    {r.request_note && <p className="order-note">“{r.request_note}”</p>}
                  </div>
                  <div className="order-actions">
                    <span className={`status ${state.tone}`}>{state.text}</span>
                    {s.creators && (
                      <form action={startConversation}>
                        <input type="hidden" name="user_id" value={s.creators.id} />
                        <input type="hidden" name="handle" value={s.creators.handle} />
                        <button type="submit" className="secondary small"><MessageCircle size={15} /> Message</button>
                      </form>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {toReview.length > 0 && (
        <section aria-labelledby="review-h">
          <h2 id="review-h">Rate your purchases</h2>
          <p className="muted" style={{ margin: "-0.4rem 0 0.9rem", fontSize: "0.875rem" }}>Your rating and name appear on the creator&apos;s Feedback tab.</p>
          <ul className="rows">
            {toReview.map((r) => {
              const item = (r.packs ?? r.services)!;
              return (
                <li key={r.id} className="order review">
                  <div className="order-main">
                    <b>{item.title}</b>
                    <span className="muted">{item.creators ? `@${item.creators.handle} · ` : ""}{r.packs ? "Pack" : "Service"}</span>
                  </div>
                  <FeedbackForm purchaseId={r.id} title={item.title} />
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {past.length > 0 && (
        <section aria-labelledby="past-h">
          <h2 id="past-h">Expired and refunded</h2>
          <div className="pack-grid">
            {past.map((r) => <PackTile key={r.id} row={r} thumb={thumbs.get(r.id) ?? null} />)}
          </div>
        </section>
      )}
      {rows.length === 0 && (
        <p className="sample-note"><HandHeart size={14} /> Services you order also appear here, with their delivery status.</p>
      )}
    </main>
  );
}

function PackTile({ row, thumb }: { row: Row; thumb: string | null }) {
  const p = row.packs!;
  const st = packStatus(row);
  return (
    <Link href={`/p/${p.id}`} className="pack-card">
      <span className="cover">
        {thumb ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={thumb} alt="" className="cover-img" style={{ objectPosition: focusPos(p.thumb_x, p.thumb_y) }} />
        ) : (
          <SampleArt seed={hueFor(p.id)} ratio={4 / 3} label={null} />
        )}
      </span>
      <span className="body">
        <h3>{p.title}</h3>
        {p.creators && <span className="dur">@{p.creators.handle}</span>}
        <span className="row2">
          <span className="num muted" style={{ fontSize: "0.8125rem" }}>{formatPrice(row.amount_cents, row.currency)}</span>
          <span className={`status ${st.tone}`}>{st.text}</span>
        </span>
      </span>
    </Link>
  );
}
