import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { isAccessActive } from "@/lib/access/duration";

type Item = { id: string; title: string; creator_id: string };
type Row = {
  id: string;
  buyer_id: string;
  status: "pending" | "paid" | "refunded" | "chargeback";
  access_expires_at: string | null;
  delivered_at: string | null;
  packs: Item | null;
  services: Item | null;
};

export type ChatContextItem = {
  key: string;
  title: string;
  detail: string;
  href: string;
  tone: "ok" | "wait" | "off" | "";
};

/** What two people in a chat have bought from each other, for the strip under the chat header. */
export type ChatContext = {
  /** Their purchases from me (I'm the creator). */
  sold: ChatContextItem[];
  /** My purchases from them. */
  bought: ChatContextItem[];
  /** I sell on Unlockd, so "hasn't bought from you" is worth saying. */
  meIsCreator: boolean;
  /** They sell on Unlockd, so a buyer can be pointed to their packs and services. */
  otherIsCreator: boolean;
};

const day = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short" });

function describe(r: Row, mine: boolean): ChatContextItem {
  if (r.packs) {
    const active = isAccessActive(r);
    return {
      key: r.id,
      title: r.packs.title,
      detail: !active ? `Access ended ${day(r.access_expires_at!)}` : r.access_expires_at ? `Access until ${day(r.access_expires_at)}` : "Unlimited access",
      href: mine ? `/p/${r.packs.id}` : `/studio/packs/${r.packs.id}`,
      tone: active ? "" : "off",
    };
  }
  const s = r.services!;
  return {
    key: r.id,
    title: s.title,
    detail: r.delivered_at ? `Delivered ${day(r.delivered_at)}` : "Order in progress",
    // Straight to this order: the buyer's library row, or the creator's open order (delivered ones leave the studio list).
    href: mine ? `/library#order-${r.id}` : r.delivered_at ? `/studio/services/${s.id}` : `/studio#order-${r.id}`,
    tone: r.delivered_at ? "ok" : "wait",
  };
}

/** Keeps the newest purchase of each pack or service. */
function latestPerItem(rows: Row[]): Row[] {
  const seen = new Set<string>();
  return rows.filter((r) => {
    const id = (r.packs ?? r.services)!.id;
    if (seen.has(id)) return false;
    seen.add(id);
    return true;
  });
}

export async function getChatContext(supabase: SupabaseClient, me: string, other: string): Promise<ChatContext> {
  const [{ data }, { data: creators }] = await Promise.all([
    supabase
      .from("purchases")
      .select("id, buyer_id, status, access_expires_at, delivered_at, packs(id, title, creator_id), services(id, title, creator_id)")
      .in("buyer_id", [me, other])
      .eq("status", "paid")
      .order("paid_at", { ascending: false })
      .limit(100)
      .returns<Row[]>(),
    supabase.from("public_profiles").select("id, is_creator").in("id", [me, other]),
  ]);
  const isCreator = (id: string) => Boolean(creators?.find((p) => p.id === id)?.is_creator);
  const rows = (data ?? []).filter((r) => r.packs || r.services);
  const creatorOf = (r: Row) => (r.packs ?? r.services)!.creator_id;
  return {
    sold: latestPerItem(rows.filter((r) => r.buyer_id === other && creatorOf(r) === me)).map((r) => describe(r, false)),
    bought: latestPerItem(rows.filter((r) => r.buyer_id === me && creatorOf(r) === other)).map((r) => describe(r, true)),
    meIsCreator: isCreator(me),
    otherIsCreator: isCreator(other),
  };
}
