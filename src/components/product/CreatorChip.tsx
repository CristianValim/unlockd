import Link from "next/link";
import { Avatar } from "@/components/ui/Avatar";
import { hueFor } from "@/lib/data";

export function CreatorChip({ handle, name, online = false, href }: { handle: string; name?: string | null; online?: boolean; href?: string }) {
  const display = name || handle;
  return (
    <Link href={href ?? `/u/${handle}`} className="creator-chip">
      <Avatar person={{ name: display, hue: hueFor(handle), online, handle }} size={2.25} />
      <span>
        <b>{display}</b>
        <span className="muted">@{handle}</span>
      </span>
    </Link>
  );
}
