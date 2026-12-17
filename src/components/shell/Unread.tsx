"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type Counts = { notifications: number; messages: number };
type Unread = Counts & { refresh: () => void };
const UnreadContext = createContext<Unread>({ notifications: 0, messages: 0, refresh: () => {} });

export function useUnread() {
  return useContext(UnreadContext);
}

/**
 * Unread notifications and messages for the badges. Starts from the server's numbers,
 * then recounts whenever a notification or message arrives (Supabase Realtime) and on
 * every page change, since opening a chat or the notifications page reads them.
 */
export function UnreadProvider({
  userId,
  initial,
  sampleNotifications = 0,
  children,
}: {
  userId: string | null;
  initial: Counts;
  sampleNotifications?: number;
  children: React.ReactNode;
}) {
  const [counts, setCounts] = useState<Counts>(initial);
  const pathname = usePathname();

  useEffect(() => setCounts(initial), [initial.notifications, initial.messages]); // eslint-disable-line react-hooks/exhaustive-deps

  const refresh = useCallback(() => {
    if (!userId) return;
    void (async () => {
      const { data, error } = await createClient().rpc("my_unread_counts").single<{ notifications: number; messages: number }>();
      if (error || !data) return;
      setCounts({ notifications: Number(data.notifications) + sampleNotifications, messages: Number(data.messages) });
    })();
  }, [userId, sampleNotifications]);

  useEffect(() => {
    refresh();
  }, [pathname, refresh]);

  useEffect(() => {
    if (!userId) return;
    const supabase = createClient();
    const channel = supabase
      .channel(`unread:${userId}`)
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "notifications", filter: `user_id=eq.${userId}` }, refresh)
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "messages" }, (payload) => {
        if ((payload.new as { sender_id?: string }).sender_id !== userId) refresh();
      })
      .subscribe();
    return () => {
      void supabase.removeChannel(channel);
    };
  }, [userId, refresh]);

  return <UnreadContext.Provider value={{ ...counts, refresh }}>{children}</UnreadContext.Provider>;
}

/** Bell in the mobile top bar, with a dot while something is unread. */
export function BellDot() {
  const { notifications } = useUnread();
  return notifications > 0 ? <span className="dot" /> : null;
}
