"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bell,
  BellOff,
  Heart,
  MessageCircle,
  MessageSquareText,
  PackageCheck,
  ShoppingBag,
  Star,
  Trash2,
  UserPlus,
} from "lucide-react";
import {
  clearAllNotifications,
  loadConversations,
  loadNotifications,
  markNotificationsSeen,
} from "@/app/_actions/inbox";
import type { ConversationSummary, Notification } from "@/lib/data/types";
import { timeAgo } from "@/lib/format";
import { Avatar } from "@/components/ui/Avatar";
import { useChatDock } from "@/components/chat/ChatDock";
import { useUnread } from "./Unread";

type Kind = "notifications" | "messages";

const KIND_ICON = {
  message: MessageCircle,
  sale: ShoppingBag,
  post: Heart,
  follow: UserPlus,
  feedback: Star,
  comment: MessageSquareText,
  delivered: PackageCheck,
} as const;

/**
 * Bell and messages buttons that open a popover instead of a page.
 * "rail" is the desktop side menu item; "top" is the phone's top bar icon.
 */
export function InboxPopover({ kind, variant, active = false }: { kind: Kind; variant: "rail" | "top"; active?: boolean }) {
  const [open, setOpen] = useState(false);
  const [top, setTop] = useState(16);
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const unread = useUnread();
  const count = kind === "notifications" ? unread.notifications : unread.messages;
  const label = kind === "notifications" ? "Notifications" : "Messages";
  const Icon = kind === "notifications" ? Bell : MessageCircle;
  const panelId = `${kind}-popover`;

  const close = useCallback((focusTrigger = false) => {
    setOpen(false);
    if (focusTrigger) trigger.current?.focus();
  }, []);

  // Close on navigation.
  useEffect(() => close(), [pathname, close]);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      const t = e.target as Node;
      if (!panel.current?.contains(t) && !trigger.current?.contains(t)) close();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close(true);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, close]);

  // Desktop: line the popover up with its menu item, keeping it on screen.
  useLayoutEffect(() => {
    if (!open || variant !== "rail" || !trigger.current) return;
    const r = trigger.current.getBoundingClientRect();
    const h = panel.current?.offsetHeight ?? 480;
    setTop(Math.max(12, Math.min(r.top - 8, window.innerHeight - h - 12)));
  }, [open, variant]);

  const badge = count > 0 ? (count > 99 ? "99+" : String(count)) : null;

  return (
    <>
      <button
        ref={trigger}
        type="button"
        className={variant === "rail" ? "nav-btn" : "icon-btn"}
        aria-label={variant === "top" ? label : undefined}
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        aria-haspopup="dialog"
        data-active={active || open || undefined}
        onClick={() => setOpen((o) => !o)}
      >
        <Icon size={20} strokeWidth={active || open ? 2.25 : 1.75} aria-hidden="true" />
        {variant === "rail" && <span>{label}</span>}
        {badge &&
          (variant === "rail" ? (
            <span className="count" aria-label={`${count} unread`}>{badge}</span>
          ) : (
            <span className="dot" aria-label={`${count} unread`} />
          ))}
      </button>
      {open && (
        <div
          ref={panel}
          id={panelId}
          role="dialog"
          aria-label={label}
          className={`inbox-pop ${variant}`}
          style={variant === "rail" ? { top } : undefined}
        >
          {kind === "notifications" ? <NotificationsPanel onDone={() => close()} /> : <MessagesPanel onDone={() => close()} />}
        </div>
      )}
    </>
  );
}

function NotificationsPanel({ onDone }: { onDone: () => void }) {
  const [items, setItems] = useState<Notification[] | null>(null);
  const [confirm, setConfirm] = useState(false);
  const [failed, setFailed] = useState(false);
  const [pending, start] = useTransition();
  const { notifications: unreadCount, refresh } = useUnread();
  const dock = useChatDock();

  const load = useCallback(() => {
    loadNotifications().then(setItems, () => setItems([]));
  }, []);

  // Reload when a new notification arrives while the popover is open.
  useEffect(load, [load, unreadCount]);

  // Mark everything read once it has been shown, so the unread highlights stay visible on this opening.
  const hasUnread = !!items?.some((n) => n.unread);
  useEffect(() => {
    if (!hasUnread) return;
    const t = setTimeout(() => void markNotificationsSeen().then(refresh), 1200);
    return () => clearTimeout(t);
  }, [hasUnread, refresh]);

  function clearAll() {
    start(async () => {
      const ok = await clearAllNotifications();
      setFailed(!ok);
      if (ok) setItems([]);
      setConfirm(false);
      refresh();
    });
  }

  const dayAgo = Date.now() - 86_400_000;
  const today = (items ?? []).filter((n) => new Date(n.createdAt).getTime() >= dayAgo);
  const earlier = (items ?? []).filter((n) => new Date(n.createdAt).getTime() < dayAgo);
  const empty = items !== null && items.length === 0;

  return (
    <>
      <div className="inbox-head">
        <h2>Notifications</h2>
        {confirm ? (
          <div className="inbox-confirm">
            <span>Clear all?</span>
            <button type="button" className="ghost small" onClick={() => setConfirm(false)} disabled={pending}>Cancel</button>
            <button type="button" className="danger small" onClick={clearAll} disabled={pending}>
              {pending ? "Clearing…" : "Clear"}
            </button>
          </div>
        ) : (
          <button type="button" className="ghost small" onClick={() => setConfirm(true)} disabled={!items?.length}>
            <Trash2 size={15} /> Clear all
          </button>
        )}
      </div>
      {failed && <p className="error inbox-note" role="alert">Couldn&apos;t clear notifications. Try again.</p>}
      <div className="inbox-body">
        {items === null ? (
          <p className="muted inbox-note">Loading…</p>
        ) : empty ? (
          <div className="inbox-empty">
            <BellOff size={24} />
            <b>You&apos;re all caught up</b>
            <span>New messages, sales and posts from people you follow show up here.</span>
          </div>
        ) : (
          <>
            {[
              ["Today", today],
              ["Earlier", earlier],
            ].map(([title, list]) =>
              (list as Notification[]).length ? (
                <div key={title as string}>
                  <h3 className="inbox-group">{title as string}</h3>
                  <ul className="inbox-list">
                    {(list as Notification[]).map((n) => {
                      const KindIcon = KIND_ICON[n.kind];
                      return (
                        <li key={n.id}>
                          <Link
                            href={n.href}
                            className="notif"
                            data-unread={n.unread}
                            onClick={(e) => {
                              if (n.chatId) {
                                e.preventDefault();
                                dock.open(n.chatId);
                              }
                              onDone();
                            }}
                          >
                            <Avatar person={n.actor} showPresence={false} size={2.25} />
                            <span className="kind" aria-hidden="true"><KindIcon size={12} /></span>
                            <span className="txt">
                              <b>{n.actor.name}</b> {n.text}
                              <time dateTime={n.createdAt}>{timeAgo(n.createdAt)}</time>
                            </span>
                            {n.unread && <span className="unread" aria-label="Unread" />}
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ) : null,
            )}
          </>
        )}
      </div>
    </>
  );
}

function MessagesPanel({ onDone }: { onDone: () => void }) {
  const [chats, setChats] = useState<ConversationSummary[] | null>(null);
  const { messages: unreadCount } = useUnread();
  const dock = useChatDock();

  // Reload when a message arrives while the popover is open.
  // Chats opened but never written in stay out of the list.
  useEffect(() => {
    loadConversations().then((all) => setChats(all.filter((c) => c.lastMessage)), () => setChats([]));
  }, [unreadCount]);

  return (
    <>
      <div className="inbox-head">
        <h2>Messages</h2>
      </div>
      <div className="inbox-body">
        {chats === null ? (
          <p className="muted inbox-note">Loading…</p>
        ) : chats.length === 0 ? (
          <div className="inbox-empty">
            <MessageCircle size={24} />
            <b>No chats yet</b>
            <span>Start one from anyone&apos;s profile.</span>
          </div>
        ) : (
          <ul className="inbox-list">
            {chats.map((c) => (
              <li key={c.id}>
                <button
                  type="button"
                  className="chat-row"
                  data-unread={c.unread > 0}
                  onClick={() => {
                    dock.open(c.id);
                    onDone();
                  }}
                >
                  <ChatRowContent chat={c} />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
      <Link href="/messages" className="inbox-foot" onClick={onDone}>
        Open messages
      </Link>
    </>
  );
}

/** Avatar, name, last message and unread count; shared by the popover and the messages page. */
export function ChatRowContent({ chat }: { chat: ConversationSummary }) {
  const last = chat.lastMessage;
  return (
    <>
      <Avatar person={chat.other} size={2.5} />
      <span className="txt">
        <span className="line">
          <b>{chat.other.name}</b>
          {chat.buyer && <span className="tag" title="Has bought from you">Buyer</span>}
          {chat.other.sample && <span className="tag sample" title="Sample chat for development; messages aren't delivered">Sample</span>}
          <time dateTime={chat.updatedAt} suppressHydrationWarning>{timeAgo(chat.updatedAt)}</time>
        </span>
        <span className="line">
          <span className="snippet">{last ? `${last.mine ? "You: " : ""}${last.body}` : "No messages yet"}</span>
          {chat.unread > 0 && <span className="pill" aria-label={`${chat.unread} unread`}>{chat.unread > 99 ? "99+" : chat.unread}</span>}
        </span>
      </span>
    </>
  );
}
