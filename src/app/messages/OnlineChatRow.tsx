"use client";

import { useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { MessageCircle } from "lucide-react";
import { openConversation } from "@/app/_actions/inbox";
import { Avatar } from "@/components/ui/Avatar";
import type { ProfileSummary } from "@/lib/data/types";

/** A row in "Online now": always opens a chat with that person, sample or real. */
export function OnlineChatRow({ person }: { person: ProfileSummary }) {
  const [pending, start] = useTransition();
  const router = useRouter();
  const content = (
    <>
      <Avatar person={person} />
      <span className="txt"><b>{person.name}</b><time>@{person.handle}</time></span>
      <MessageCircle size={18} className="muted" aria-hidden />
    </>
  );
  if (person.sample) {
    return (
      <Link href={`/messages/preview/${person.handle}`} className="chat-row" aria-label={`Chat with ${person.name}`}>
        {content}
      </Link>
    );
  }
  return (
    <button
      type="button"
      className="chat-row"
      aria-label={`Chat with ${person.name}`}
      aria-busy={pending || undefined}
      disabled={pending}
      onClick={() =>
        start(async () => {
          const res = await openConversation(person.id);
          if ("id" in res) router.push(`/messages/${res.id}`);
          else if (res.error !== "self") router.push(`/u/${person.handle}?error=${res.error}`);
        })
      }
    >
      {content}
    </button>
  );
}
