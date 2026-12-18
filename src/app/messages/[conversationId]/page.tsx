import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { Avatar } from "@/components/ui/Avatar";
import { MoreMenu } from "@/components/ui/MoreMenu";
import { hueFor } from "@/lib/data";
import { ChatThread, type Message } from "@/components/chat/ChatThread";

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
  const [{ data: messages }, { data: other }, { data: blocked }] = await Promise.all([
    supabase
      .from("messages")
      .select("id, sender_id, body, created_at")
      .eq("conversation_id", conversationId)
      .order("created_at")
      .limit(500)
      .returns<Message[]>(),
    supabase.from("public_profiles").select("display_name, handle").eq("id", otherId).maybeSingle(),
    supabase.rpc("is_blocked_between", { a: user.id, b: otherId }),
  ]);

  const handle = other?.handle ?? "account";
  const name = other?.display_name || `@${handle}`;

  return (
    <main className="chat-page">
      <header className="chat-head">
        <Link href="/messages" className="button icon-btn" aria-label="Back to messages"><ArrowLeft size={20} /></Link>
        <Avatar person={{ name, hue: hueFor(handle), online: false, handle }} link />
        <Link href={`/u/${handle}`} className="who">
          <b>{name}</b>
          <span>@{handle}</span>
        </Link>
        <div className="end">
          <MoreMenu handle={handle} name={name} path={`/u/${handle}`} label="Chat options" />
        </div>
      </header>
      <ChatThread conversationId={conversation.id} userId={user.id} initial={messages ?? []} canSend={!blocked} />
    </main>
  );
}
