import Link from "next/link";
import { MessageCircle } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { Avatar } from "@/components/ui/Avatar";
import { ChatRowContent } from "@/components/shell/InboxPopover";
import { getConversations, getOnlineCreators } from "@/lib/data";

export const metadata = { title: "Messages · Unlockd" };

export default async function MessagesPage() {
  await requireUser("/messages");
  const [chats, online] = await Promise.all([getConversations(), getOnlineCreators()]);

  return (
    <main style={{ maxWidth: "44rem" }}>
      <div className="page-head"><h1>Messages</h1></div>
      {chats.length > 0 ? (
        <ul className="notif-list">
          {chats.map((c) => (
            <li key={c.id}>
              <Link href={`/messages/${c.id}`} className="chat-row" data-unread={c.unread > 0}>
                <ChatRowContent chat={c} />
              </Link>
            </li>
          ))}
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
