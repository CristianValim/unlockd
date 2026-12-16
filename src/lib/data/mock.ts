import type { ChatMessage, Comment, Earnings, Feedback, Notification, Pack, Post, Profile, ProfileSummary, Service } from "./types";

/**
 * Sample data shown until each part is wired to Supabase.
 * Everything here is fictional. Ids start with "sample-" so real actions
 * (checkout, chat) can tell them apart.
 */

const minutesAgo = (m: number) => new Date(Date.now() - m * 60_000).toISOString();
const daysAgo = (d: number) => minutesAgo(d * 24 * 60);

const people: ProfileSummary[] = [
  { id: "sample-luna", handle: "luna_vale", name: "Luna Vale", kind: "creator", hue: 275, online: true, tags: ["Photography", "Boudoir", "Film"], sample: true },
  { id: "sample-iris", handle: "iris_noir", name: "Iris Noir", kind: "creator", hue: 330, online: true, tags: ["Cosplay", "Fantasy"], sample: true },
  { id: "sample-marco", handle: "marco_rei", name: "Marco Rei", kind: "creator", hue: 25, online: true, tags: ["Fitness", "Men"], sample: true },
  { id: "sample-sofia", handle: "sofia_mar", name: "Sofia Mar", kind: "creator", hue: 190, online: false, tags: ["Lingerie", "Handmade"], sample: true },
  { id: "sample-theo", handle: "theo_lux", name: "Théo Lux", kind: "creator", hue: 45, online: true, tags: ["Photography", "Men"], sample: true },
  { id: "sample-nina", handle: "nina_porto", name: "Nina Porto", kind: "creator", hue: 350, online: false, tags: ["Boudoir"], sample: true },
  { id: "sample-alba", handle: "alba_rio", name: "Alba Rio", kind: "creator", hue: 160, online: true, tags: ["Outdoors", "Film"], sample: true },
  { id: "sample-ricardo", handle: "ricardo_m", name: "Ricardo M.", kind: "member", hue: 215, online: false, tags: [], sample: true },
  { id: "sample-ana", handle: "ana_b", name: "Ana B.", kind: "member", hue: 300, online: true, tags: [], sample: true },
];

const byHandle = (h: string) => people.find((p) => p.handle === h)!;

const packs: Record<string, Pack[]> = {
  luna_vale: [
    { id: "sample-pack-1", title: "Golden hour, Lisbon", description: "42 photos from a rooftop shoot at sunset. Uncensored set.", priceCents: 1499, currency: "EUR", accessDays: null, itemCount: 42, coverSeed: 11 },
    { id: "sample-pack-2", title: "Red room", description: "Studio set with two short clips.", priceCents: 999, currency: "EUR", accessDays: 30, itemCount: 18, coverSeed: 27 },
    { id: "sample-pack-3", title: "Polaroid diaries", description: "Instant film scans, one per day for a month.", priceCents: 1999, currency: "EUR", accessDays: null, itemCount: 31, coverSeed: 43 },
  ],
  iris_noir: [
    { id: "sample-pack-4", title: "Neon witch", description: "Full cosplay set, 60 photos and a behind-the-scenes clip.", priceCents: 1799, currency: "EUR", accessDays: null, itemCount: 61, coverSeed: 58 },
    { id: "sample-pack-5", title: "Quick tease", description: "Short 15-day pack, refreshed every month.", priceCents: 499, currency: "EUR", accessDays: 15, itemCount: 9, coverSeed: 64 },
  ],
  marco_rei: [
    { id: "sample-pack-6", title: "After the gym", description: "Locker room set, 25 photos.", priceCents: 1199, currency: "EUR", accessDays: null, itemCount: 25, coverSeed: 72 },
  ],
  sofia_mar: [
    { id: "sample-pack-7", title: "Lace, handmade", description: "My own lingerie designs, worn and photographed.", priceCents: 2499, currency: "EUR", accessDays: null, itemCount: 38, coverSeed: 85 },
  ],
  theo_lux: [
    { id: "sample-pack-8", title: "Morning light", description: "Soft natural light set, 30 photos.", priceCents: 899, currency: "EUR", accessDays: 60, itemCount: 30, coverSeed: 93 },
  ],
  nina_porto: [],
  alba_rio: [
    { id: "sample-pack-9", title: "Saltwater", description: "Beach set from the Algarve coast.", priceCents: 1299, currency: "EUR", accessDays: null, itemCount: 34, coverSeed: 101 },
  ],
};

const services: Record<string, Service[]> = {
  luna_vale: [
    { id: "sample-svc-1", title: "Custom photo set", description: "10 photos with the outfit and setting you choose.", priceCents: 4500, currency: "EUR", detail: "Delivered in 5 days" },
    { id: "sample-svc-2", title: "Private video call", description: "One-to-one call on Unlockd. Camera optional on your side.", priceCents: 3000, currency: "EUR", detail: "15 minutes" },
    { id: "sample-svc-3", title: "Personal voice note", description: "A voice message just for you, up to 3 minutes.", priceCents: 1200, currency: "EUR", detail: "Delivered in 2 days" },
  ],
  iris_noir: [
    { id: "sample-svc-4", title: "Character request", description: "Pick a character and I'll shoot a 15-photo set as them.", priceCents: 6000, currency: "EUR", detail: "Delivered in 10 days" },
  ],
  marco_rei: [
    { id: "sample-svc-5", title: "Custom clip", description: "A 3-minute clip following your script.", priceCents: 3500, currency: "EUR", detail: "Delivered in 4 days" },
  ],
};

const feedback: Record<string, Feedback[]> = {
  luna_vale: [
    { id: "sample-fb-1", authorName: "Ricardo M.", rating: 5, body: "The custom set was exactly what I asked for, and she delivered a day early.", createdAt: daysAgo(3), about: "Custom photo set" },
    { id: "sample-fb-2", authorName: "Ana B.", rating: 5, body: "Golden hour is worth every cent. Gorgeous light.", createdAt: daysAgo(9), about: "Golden hour, Lisbon" },
    { id: "sample-fb-3", authorName: "J. S.", rating: 4, body: "Lovely call, a bit short. Would book the longer one next time.", createdAt: daysAgo(21), about: "Private video call" },
  ],
  iris_noir: [
    { id: "sample-fb-4", authorName: "Tiago", rating: 5, body: "Best cosplay set I've bought anywhere.", createdAt: daysAgo(6), about: "Neon witch" },
  ],
  marco_rei: [],
};

let seq = 0;
function post(handle: string, minutes: number, body: string, opts: Partial<Omit<Post, "id" | "author" | "body" | "createdAt">> = {}): Post {
  seq += 1;
  return {
    id: `sample-post-${seq}`,
    author: byHandle(handle),
    body,
    createdAt: minutesAgo(minutes),
    adult: opts.adult ?? false,
    buyersOnly: opts.buyersOnly ?? false,
    media: opts.media ?? [],
    pack: opts.pack,
    comments: [],
  };
}

const img = (seed: number, ratio = 4 / 5) => ({ id: `sample-media-${seed}`, kind: "image" as const, ratio, seed });
const vid = (seed: number, ratio = 16 / 9) => ({ id: `sample-media-${seed}`, kind: "video" as const, ratio, seed });
const packRef = (p: Pack) => ({ id: p.id, title: p.title, priceCents: p.priceCents, currency: p.currency });

const posts: Post[] = [
  post("luna_vale", 12, "New set is up. Shot this on the last warm evening of the year, rooftop in Graça.", { adult: true, media: [img(11)], pack: packRef(packs.luna_vale[0]) }),
  post("iris_noir", 47, "Working on the next character. Guess who? Wrong answers only.", { media: [img(58, 1)] }),
  post("marco_rei", 95, "Leg day done. The full set from today is for buyers only.", { adult: true, buyersOnly: true, media: [img(72), img(73)], pack: packRef(packs.marco_rei[0]) }),
  post("ana_b", 130, "Finally treated myself to Sofia's lace pack. The craftsmanship is unreal."),
  post("sofia_mar", 210, "Three weeks of hand stitching for this one piece. Photos tonight.", { media: [img(85, 3 / 2)] }),
  post("theo_lux", 330, "Behind the scenes from Sunday. Full clip in Morning light.", { adult: true, media: [vid(93)], pack: packRef(packs.theo_lux[0]) }),
  post("alba_rio", 460, "Algarve, 7am, nobody around.", { adult: true, media: [img(101), img(102), img(103)] }),
  post("luna_vale", 720, "Thank you for 1,000 buyers. Taking custom requests again this week, details on the Services tab."),
  post("ricardo_m", 900, "Any creators here doing film photography? Looking for recommendations."),
  post("nina_porto", 1500, "Back from a break. New pack coming Friday.", { adult: true, media: [img(120, 1)] }),
  post("iris_noir", 2100, "Quick tease is refreshed for December.", { adult: true, buyersOnly: true, media: [img(64)], pack: packRef(packs.iris_noir[1]) }),
];

let cseq = 0;
function comment(handle: string, minutes: number, body: string): Comment {
  cseq += 1;
  return { id: `sample-comment-${cseq}`, author: byHandle(handle), body, createdAt: minutesAgo(minutes) };
}

const sampleComments: Record<string, Comment[]> = {
  "sample-post-1": [
    comment("ricardo_m", 9, "That light is unreal. Bought it already."),
    comment("ana_b", 6, "Graça rooftops are the best in Lisbon."),
    comment("luna_vale", 3, "Thank you both!"),
  ],
  "sample-post-2": [comment("ana_b", 40, "Wednesday Addams?"), comment("marco_rei", 31, "A very tired Batman.")],
  "sample-post-4": [comment("sofia_mar", 120, "This made my day. Thank you Ana!")],
  "sample-post-9": [comment("alba_rio", 880, "I shoot on a Pentax K1000, mostly Portra 400."), comment("luna_vale", 860, "Same, plus some Cinestill at night.")],
};
for (const p of posts) p.comments = sampleComments[p.id] ?? [];

/**
 * Posts and comments written in this session. Kept in server memory only:
 * they disappear when the server restarts. Replaced by Supabase inserts later.
 */
type Store = { posts: Post[]; comments: Record<string, Comment[]> };
const g = globalThis as unknown as { __unlockdStore?: Store };
export const store: Store = (g.__unlockdStore ??= { posts: [], comments: {} });

const bios: Record<string, { bio: string; location?: string; joined: number }> = {
  luna_vale: { bio: "Photographer and model in Lisbon. Warm light, film grain, slow evenings.", location: "Lisbon, PT", joined: 420 },
  iris_noir: { bio: "Cosplay and character sets. New character every month.", location: "Porto, PT", joined: 300 },
  marco_rei: { bio: "Fitness, locker rooms, early mornings.", location: "Madrid, ES", joined: 210 },
  sofia_mar: { bio: "I design and sew everything I wear here.", location: "Coimbra, PT", joined: 520 },
  theo_lux: { bio: "Natural light only.", location: "Lyon, FR", joined: 150 },
  nina_porto: { bio: "Porto girl. Back after a short break.", location: "Porto, PT", joined: 610 },
  alba_rio: { bio: "Ocean, sun, film.", location: "Faro, PT", joined: 95 },
  ricardo_m: { bio: "Here for the photography.", joined: 80 },
  ana_b: { bio: "Collector of beautiful things.", joined: 140 },
};

const notifications: Notification[] = [
  { id: "sample-n1", kind: "message", actor: byHandle("luna_vale"), text: "sent you a message", createdAt: minutesAgo(4), unread: true, href: "/messages/preview/luna_vale" },
  { id: "sample-n2", kind: "post", actor: byHandle("iris_noir"), text: "posted something new", createdAt: minutesAgo(47), unread: true, href: "/u/iris_noir" },
  { id: "sample-n3", kind: "follow", actor: byHandle("ana_b"), text: "started following you", createdAt: minutesAgo(180), unread: true, href: "/u/ana_b" },
  { id: "sample-n4", kind: "sale", actor: byHandle("ricardo_m"), text: "bought Golden hour, Lisbon", createdAt: minutesAgo(400), unread: false, href: "/studio/earnings" },
  { id: "sample-n5", kind: "feedback", actor: byHandle("ricardo_m"), text: "left 5-star feedback on Custom photo set", createdAt: daysAgo(3), unread: false, href: "/u/luna_vale?tab=feedback" },
  { id: "sample-n6", kind: "post", actor: byHandle("alba_rio"), text: "posted something new", createdAt: daysAgo(4), unread: false, href: "/u/alba_rio" },
];

const daily = [38, 52, 0, 61, 44, 90, 120, 35, 47, 0, 58, 66, 71, 140, 95, 42, 38, 55, 0, 74, 88, 160, 101, 49, 57, 63, 80, 92, 175, 118].map((e) => e * 100);

const earnings: Earnings = {
  currency: "EUR",
  availableCents: 48_230,
  pendingCents: 12_960,
  monthCents: daily.reduce((a, b) => a + b, 0),
  lastMonthCents: 196_400,
  daily,
  sales: [
    { id: "sample-s1", item: "Golden hour, Lisbon", kind: "pack", buyerName: "Ricardo M.", grossCents: 1499, feeCents: 300, createdAt: minutesAgo(400), status: "paid" },
    { id: "sample-s2", item: "Custom photo set", kind: "service", buyerName: "J. S.", grossCents: 4500, feeCents: 900, createdAt: minutesAgo(1300), status: "pending" },
    { id: "sample-s3", item: "Red room", kind: "pack", buyerName: "Ana B.", grossCents: 999, feeCents: 200, createdAt: daysAgo(2), status: "paid" },
    { id: "sample-s4", item: "Polaroid diaries", kind: "pack", buyerName: "Tiago", grossCents: 1999, feeCents: 400, createdAt: daysAgo(3), status: "paid" },
    { id: "sample-s5", item: "Private video call", kind: "service", buyerName: "Marta", grossCents: 3000, feeCents: 600, createdAt: daysAgo(5), status: "paid" },
    { id: "sample-s6", item: "Red room", kind: "pack", buyerName: "Hugo", grossCents: 999, feeCents: 200, createdAt: daysAgo(6), status: "refunded" },
  ],
  payouts: [
    { id: "sample-p1", amountCents: 90_000, createdAt: daysAgo(8), status: "sent", destination: "IBAN ending 4417" },
    { id: "sample-p2", amountCents: 120_000, createdAt: daysAgo(38), status: "sent", destination: "IBAN ending 4417" },
  ],
};

const chats: Record<string, ChatMessage[]> = {
  luna_vale: [
    { id: "sample-m1", mine: true, body: "Hi Luna, loved the rooftop set!", createdAt: minutesAgo(30) },
    { id: "sample-m2", mine: false, body: "Thank you! That evening was magic.", createdAt: minutesAgo(26) },
    { id: "sample-m3", mine: true, body: "Are you taking custom requests this week?", createdAt: minutesAgo(8) },
    { id: "sample-m4", mine: false, body: "Yes, I have two slots left. Tell me what you have in mind and I'll send an offer.", createdAt: minutesAgo(4) },
  ],
};

export const categories = ["Photography", "Boudoir", "Film", "Cosplay", "Fantasy", "Fitness", "Men", "Lingerie", "Handmade", "Outdoors"];

/** Handles the signed-in sample viewer follows. */
export const followingHandles = ["luna_vale", "iris_noir", "sofia_mar"];

export const sample = {
  people,
  posts,
  notifications,
  earnings,
  chat(handle: string): ChatMessage[] {
    return chats[handle] ?? [];
  },
  profile(handle: string): Profile | null {
    const person = people.find((p) => p.handle === handle);
    if (!person) return null;
    const meta = bios[handle];
    return {
      ...person,
      bio: meta?.bio ?? "",
      location: meta?.location,
      joinedAt: daysAgo(meta?.joined ?? 30),
      posts: posts.filter((p) => p.author.handle === handle),
      packs: packs[handle] ?? [],
      services: services[handle] ?? [],
      feedback: feedback[handle] ?? [],
    };
  },
};
