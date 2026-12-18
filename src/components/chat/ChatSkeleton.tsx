import Link from "next/link";
import { ArrowLeft } from "lucide-react";

/** Shape of a chat while it loads, so switching chats answers at once instead of leaving the old one on screen. */
export function ChatSkeleton() {
  return (
    <main className="chat-page chat-skeleton" aria-busy="true">
      <header className="chat-head">
        <Link href="/messages" className="button icon-btn" aria-label="Back to messages"><ArrowLeft size={20} /></Link>
        <span className="sk sk-avatar" />
        <span className="sk-lines">
          <span className="sk" style={{ width: "8rem" }} />
          <span className="sk" style={{ width: "5rem" }} />
        </span>
      </header>
      <div className="chat" aria-hidden="true">
        <span className="sk sk-bubble" style={{ width: "42%" }} />
        <span className="sk sk-bubble" style={{ width: "58%" }} />
        <span className="sk sk-bubble mine" style={{ width: "36%" }} />
        <span className="sk sk-bubble" style={{ width: "48%" }} />
      </div>
      <div className="composer" aria-hidden="true">
        <span className="sk sk-input" />
      </div>
      <p className="sr-only" role="status">Loading chat…</p>
    </main>
  );
}
