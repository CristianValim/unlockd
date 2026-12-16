import Link from "next/link";
import { requireUser } from "@/lib/auth";

export const metadata = { title: "Messages · Unlockd" };

export default async function MessagesPage() {
  const { supabase, user } = await requireUser("/messages");
  const { data: conversations } = await supabase
    .from("conversations")
    .select("id, buyer_id, creator_id, created_at, creators(handle)")
    .or(`buyer_id.eq.${user.id},creator_id.eq.${user.id}`)
    .order("created_at", { ascending: false });

  const buyerIds = (conversations ?? []).filter((c) => c.creator_id === user.id).map((c) => c.buyer_id);
  const { data: names } = buyerIds.length
    ? await supabase.from("public_profiles").select("id, display_name").in("id", buyerIds)
    : { data: [] as { id: string; display_name: string | null }[] };
  const nameOf = new Map((names ?? []).map((n) => [n.id, n.display_name]));

  return (
    <main className="stack">
      <h1>Messages</h1>
      <ul className="list">
        {(conversations ?? []).map((c) => {
          const creator = c.creators as unknown as { handle: string } | null;
          const label = c.creator_id === user.id ? nameOf.get(c.buyer_id) || "Buyer" : `@${creator?.handle ?? "creator"}`;
          return (
            <li key={c.id}>
              <Link href={`/messages/${c.id}`}>{label}</Link>
            </li>
          );
        })}
        {conversations?.length === 0 && (
          <li className="muted">No conversations yet. You can message a creator after buying one of their packs.</li>
        )}
      </ul>
    </main>
  );
}
