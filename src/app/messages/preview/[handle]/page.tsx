import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { Avatar } from "@/components/ui/Avatar";
import { MoreMenu } from "@/components/ui/MoreMenu";
import { BackToMessages } from "@/components/chat/BackToMessages";
import { ChatHeadStatus } from "@/components/chat/ChatHeadStatus";
import { getProfile, getSampleChat } from "@/lib/data";
import { formatPrice } from "@/lib/money";
import { PreviewChat } from "./PreviewChat";

export const metadata = { title: "Chat · Unlockd" };

export default async function PreviewChatPage({
  params,
  searchParams,
}: {
  params: Promise<{ handle: string }>;
  searchParams: Promise<{ service?: string }>;
}) {
  const { handle } = await params;
  const { service: serviceId } = await searchParams;
  await requireUser(`/messages/preview/${handle}`);
  const chat = await getSampleChat(handle);
  if (!chat) notFound();
  const profile = await getProfile(handle);
  const service = profile?.services.find((s) => s.id === serviceId);
  const draft = service ? `Hi ${chat.person.name.split(" ")[0]}, I'd like to request "${service.title}" (${formatPrice(service.priceCents, service.currency)}).` : undefined;

  return (
    <main className="chat-page">
      <header className="chat-head">
        <BackToMessages />
        <Link href={`/u/${handle}`} className="who">
          <Avatar person={chat.person} size={2.5} decorative />
          <span className="who-text">
            <b>{chat.person.name}</b>
            <ChatHeadStatus id={chat.person.id} handle={handle} online={chat.person.online} />
          </span>
        </Link>
        <div className="end">
          <MoreMenu handle={handle} name={chat.person.name} path={`/u/${handle}`} label="Chat options" copyLabel="Copy profile link" />
        </div>
      </header>
      <PreviewChat conversationId={`sample:${handle}`} initial={chat.messages} name={chat.person.name.split(" ")[0]} draft={draft} />
    </main>
  );
}
