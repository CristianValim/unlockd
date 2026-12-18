import { MessagesSquare } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { getOnlineCreators } from "@/lib/data";
import { OnlineChatRow } from "./OnlineChatRow";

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
        <p>Choose a chat from your list, or start one from anyone&apos;s profile.</p>
      </div>

      {online.length > 0 && (
        <section className="msgs-online">
          <h2>Online now</h2>
          <ul className="notif-list">
            {online.map((p) => (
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
