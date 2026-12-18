import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { Avatar } from "@/components/ui/Avatar";
import { MoreMenu } from "@/components/ui/MoreMenu";
import { hueFor, isBlocked } from "@/lib/data";
import { getChatContext } from "@/lib/data/chat-context";
import { formatPrice } from "@/lib/money";
import { ChatThread, type Message } from "@/components/chat/ChatThread";
import { ChatHeadStatus } from "@/components/chat/ChatHeadStatus";
import { ContextStrip } from "@/components/chat/ContextStrip";
import { BackToMessages } from "@/components/chat/BackToMessages";

export const metadata = { title: "Conversation · unlockd" };

export default async function ConversationPage({
  params,
  searchParams,
}: {
  params: Promise<{ conversationId: string }>;
  searchParams: Promise<{ service?: string }>;
}) {
  const { conversationId } = await params;
  const { service: serviceId } = await searchParams;
  const { supabase, user } = await requireUser(`/messages/${conversationId}`);

  const { data: conversation } = await supabase
    .from("conversations")
    .select("id, user_a, user_b")
    .eq("id", conversationId)
    .maybeSingle();
  if (!conversation) notFound();

  const otherId = conversation.user_a === user.id ? conversation.user_b : conversation.user_a;
  const [{ data: messages }, { data: other }, { data: blocked }, context, { data: service }] = await Promise.all([
    supabase
      .from("messages")
      .select("id, sender_id, body, created_at")
      .eq("conversation_id", conversationId)
      .order("created_at")
      .limit(500)
      .returns<Message[]>(),
    supabase.from("public_profiles").select("display_name, handle").eq("id", otherId).maybeSingle(),
    supabase.rpc("is_blocked_between", { a: user.id, b: otherId }),
    getChatContext(supabase, user.id, otherId),
    // "Ask about it" on a service page opens the chat with a question about that service ready to send.
    serviceId
      ? supabase.from("services").select("title, price_cents, currency").eq("id", serviceId).eq("creator_id", otherId).maybeSingle()
      : Promise.resolve({ data: null }),
  ]);

  const handle = other?.handle ?? "account";
  const name = other?.display_name || `@${handle}`;
  // A closed chat offers Unblock only to the person who blocked.
  const iBlocked = blocked ? await isBlocked(handle) : false;
  const draft = service
    ? `Hi ${name.split(" ")[0]}, I'd like to ask about "${service.title}" (${formatPrice(service.price_cents, service.currency)}).`
    : undefined;

  return (
    <main className="chat-page">
      <header className="chat-head">
        <BackToMessages />
        <Link href={`/u/${handle}`} className="who">
          <Avatar person={{ id: otherId, name, hue: hueFor(handle), online: false, handle }} decorative />
          <span className="who-text">
            <b>{name}</b>
            <ChatHeadStatus id={otherId} handle={handle} />
          </span>
        </Link>
        <div className="end">
          <MoreMenu handle={handle} name={name} path={`/u/${handle}`} label="Chat options" copyLabel="Copy profile link" />
        </div>
      </header>
      <ContextStrip context={context} handle={handle} />
      <ChatThread
        conversationId={conversation.id}
        userId={user.id}
        otherName={name}
        initial={messages ?? []}
        canSend={!blocked}
        blockedHandle={iBlocked ? handle : undefined}
        draft={draft}
      />
    </main>
  );
}
