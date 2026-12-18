import { getConversations } from "@/lib/data";
import { MessagesSplit } from "./MessagesSplit";

/** Chat list on the left of every messages page; the open chat (or a prompt) on the right. */
export default async function MessagesLayout({ children }: { children: React.ReactNode }) {
  const chats = await getConversations();
  return <MessagesSplit initial={chats}>{children}</MessagesSplit>;
}
