import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { isAccessActive } from "@/lib/access/duration";
import { formatPrice } from "@/lib/money";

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
  packs: { id: string; title: string; creators: { handle: string } | null } | null;
};

function formatDate(iso: string) {
  return new Date(iso).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "Europe/Lisbon" });
}

function accessLabel(p: Row): { text: string; tone: "ok" | "warn" | "" } {
  if (p.status === "pending") return { text: "Payment processing", tone: "warn" };
  if (p.status === "refunded") return { text: "Refunded", tone: "" };
  if (p.status === "chargeback") return { text: "Charged back", tone: "" };
  if (isAccessActive(p)) {
    return p.access_expires_at
      ? { text: `Access until ${formatDate(p.access_expires_at)}`, tone: "ok" }
      : { text: "Unlimited access", tone: "ok" };
  }
  return { text: `Expired ${formatDate(p.access_expires_at!)}`, tone: "" };
}

export default async function LibraryPage({ searchParams }: { searchParams: Promise<{ purchase?: string }> }) {
  const { supabase, user } = await requireUser("/library");
  const { purchase: justBought } = await searchParams;
  const { data } = await supabase
    .from("purchases")
    .select("id, status, amount_cents, currency, access_days, access_expires_at, paid_at, created_at, packs(id, title, creators(handle))")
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
  const active = rows.filter((r) => isAccessActive(r));
  const past = rows.filter((r) => !isAccessActive(r));

  return (
    <main className="stack">
      <h1>Library</h1>
      {pendingNotice && (
        <p className="notice">We are waiting for the payment confirmation. Your pack will appear here as soon as it arrives.</p>
      )}

      <section>
        <h2>Your packs</h2>
        <ul className="list">
          {active.map((p) => <LibraryRow key={p.id} row={p} />)}
          {active.length === 0 && <li className="muted">Nothing here yet. <Link href="/">Browse packs</Link></li>}
        </ul>
      </section>

      {past.length > 0 && (
        <section>
          <h2>Past purchases</h2>
          <ul className="list">{past.map((p) => <LibraryRow key={p.id} row={p} />)}</ul>
        </section>
      )}
    </main>
  );
}

function LibraryRow({ row }: { row: Row }) {
  const label = accessLabel(row);
  return (
    <li className="row" style={{ justifyContent: "space-between" }}>
      <span>
        {row.packs ? <Link href={`/p/${row.packs.id}`}>{row.packs.title}</Link> : "Removed pack"}
        {row.packs?.creators && <span className="muted"> · @{row.packs.creators.handle}</span>}
      </span>
      <span className="row">
        <span className="muted">{formatPrice(row.amount_cents, row.currency)}</span>
        <span className={`badge ${label.tone}`}>{label.text}</span>
      </span>
    </li>
  );
}
