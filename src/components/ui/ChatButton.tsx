import Link from "next/link";
import { MessageCircle } from "lucide-react";
import { startConversation } from "@/app/messages/actions";
import type { ProfileSummary } from "@/lib/data";

/** Opens a chat with a creator. Sample creators open a preview chat; real ones use the existing chat. */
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
    <form action={startConversation}>
      <input type="hidden" name="creator_id" value={person.id} />
      <input type="hidden" name="handle" value={person.handle} />
      <button type="submit" className={cls} aria-label={label}>{content}</button>
    </form>
  );
}
