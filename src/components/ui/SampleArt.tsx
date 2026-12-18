import { Play } from "lucide-react";

/**
 * Stand-in artwork for sample posts and pack covers: a deterministic, softly lit
 * composition per seed. Real media replaces this with signed URLs from storage.
 */

function rng(seed: number) {
  let s = (seed * 9301 + 49297) % 233280;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

const PALETTES = [
  ["#3a1f4d", "#c4a1ff", "#ff9f87", "#1d1030"],
  ["#2a1a3a", "#ffb3c7", "#8f6bd9", "#140b1f"],
  ["#1f2440", "#9fb7ff", "#e7a6ff", "#0e1022"],
  ["#40201f", "#ffc28f", "#d98bb5", "#1e0f10"],
  ["#173136", "#8fe3cf", "#c4a1ff", "#0b1a1c"],
  ["#36192e", "#ff8fb1", "#ffd6a0", "#1a0c16"],
];

/** The artwork's own light colour, for the soft glow a post casts on the page behind it. */
export function glowFor(seed: number): string {
  return PALETTES[seed % PALETTES.length][1];
}

export function SampleArt({
  seed,
  ratio = 4 / 5,
  kind = "image",
  label = "Sample",
  className,
}: {
  seed: number;
  ratio?: number;
  kind?: "image" | "video";
  label?: string | null;
  className?: string;
}) {
  const r = rng(seed);
  const pal = PALETTES[seed % PALETTES.length];
  const w = 400;
  const h = Math.round(w / ratio);
  const id = `a${seed}`;
  const blobs = Array.from({ length: 4 }, (_, i) => ({
    cx: r() * w,
    cy: r() * h,
    rx: w * (0.25 + r() * 0.45),
    ry: h * (0.2 + r() * 0.4),
    color: pal[1 + (i % 2)],
    o: 0.45 + r() * 0.4,
  }));
  const horizon = h * (0.45 + r() * 0.3);
  return (
    <span className={`art ${className ?? ""}`} style={{ aspectRatio: `${ratio}` }}>
      <svg viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs>
          <linearGradient id={`${id}g`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={pal[0]} />
            <stop offset="1" stopColor={pal[3]} />
          </linearGradient>
          <filter id={`${id}b`} x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation={w * 0.08} />
          </filter>
          <filter id={`${id}n`}>
            <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={seed} />
            <feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.09 0" />
          </filter>
        </defs>
        <rect width={w} height={h} fill={`url(#${id}g)`} />
        <g filter={`url(#${id}b)`}>
          {blobs.map((b, i) => (
            <ellipse key={i} cx={b.cx} cy={b.cy} rx={b.rx} ry={b.ry} fill={b.color} opacity={b.o} />
          ))}
        </g>
        <path
          d={`M0 ${horizon} C ${w * 0.3} ${horizon - h * 0.12}, ${w * 0.6} ${horizon + h * 0.1}, ${w} ${horizon - h * 0.04} L ${w} ${h} L 0 ${h} Z`}
          fill={pal[3]}
          opacity="0.55"
        />
        <rect width={w} height={h} filter={`url(#${id}n)`} />
      </svg>
      {label && <span className="tag">{label}</span>}
      {kind === "video" && (
        <span className="play" aria-hidden="true">
          <Play size={20} fill="currentColor" />
        </span>
      )}
    </span>
  );
}
