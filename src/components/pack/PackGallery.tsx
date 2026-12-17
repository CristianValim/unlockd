"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ChevronLeft, ChevronRight, FileIcon, Lock, Play, X } from "lucide-react";
import type { ItemWithUrl } from "@/lib/packs";
import { MediaItem } from "@/components/MediaItem";

/** Locked preview: blurred copies made on the server, with a lock, until the pack is bought. */
export function LockedGallery({ items, others }: { items: ItemWithUrl[]; others: number }) {
  if (items.length === 0 && others === 0) return null;
  return (
    <ul className="gallery" role="list">
      {items.map((item) => (
        <li key={item.id}>
          <span className="g-tile locked">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={item.url} alt="" loading="lazy" draggable={false} />
            <span className="g-lock"><Lock size={15} aria-hidden="true" /></span>
          </span>
        </li>
      ))}
      {others > 0 && (
        <li>
          <span className="g-tile locked g-more">
            <Lock size={15} aria-hidden="true" />
            <span>+{others} {others === 1 ? "video or file" : "videos and files"}</span>
          </span>
        </li>
      )}
    </ul>
  );
}

/** Small grid of a pack's photos and videos; a tap opens them full screen. */
export function PackGallery({ items }: { items: ItemWithUrl[] }) {
  const visual = items.filter((i) => i.kind === "image" || i.kind === "video");
  const other = items.filter((i) => i.kind !== "image" && i.kind !== "video");
  const [open, setOpen] = useState<number | null>(null);
  const opener = useRef<HTMLButtonElement | null>(null);

  return (
    <>
      {visual.length > 0 && (
        <ul className="gallery" role="list">
          {visual.map((item, i) => (
            <li key={item.id}>
              <button
                type="button"
                className="g-tile"
                aria-label={`Open ${item.kind === "video" ? "video" : "photo"} ${i + 1} of ${visual.length}`}
                onClick={(e) => {
                  opener.current = e.currentTarget;
                  setOpen(i);
                }}
              >
                {item.kind === "image" ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={item.url} alt="" loading="lazy" draggable={false} />
                ) : (
                  <>
                    <VideoThumb url={item.url} />
                    <span className="g-play" aria-hidden="true"><Play size={16} fill="currentColor" /></span>
                  </>
                )}
              </button>
            </li>
          ))}
        </ul>
      )}
      {other.length > 0 && (
        <div className="stack">
          {other.map((item) => (item.kind === "file" ? (
            <a key={item.id} href={item.url} className="button secondary" rel="noopener"><FileIcon size={16} /> Download file</a>
          ) : (
            <MediaItem key={item.id} item={item} />
          )))}
        </div>
      )}
      {open !== null && (
        <Lightbox
          items={visual}
          index={open}
          onIndex={setOpen}
          onClose={() => {
            setOpen(null);
            opener.current?.focus();
          }}
        />
      )}
    </>
  );
}

/**
 * A frame of the video as its tile. Browsers often paint nothing (black) for a video that
 * has only loaded its metadata, so seek a little way in to make them decode a frame.
 * If the browser can't decode it at all, a plain tile with the play icon stays.
 */
function VideoThumb({ url }: { url: string }) {
  const [failed, setFailed] = useState(false);
  if (failed) return <span className="g-video-fallback" aria-hidden="true" />;
  return (
    <video
      src={url}
      muted
      playsInline
      preload="metadata"
      tabIndex={-1}
      onLoadedMetadata={(e) => {
        const v = e.currentTarget;
        v.currentTime = Number.isFinite(v.duration) && v.duration > 0 ? Math.min(1, v.duration / 3) : 0.1;
      }}
      onError={() => setFailed(true)}
    />
  );
}

function Lightbox({
  items,
  index,
  onIndex,
  onClose,
}: {
  items: ItemWithUrl[];
  index: number;
  onIndex: (i: number) => void;
  onClose: () => void;
}) {
  const n = items.length;
  const go = useCallback((d: number) => onIndex((index + d + n) % n), [index, n, onIndex]);
  const close = useRef<HTMLButtonElement>(null);
  const swipe = useRef<{ x: number; y: number } | null>(null);
  const item = items[index];

  useEffect(() => {
    close.current?.focus();
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowRight") go(1);
      else if (e.key === "ArrowLeft") go(-1);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, onClose]);

  return createPortal(
    <div
      className="lightbox"
      role="dialog"
      aria-modal="true"
      aria-label={`${item.kind === "video" ? "Video" : "Photo"} ${index + 1} of ${n}`}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      onPointerDown={(e) => {
        // Dragging a video's timeline must not change the slide.
        swipe.current = (e.target as HTMLElement).tagName === "VIDEO" ? null : { x: e.clientX, y: e.clientY };
      }}
      onPointerUp={(e) => {
        const s = swipe.current;
        swipe.current = null;
        if (!s || n < 2) return;
        const dx = e.clientX - s.x;
        if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(e.clientY - s.y)) go(dx < 0 ? 1 : -1);
      }}
    >
      <div className="lb-top">
        <span className="lb-count num">{index + 1} / {n}</span>
        <button ref={close} type="button" className="lb-btn" onClick={onClose} aria-label="Close">
          <X size={22} />
        </button>
      </div>
      <div className="lb-stage" onClick={(e) => e.target === e.currentTarget && onClose()}>
        {item.kind === "image" ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={item.id} src={item.url} alt="" draggable={false} />
        ) : (
          <LightboxVideo key={item.id} url={item.url} />
        )}
      </div>
      {n > 1 && (
        <>
          <button type="button" className="lb-btn lb-prev" onClick={() => go(-1)} aria-label="Previous">
            <ChevronLeft size={26} />
          </button>
          <button type="button" className="lb-btn lb-next" onClick={() => go(1)} aria-label="Next">
            <ChevronRight size={26} />
          </button>
        </>
      )}
    </div>,
    document.body,
  );
}

function LightboxVideo({ url }: { url: string }) {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return (
      <p className="lb-error">
        This video can&apos;t play in your browser. <a href={url} rel="noopener">Open the file</a>
      </p>
    );
  }
  return <video src={url} controls autoPlay playsInline controlsList="nodownload" onError={() => setFailed(true)} />;
}
