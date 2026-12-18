"use client";

import { createContext, useContext, useEffect, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { hueFor } from "@/lib/hue";
import type { ProfileSummary } from "@/lib/data/types";

/**
 * Who is online, from a Supabase Realtime presence channel.
 * Creators announce themselves while any page is open; everyone else only listens.
 * The channel carries account ids only; names and categories are read from the
 * public profile, and only ids that belong to a creator are shown.
 */
type Presence = { ids: Set<string>; creators: ProfileSummary[] };
const PresenceContext = createContext<Presence>({ ids: new Set(), creators: [] });

export function usePresence() {
  return useContext(PresenceContext);
}

export function PresenceProvider({ selfId, children }: { selfId: string | null; children: React.ReactNode }) {
  const [ids, setIds] = useState<Set<string>>(new Set());
  const [known, setKnown] = useState<Map<string, ProfileSummary>>(new Map());
  const asked = useRef<Set<string>>(new Set());

  useEffect(() => {
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) return;
    const supabase = createClient();
    const channel = supabase.channel("presence:creators", {
      config: { presence: selfId ? { key: selfId } : {} },
    });
    channel
      .on("presence", { event: "sync" }, () => {
        const UUID = /^[0-9a-f-]{36}$/i;
        setIds(new Set(Object.keys(channel.presenceState()).filter((k) => UUID.test(k))));
      })
      .subscribe((status) => {
        if (status === "SUBSCRIBED" && selfId) void channel.track({ since: Date.now() });
      });
    return () => {
      void supabase.removeChannel(channel);
    };
  }, [selfId]);

  // Look up names for ids we haven't seen yet.
  useEffect(() => {
    const missing = [...ids].filter((id) => !asked.current.has(id));
    if (missing.length === 0) return;
    for (const id of missing) asked.current.add(id);
    const supabase = createClient();
    void (async () => {
      const [{ data: people }, { data: creators }] = await Promise.all([
        supabase.from("public_profiles").select("id, display_name, handle, is_creator").in("id", missing),
        supabase.from("creators").select("id, tags").in("id", missing),
      ]);
      const tags = new Map((creators ?? []).map((c) => [c.id as string, (c.tags as string[] | null) ?? []]));
      setKnown((prev) => {
        const next = new Map(prev);
        for (const p of people ?? []) {
          if (!p.is_creator) continue;
          next.set(p.id, {
            id: p.id,
            handle: p.handle,
            name: p.display_name || p.handle,
            kind: "creator",
            hue: hueFor(p.handle),
            online: true,
            tags: tags.get(p.id) ?? [],
            sample: false,
          });
        }
        return next;
      });
    })();
  }, [ids]);

  const creators = [...ids].flatMap((id) => {
    const p = known.get(id);
    return p ? [p] : [];
  });
  return <PresenceContext.Provider value={{ ids, creators }}>{children}</PresenceContext.Provider>;
}

/** "Online" pill on a profile: sample profiles carry their own flag. */
export function OnlinePill({ id, online }: { id: string; online: boolean }) {
  const { ids } = usePresence();
  if (!online && !ids.has(id)) return null;
  return <span className="pill live">Online</span>;
}
