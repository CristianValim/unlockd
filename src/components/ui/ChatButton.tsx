import Link from "next/link";
import { MessageCircle } from "lucide-react";
import { StartChatButton } from "@/components/chat/StartChatButton";
import type { ProfileSummary } from "@/lib/data";

/** Opens a chat with anyone in a mini chat window. Sample people open a preview chat. */
export function ChatButton({
  person,
  signedIn,
  small,
  iconOnly,
}: {
  person: ProfileSummary;
  signedIn: boolean;
  small?: boolean;
  iconOnly?: boolean;
}) {
  const cls = `${iconOnly ? "icon-btn" : `secondary ${small ? "small" : ""}`}`;
  const content = iconOnly ? <MessageCircle size={18} /> : <><MessageCircle size={16} /> Chat</>;
  const label = `Chat with ${person.name}`;
  const target = `/messages/preview/${person.handle}`;

  if (!signedIn) {
    return (
      <Link href={`/login?next=${encodeURIComponent(person.sample ? target : `/u/${person.handle}`)}`} className={`button ${cls}`} aria-label={label}>
        {content}
      </Link>
    );
  }
  if (person.sample) {
    return (
      <Link href={target} className={`button ${cls}`} aria-label={label}>
        {content}
      </Link>
    );
  }
  return (
    <StartChatButton userId={person.id} handle={person.handle} className={cls} label={label}>
      {content}
    </StartChatButton>
  );
}
