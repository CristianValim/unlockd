import Link from "next/link";
import { MessageCircle } from "lucide-react";
import { startConversation } from "@/app/messages/actions";
import type { ProfileSummary } from "@/lib/data";

/** Opens a chat with anyone. Sample people and members open a preview chat until chat between any two accounts is in the database. */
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
      <Link href={`/login?next=${encodeURIComponent(person.sample || person.kind === "member" ? target : `/u/${person.handle}`)}`} className={`button ${cls}`} aria-label={label}>
        {content}
      </Link>
    );
  }
  if (person.sample || person.kind === "member") {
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
