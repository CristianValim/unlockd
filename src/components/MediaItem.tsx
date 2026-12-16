import type { ItemWithUrl } from "@/lib/packs";

export function MediaItem({ item }: { item: ItemWithUrl }) {
  switch (item.kind) {
    case "image":
      // eslint-disable-next-line @next/next/no-img-element
      return <img src={item.url} alt="" className="media" loading="lazy" />;
    case "video":
      return <video src={item.url} className="media" controls preload="metadata" controlsList="nodownload" />;
    case "audio":
      return <audio src={item.url} controls preload="metadata" style={{ width: "100%" }} />;
    default:
      return (
        <a href={item.url} className="button secondary" rel="noopener">
          Download file ({item.mime_type})
        </a>
      );
  }
}
