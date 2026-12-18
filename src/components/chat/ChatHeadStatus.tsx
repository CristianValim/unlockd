"use client";

import { usePresence } from "@/components/presence/PresenceProvider";

/** Under the name in a chat header: always their @handle, with "Online now" added while they have unlockd open. */
export function ChatHeadStatus({ id, handle, online = false }: { id: string; handle: string; online?: boolean }) {
  const { ids } = usePresence();
  return (
    <span>
      @{handle}
      {(online || ids.has(id)) && <> · <span className="online-now">Online now</span></>}
    </span>
  );
}
