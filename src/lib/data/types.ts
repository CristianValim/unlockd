/**
 * Shapes the UI works with. Pages read these through src/lib/data/index.ts,
 * which today mixes real Supabase rows with sample data (src/lib/data/mock.ts).
 */

export type ProfileKind = "creator" | "member";

export type ProfileSummary = {
  id: string;
  handle: string;
  name: string;
  kind: ProfileKind;
  /** Hue (0-360) for the generated avatar until real avatars exist. */
  hue: number;
  online: boolean;
  /** Explore categories (creators only). */
  tags: string[];
  /** True for sample data, so the UI can route it away from real actions. */
  sample: boolean;
};

export type Media = {
  id: string;
  kind: "image" | "video";
  /** Width / height. */
  ratio: number;
  /** Seed for the sample artwork. Real media will carry a signed URL instead. */
  seed: number;
};

export type Post = {
  id: string;
  author: ProfileSummary;
  body: string;
  createdAt: string;
  /** Adults-only post: hidden from signed-out visitors. */
  adult: boolean;
  /** Only buyers of the linked pack (or of any of the creator's packs) can see it. */
  buyersOnly: boolean;
  media: Media[];
  pack?: { id: string; title: string; priceCents: number; currency: string };
  comments: Comment[];
};

export type Comment = {
  id: string;
  author: ProfileSummary;
  body: string;
  createdAt: string;
};

export type Pack = {
  id: string;
  title: string;
  description: string;
  priceCents: number;
  currency: string;
  accessDays: number | null;
  itemCount: number;
  coverSeed: number;
  /** Signed URL of the scanned thumbnail, when there is one. */
  thumbnailUrl?: string | null;
  /** CSS object-position of the thumbnail's focal point. */
  thumbnailPos?: string;
};

export type Service = {
  id: string;
  title: string;
  description: string;
  priceCents: number;
  currency: string;
  /** e.g. "Delivered in 3 days", "15 minutes". */
  detail: string;
  thumbnailUrl?: string | null;
  thumbnailPos?: string;
  coverSeed?: number;
};

export type Feedback = {
  id: string;
  authorName: string;
  rating: 1 | 2 | 3 | 4 | 5;
  body: string;
  createdAt: string;
  about?: string;
};

export type Profile = ProfileSummary & {
  bio: string;
  location?: string;
  joinedAt: string;
  posts: Post[];
  packs: Pack[];
  services: Service[];
  feedback: Feedback[];
};

export type Notification = {
  id: string;
  kind: "message" | "sale" | "post" | "follow" | "feedback" | "comment" | "delivered";
  actor: ProfileSummary;
  text: string;
  createdAt: string;
  unread: boolean;
  href: string;
  /** For message notifications on real chats: the conversation to open. */
  chatId?: string;
};

export type ConversationSummary = {
  id: string;
  other: ProfileSummary;
  lastMessage: { body: string; mine: boolean; createdAt: string } | null;
  unread: number;
  updatedAt: string;
  /** Set for creators: this person has paid for one of their packs or services. */
  buyer?: boolean;
};

export type Sale = {
  id: string;
  item: string;
  kind: "pack" | "service";
  buyerName: string;
  grossCents: number;
  feeCents: number;
  createdAt: string;
  status: "paid" | "refunded" | "pending";
};

export type Payout = {
  id: string;
  amountCents: number;
  createdAt: string;
  status: "sent" | "processing";
  destination: string;
};

export type Earnings = {
  currency: string;
  availableCents: number;
  pendingCents: number;
  monthCents: number;
  lastMonthCents: number;
  /** Net per day for the last 30 days, oldest first. */
  daily: number[];
  sales: Sale[];
  payouts: Payout[];
};

export type ChatMessage = { id: string; mine: boolean; body: string; createdAt: string };
