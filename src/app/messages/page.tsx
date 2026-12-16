import Link from "next/link";
import { MessageCircle } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { Avatar } from "@/components/ui/Avatar";
import { getOnlineCreators } from "@/lib/data";

export const metadata = { title: "Messages · Unlockd" };

export default async function MessagesPage() {
  const { supabase, user } = await requireUser("/messages");
  const [{ data: conversations }, online] = await Promise.all([
    supabase
      .from("conversations")
      .select("id, buyer_id, creator_id, created_at, creators(handle)")
      .or(`buyer_id.eq.${user.id},creator_id.eq.${user.id}`)
      .order("created_at", { ascending: false }),
    getOnlineCreators(),
  ]);

  const buyerIds = (conversations ?? []).filter((c) => c.creator_id === user.id).map((c) => c.buyer_id);
  const { data: names } = buyerIds.length
    ? await supabase.from("public_profiles").select("id, display_name").in("id", buyerIds)
    : { data: [] as { id: string; display_name: string | null }[] };
  const nameOf = new Map((names ?? []).map((n) => [n.id, n.display_name]));

  return (
    <main style={{ maxWidth: "44rem" }}>
      <div className="page-head"><h1>Messages</h1></div>
      {conversations && conversations.length > 0 ? (
        <ul className="notif-list">
          {conversations.map((c) => {
            const creator = c.creators as unknown as { handle: string } | null;
            const label = c.creator_id === user.id ? nameOf.get(c.buyer_id) || "Buyer" : `@${creator?.handle ?? "creator"}`;
            return (
              <li key={c.id}>
                <Link href={`/messages/${c.id}`} className="notif">
                  <Avatar person={{ name: label.replace("@", ""), hue: 270, online: false, handle: "" }} />
                  <span className="txt"><b>{label}</b></span>
                </Link>
              </li>
            );
          })}
        </ul>
      ) : (
        <div className="empty">
          <MessageCircle size={28} />
          <h3>No conversations yet</h3>
          <p>Start a chat from a creator&apos;s profile, or with someone who&apos;s online now.</p>
        </div>
      )}

      {online.length > 0 && (
        <>
          <h2>Online now <span className="muted" style={{ fontWeight: 400, fontSize: "0.875rem" }}>sample</span></h2>
          <ul className="notif-list">
            {online.map((p) => (
              <li key={p.id}>
                <Link href={`/messages/preview/${p.handle}`} className="notif">
                  <Avatar person={p} />
                  <span className="txt"><b>{p.name}</b><time>@{p.handle}</time></span>
                  <MessageCircle size={18} className="muted" />
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}
    </main>
  );
}
