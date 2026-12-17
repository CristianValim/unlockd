import Link from "next/link";
import { Lock } from "lucide-react";
import { SampleArt } from "@/components/ui/SampleArt";

/** Big thumbnail on a pack or service page; blurred for signed-out visitors. */
export function Cover({
  url,
  seed,
  blurred,
  next,
  caption,
  pos,
}: {
  url: string | null;
  seed: number;
  blurred: boolean;
  next: string;
  caption?: string;
  /** Focal point (CSS object-position). */
  pos?: string;
}) {
  const art = url ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={url} alt="" className="cover-img" style={pos ? { objectPosition: pos } : undefined} />
  ) : (
    <SampleArt seed={seed} ratio={4 / 3} label={null} />
  );
  if (!blurred) {
    return (
      <div className="product-cover">
        {art}
        {caption && <span className="cover-caption">{caption}</span>}
      </div>
    );
  }
  return (
    <div className="product-cover veiled">
      <div className="under">{art}</div>
      <div className="veil">
        <span className="lock" aria-hidden="true"><Lock size={18} /></span>
        <p>18+ content. Sign in to see it.</p>
        <Link href={`/login?next=${encodeURIComponent(next)}`} className="button small">Sign in</Link>
      </div>
    </div>
  );
}
