import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ShoppingBag } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { Avatar } from "@/components/ui/Avatar";
import { MoreMenu } from "@/components/ui/MoreMenu";
import { hueFor, isBlocked } from "@/lib/data";
import { getChatContext, type ChatContext, type ChatContextItem } from "@/lib/data/chat-context";
import { ChatThread, type Message } from "@/components/chat/ChatThread";
import { ChatHeadStatus } from "@/components/chat/ChatHeadStatus";

export const metadata = { title: "Conversation · Unlockd" };

export default async function ConversationPage({ params }: { params: Promise<{ conversationId: string }> }) {
  const { conversationId } = await params;
  const { supabase, user } = await requireUser(`/messages/${conversationId}`);

  const { data: conversation } = await supabase
    .from("conversations")
    .select("id, user_a, user_b")
    .eq("id", conversationId)
    .maybeSingle();
  if (!conversation) notFound();

  const otherId = conversation.user_a === user.id ? conversation.user_b : conversation.user_a;
  const [{ data: messages }, { data: other }, { data: blocked }, context] = await Promise.all([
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
  ]);

  const handle = other?.handle ?? "account";
  const name = other?.display_name || `@${handle}`;
  // A closed chat offers Unblock only to the person who blocked.
  const iBlocked = blocked ? await isBlocked(handle) : false;

  return (
    <main className="chat-page">
      <header className="chat-head">
        <Link href="/messages" className="button icon-btn" aria-label="Back to messages"><ArrowLeft size={20} /></Link>
        <Avatar person={{ id: otherId, name, hue: hueFor(handle), online: false, handle }} link />
        <Link href={`/u/${handle}`} className="who">
          <b>{name}</b>
          <ChatHeadStatus id={otherId} handle={handle} />
        </Link>
        <div className="end">
          <MoreMenu handle={handle} name={name} path={`/u/${handle}`} label="Chat options" />
        </div>
      </header>
      <ContextStrip context={context} />
      <ChatThread conversationId={conversation.id} userId={user.id} otherName={name} initial={messages ?? []} canSend={!blocked} blockedHandle={iBlocked ? handle : undefined} />
    </main>
  );
}

/** What the two of you have bought from each other, so neither has to look it up before replying. */
function ContextStrip({ context }: { context: ChatContext }) {
  const { sold, bought, meIsCreator } = context;
  if (!sold.length && !bought.length && !meIsCreator) return null;
  return (
    <section className="chat-context" aria-label="Purchases between you">
      {sold.length > 0 && <Group label="Bought from you" items={sold} />}
      {bought.length > 0 && <Group label="You bought" items={bought} />}
      {!sold.length && !bought.length && (
        <p className="ctx-none"><ShoppingBag size={14} aria-hidden /> Hasn&apos;t bought from you yet</p>
      )}
    </section>
  );
}

const SHOWN = 3;

function Group({ label, items }: { label: string; items: ChatContextItem[] }) {
  return (
    <div className="ctx-group">
      <span className="ctx-label"><ShoppingBag size={14} aria-hidden /> {label}</span>
      <ul>
        {items.slice(0, SHOWN).map((i) => (
          <li key={i.key}>
            <Link href={i.href} className="ctx-item" data-tone={i.tone || undefined}>
              <b>{i.title}</b>
              <span>{i.detail}</span>
            </Link>
          </li>
        ))}
        {items.length > SHOWN && <li className="ctx-more">+{items.length - SHOWN} more</li>}
      </ul>
    </div>
  );
}
