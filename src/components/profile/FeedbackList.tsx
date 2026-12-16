import { MessageSquareHeart, Star } from "lucide-react";
import { timeAgo } from "@/lib/format";
import type { Feedback } from "@/lib/data";

export function Stars({ value, size = 15 }: { value: number; size?: number }) {
  return (
    <span className="stars" role="img" aria-label={`${value.toFixed(1)} out of 5`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star key={i} size={size} className={i <= Math.round(value) ? "" : "off"} fill="currentColor" strokeWidth={0} />
      ))}
    </span>
  );
}

export function FeedbackList({ items, name }: { items: Feedback[]; name: string }) {
  if (items.length === 0) {
    return (
      <div className="empty">
        <MessageSquareHeart size={28} />
        <h3>No feedback yet</h3>
        <p>Buyers can leave feedback after a purchase from {name}.</p>
      </div>
    );
  }
  const avg = items.reduce((s, f) => s + f.rating, 0) / items.length;
  return (
    <>
      <div className="rating-summary">
        <span className="big">{avg.toFixed(1)}</span>
        <span style={{ display: "grid", gap: "0.15rem" }}>
          <Stars value={avg} size={18} />
          <span className="muted" style={{ fontSize: "0.8125rem" }}>{items.length} {items.length === 1 ? "review" : "reviews"} from buyers</span>
        </span>
      </div>
      <ul className="feedback-list">
        {items.map((f) => (
          <li key={f.id} className="feedback">
            <div className="top">
              <b>{f.authorName}</b>
              <Stars value={f.rating} />
              <time dateTime={f.createdAt}>{timeAgo(f.createdAt)}</time>
            </div>
            <p>{f.body}</p>
            {f.about && <span className="about">Bought: {f.about}</span>}
          </li>
        ))}
      </ul>
    </>
  );
}
