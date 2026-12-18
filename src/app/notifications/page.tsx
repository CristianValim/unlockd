import Link from "next/link";
import { BellOff, Heart, MessageCircle, MessageSquareText, PackageCheck, ShoppingBag, Star, UserPlus } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { Avatar } from "@/components/ui/Avatar";
import { getNotifications, type Notification } from "@/lib/data";
import { timeAgo } from "@/lib/format";
import { MarkRead } from "./MarkRead";

export const metadata = { title: "Notifications · unlockd" };

const KIND_ICON = {
  message: MessageCircle,
  sale: ShoppingBag,
  post: Heart,
  follow: UserPlus,
  feedback: Star,
  comment: MessageSquareText,
  delivered: PackageCheck,
} as const;

function Group({ title, items }: { title: string; items: Notification[] }) {
  if (items.length === 0) return null;
  return (
    <>
      <h2 className="notif-group">{title}</h2>
      <ul className="notif-list">
        {items.map((n) => {
          const Icon = KIND_ICON[n.kind];
          return (
            <li key={n.id}>
              <Link href={n.href} className="notif" data-unread={n.unread}>
                <Avatar person={n.actor} showPresence={false} />
                <span className="kind" aria-hidden="true"><Icon size={13} /></span>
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
    </>
  );
}

export default async function NotificationsPage() {
  await requireUser("/notifications");
  const items = await getNotifications();
  const dayAgo = Date.now() - 86_400_000;
  const today = items.filter((n) => new Date(n.createdAt).getTime() >= dayAgo);
  const earlier = items.filter((n) => new Date(n.createdAt).getTime() < dayAgo);

  return (
    <main style={{ maxWidth: "40rem" }}>
      <div className="page-head">
        <h1>Notifications</h1>
      </div>
      {items.some((n) => n.unread) && <MarkRead />}
      {items.length === 0 ? (
        <div className="empty">
          <BellOff size={28} />
          <h3>You&apos;re all caught up</h3>
          <p>New messages, sales and posts from creators you follow will show up here.</p>
        </div>
      ) : (
        <>
          <Group title="Today" items={today} />
          <Group title="Earlier" items={earlier} />
        </>
      )}
    </main>
  );
}
