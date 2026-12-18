"use client";

import { usePresence } from "@/components/presence/PresenceProvider";

/** Under the name in a chat header: "Online now" while they have Unlockd open, otherwise their @handle. */
export function ChatHeadStatus({ id, handle }: { id: string; handle: string }) {
  const { ids } = usePresence();
  return <span>{ids.has(id) ? "Online now" : `@${handle}`}</span>;
}
