"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { openConversation } from "@/app/_actions/inbox";
import { useChatDock } from "./ChatDock";

/**
 * Finds or starts the chat with someone and opens it in a mini chat window.
 * Sample people (dev data) open their preview chat in the window instead.
 * With a service, it opens the full chat with a question about that service ready to send.
 */
export function StartChatButton({
  userId,
  handle,
  sample = false,
  serviceId,
  className,
  style,
  label,
  children,
}: {
  userId: string;
  handle: string;
  sample?: boolean;
  serviceId?: string;
  className?: string;
  style?: React.CSSProperties;
  label?: string;
  children: React.ReactNode;
}) {
  const [pending, start] = useTransition();
  const dock = useChatDock();
  const router = useRouter();

  return (
    <button
      type="button"
      className={className}
      style={style}
      aria-label={label}
      aria-busy={pending || undefined}
      disabled={pending}
      onClick={() =>
        start(async () => {
          if (sample) {
            dock.open(`sample:${handle}`);
            return;
          }
          const res = await openConversation(userId);
          if ("id" in res && serviceId) router.push(`/messages/${res.id}?service=${serviceId}`);
          else if ("id" in res) dock.open(res.id);
          else if (res.error === "auth") router.push(`/login?next=${encodeURIComponent(`/u/${handle}`)}`);
          else if (res.error !== "self") router.push(`/u/${handle}?error=${res.error}`);
        })
      }
    >
      {children}
    </button>
  );
}
