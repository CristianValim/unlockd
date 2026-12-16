import Link from "next/link";
import { MessageCircle } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { Avatar } from "@/components/ui/Avatar";
import { getOnlineCreators, hueFor } from "@/lib/data";

export const metadata = { title: "Messages · Unlockd" };

export default async function MessagesPage() {
  const { supabase, user } = await requireUser("/messages");
  const [{ data: conversations }, online] = await Promise.all([
    supabase
      .from("conversations")
      .select("id, user_a, user_b, created_at")
      .or(`user_a.eq.${user.id},user_b.eq.${user.id}`)
      .order("created_at", { ascending: false }),
    getOnlineCreators(),
  ]);

  const otherIds = (conversations ?? []).map((c) => (c.user_a === user.id ? c.user_b : c.user_a));
  const { data: people } = otherIds.length
    ? await supabase.from("public_profiles").select("id, display_name, handle").in("id", otherIds)
    : { data: [] as { id: string; display_name: string | null; handle: string }[] };
  const byId = new Map((people ?? []).map((p) => [p.id, p]));

  return (
    <main style={{ maxWidth: "44rem" }}>
      <div className="page-head"><h1>Messages</h1></div>
      {conversations && conversations.length > 0 ? (
        <ul className="notif-list">
          {conversations.map((c) => {
            const other = byId.get(c.user_a === user.id ? c.user_b : c.user_a);
            const handle = other?.handle ?? "account";
            const name = other?.display_name || `@${handle}`;
            return (
              <li key={c.id}>
                <Link href={`/messages/${c.id}`} className="notif">
                  <Avatar person={{ name, hue: hueFor(handle), online: false, handle }} />
                  <span className="txt"><b>{name}</b><time>@{handle}</time></span>
                </Link>
              </li>
            );
          })}
        </ul>
      ) : (
        <div className="empty">
          <MessageCircle size={28} />
          <h3>No conversations yet</h3>
          <p>Start a chat from anyone&apos;s profile, or with a creator who&apos;s online now.</p>
        </div>
      )}

      {online.length > 0 && (
        <>
          <h2>Online now</h2>
          <ul className="notif-list">
            {online.map((p) => (
              <li key={p.id}>
                <Link href={p.sample ? `/messages/preview/${p.handle}` : `/u/${p.handle}`} className="notif">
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
