"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Maximize2, Minus, X } from "lucide-react";
import { loadChat, loadSampleChat, type LoadedChat, type LoadedSampleChat } from "@/app/_actions/inbox";
import { PreviewChat } from "@/app/messages/preview/[handle]/PreviewChat";
import { Avatar } from "@/components/ui/Avatar";
import { MoreMenu } from "@/components/ui/MoreMenu";
import { ChatThread } from "./ChatThread";

type Win = { id: string; minimized: boolean };
type Dock = {
  /**
   * Opens a chat in a mini window (wide screens) or on its own page (phones).
   * Takes a conversation id, or "sample:<handle>" for a sample person's preview chat.
   */
  open: (conversationId: string) => void;
};

const DockContext = createContext<Dock>({ open: () => {} });
export const useChatDock = () => useContext(DockContext);

const SAMPLE = "sample:";
const fullPage = (id: string) => (id.startsWith(SAMPLE) ? `/messages/preview/${id.slice(SAMPLE.length)}` : `/messages/${id}`);

const STORAGE_KEY = "ul_chat_dock";
const WIDE = "(min-width: 901px)";

function maxWindows() {
  if (typeof window === "undefined") return 3;
  return window.innerWidth >= 1400 ? 3 : window.innerWidth >= 1100 ? 2 : 1;
}

/**
 * Mini chat windows in the bottom-right corner, like a desktop messenger. Chats open
 * here by default; "Open messages" and the expand button lead to the full page instead.
 * Hidden on the messages pages and on phones, where chats always open full screen.
 */
export function ChatDockProvider({ enabled, children }: { enabled: boolean; children: React.ReactNode }) {
  const [wins, setWins] = useState<Win[]>([]);
  const [restored, setRestored] = useState(false);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!enabled) return;
    try {
      const saved = JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? "[]") as Win[];
      if (Array.isArray(saved)) setWins(saved.filter((w) => typeof w?.id === "string").slice(0, maxWindows()));
    } catch {}
    setRestored(true);
  }, [enabled]);

  useEffect(() => {
    if (restored) sessionStorage.setItem(STORAGE_KEY, JSON.stringify(wins));
  }, [wins, restored]);

  const open = useCallback(
    (id: string) => {
      if (!enabled || !window.matchMedia(WIDE).matches || pathname.startsWith("/messages")) {
        router.push(fullPage(id));
        return;
      }
      setWins((prev) => {
        // Newest window sits nearest the corner; the oldest closes when there is no room.
        const rest = prev.filter((w) => w.id !== id);
        return [{ id, minimized: false }, ...rest].slice(0, maxWindows());
      });
    },
    [enabled, pathname, router],
  );

  const close = (id: string) => setWins((prev) => prev.filter((w) => w.id !== id));
  const toggle = (id: string) => setWins((prev) => prev.map((w) => (w.id === id ? { ...w, minimized: !w.minimized } : w)));

  const hidden = !enabled || pathname.startsWith("/messages");

  return (
    <DockContext.Provider value={{ open }}>
      {children}
      {!hidden && wins.length > 0 && (
        <div className="chat-dock" aria-label="Open chats">
          {wins.map((w) => (
            <ChatWindow key={w.id} id={w.id} minimized={w.minimized} onClose={() => close(w.id)} onToggle={() => toggle(w.id)} />
          ))}
        </div>
      )}
    </DockContext.Provider>
  );
}

function ChatWindow({ id, minimized, onClose, onToggle }: { id: string; minimized: boolean; onClose: () => void; onToggle: () => void }) {
  const sampleHandle = id.startsWith(SAMPLE) ? id.slice(SAMPLE.length) : null;
  const [chat, setChat] = useState<LoadedChat | null | undefined>(undefined);
  const [sample, setSample] = useState<LoadedSampleChat | null | undefined>(undefined);

  useEffect(() => {
    let live = true;
    if (sampleHandle) {
      loadSampleChat(sampleHandle)
        .then((c) => live && setSample(c))
        .catch(() => live && setSample(null));
    } else {
      loadChat(id)
        .then((c) => live && setChat(c))
        .catch(() => live && setChat(null));
    }
    return () => {
      live = false;
    };
  }, [id, sampleHandle]);

  const state = sampleHandle ? sample : chat;
  const other = sampleHandle ? sample?.person : chat?.other;
  const name = other?.name ?? "Chat";
  const handle = other?.handle;

  return (
    <section className="chat-win" data-minimized={minimized} aria-label={`Chat with ${name}`}>
      <header className="chat-win-head">
        {other ? <Avatar person={other} size={2} /> : <span className="chat-win-ph" aria-hidden="true" />}
        <button type="button" className="chat-win-title" onClick={onToggle} aria-expanded={!minimized}>
          <b>{state === null ? "Chat unavailable" : name}</b>
          {handle && <span>@{handle}</span>}
        </button>
        <div className="chat-win-tools">
          {other && handle && !minimized && <MoreMenu handle={handle} name={name} path={`/u/${handle}`} label="Chat options" />}
          <Link href={fullPage(id)} className="button icon-btn" aria-label="Open full chat" title="Open full chat" onClick={onClose}>
            <Maximize2 size={15} />
          </Link>
          <button type="button" className="icon-btn" aria-label={minimized ? "Expand chat" : "Minimise chat"} title={minimized ? "Expand" : "Minimise"} onClick={onToggle}>
            <Minus size={16} />
          </button>
          <button type="button" className="icon-btn" aria-label="Close chat" title="Close" onClick={onClose}>
            <X size={16} />
          </button>
        </div>
      </header>
      {!minimized && (
        <div className="chat-win-body">
          {state === undefined ? (
            <p className="muted chat-win-note">Loading…</p>
          ) : state === null ? (
            <p className="muted chat-win-note">This chat can&apos;t be opened.</p>
          ) : sample ? (
            <PreviewChat conversationId={`sample:${sample.person.handle}`} initial={sample.messages} name={sample.person.name.split(" ")[0]} compact />
          ) : chat && (
            <ChatThread conversationId={chat.id} userId={chat.userId} otherName={chat.other.name} initial={chat.messages} canSend={chat.canSend} compact autoFocus />
          )}
        </div>
      )}
    </section>
  );
}
