import Link from "next/link";
import { MessageCircle, MessagesSquare } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { Avatar } from "@/components/ui/Avatar";
import { getOnlineCreators } from "@/lib/data";

export const metadata = { title: "Messages · Unlockd" };

/** Right-hand side of the messages page when no chat is open (the chat list is in the layout). */
export default async function MessagesPage() {
  await requireUser("/messages");
  const online = await getOnlineCreators();

  return (
    <main className="msgs-blank">
      <div className="msgs-pick">
        <MessagesSquare size={30} />
        <h2>Pick a chat</h2>
        <p>Choose someone on the left, or start a chat from anyone&apos;s profile.</p>
      </div>

      {online.length > 0 && (
        <section className="msgs-online">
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
        </section>
      )}
    </main>
  );
}
