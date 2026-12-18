import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { Avatar } from "@/components/ui/Avatar";
import { MoreMenu } from "@/components/ui/MoreMenu";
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
        <Link href="/messages" className="button icon-btn" aria-label="Back to messages"><ArrowLeft size={20} /></Link>
        <Avatar person={chat.person} size={2.5} link />
        <Link href={`/u/${handle}`} className="who">
          <b>{chat.person.name}</b>
          <span>{chat.person.online ? "Online now" : `@${handle}`}</span>
        </Link>
        <div className="end">
          <MoreMenu handle={handle} name={chat.person.name} path={`/u/${handle}`} label="Chat options" />
        </div>
      </header>
      <PreviewChat conversationId={`sample:${handle}`} initial={chat.messages} name={chat.person.name.split(" ")[0]} draft={draft} />
    </main>
  );
}
