import Link from "next/link";
import { MessagesSquare } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { getConversations, getOnlineCreators } from "@/lib/data";
import { ChatRowContent } from "@/components/shell/InboxPopover";
import { OnlineChatRow } from "./OnlineChatRow";

export const metadata = { title: "Messages · Unlockd" };

const WAITING_SHOWN = 5;

/**
 * Right-hand side of the messages page when no chat is open (the chat list is in the layout):
 * the chats where the other person spoke last, then people online you aren't chatting with yet.
 */
export default async function MessagesPage() {
  await requireUser("/messages");
  const [online, chats] = await Promise.all([getOnlineCreators(), getConversations()]);
  const written = chats.filter((c) => c.lastMessage);
  const waiting = written.filter((c) => !c.lastMessage!.mine);
  const chatting = new Set(written.map((c) => c.other.handle));
  const newPeople = online.filter((p) => !chatting.has(p.handle));

  return (
    <main className="msgs-blank">
      {waiting.length > 0 ? (
        <section className="msgs-waiting" aria-labelledby="waiting-h">
          <h2 id="waiting-h">
            Waiting on your reply <span className="num">{waiting.length}</span>
          </h2>
          <ul className="inbox-list">
            {waiting.slice(0, WAITING_SHOWN).map((c) => (
              <li key={c.id}>
                <Link
                  href={c.id.startsWith("sample:") ? `/messages/preview/${c.id.slice(7)}` : `/messages/${c.id}`}
                  className="chat-row"
                  data-unread={c.unread > 0}
                >
                  <ChatRowContent chat={c} />
                </Link>
              </li>
            ))}
          </ul>
          {waiting.length > WAITING_SHOWN && (
            <p className="msgs-waiting-more">{waiting.length - WAITING_SHOWN} more in your chat list.</p>
          )}
        </section>
      ) : (
        <div className="msgs-pick">
          <MessagesSquare size={30} />
          <h2>{written.length ? "You're all caught up" : "Pick a chat"}</h2>
          <p>
            {written.length
              ? "You've replied to everyone. Pick a chat from your list to keep talking."
              : "Choose a chat from your list, or start one from anyone's profile."}
          </p>
        </div>
      )}

      {newPeople.length > 0 && (
        <section className="msgs-online" aria-labelledby="online-h">
          <h2 id="online-h">Online now</h2>
          <ul className="notif-list">
            {newPeople.map((p) => (
              <li key={p.id}>
                <OnlineChatRow person={p} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </main>
  );
}
