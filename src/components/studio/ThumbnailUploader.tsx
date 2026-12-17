"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { Crosshair, ImageUp } from "lucide-react";
import { setThumbnailFocus } from "@/app/studio/thumbnail-actions";

/** Thumbnail picker for a pack or service: uploads straight to storage, then the server swaps it in. */
export function ThumbnailUploader({
  target,
  id,
  url,
  scan,
  x = 50,
  y = 50,
}: {
  target: "pack" | "service";
  id: string;
  url: string | null;
  scan: string;
  x?: number;
  y?: number;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [adjusting, setAdjusting] = useState(false);
  const [focus, setFocus] = useState({ x, y });
  const [saved, setSaved] = useState({ x, y });
  const drag = useRef<{ px: number; py: number; x: number; y: number } | null>(null);

  const clamp = (n: number) => Math.round(Math.min(100, Math.max(0, n)));
  async function saveFocus() {
    setBusy(true);
    const res = await setThumbnailFocus({ target, id, ...focus });
    setBusy(false);
    if (res.ok) {
      setSaved(focus);
      setAdjusting(false);
      setMessage("Position saved.");
      router.refresh();
    } else {
      setMessage("Couldn't save the position. Try again.");
    }
  }

  async function upload(file: File) {
    setBusy(true);
    setMessage(null);
    setPreview(URL.createObjectURL(file));
    try {
      const res = await fetch("/api/studio/thumbnails", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ target, id, contentType: file.type, size: file.size }),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(body.error ?? "Upload failed");
      const put = await fetch(body.uploadUrl, { method: "PUT", headers: { "Content-Type": file.type }, body: file });
      if (!put.ok) throw new Error("Upload failed");
      const done = await fetch("/api/studio/thumbnails/complete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ target, id, key: body.key }),
      });
      if (!done.ok) throw new Error("The image was rejected. Use a JPEG, PNG, WebP or AVIF up to 10 MB.");
      setFocus({ x: 50, y: 50 });
      setSaved({ x: 50, y: 50 });
      setMessage("Thumbnail saved. It appears once the safety scan finishes.");
      router.refresh();
    } catch (e) {
      setPreview(null);
      setMessage(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setBusy(false);
    }
  }

  const shown = preview ?? url;
  const pos = `${focus.x}% ${focus.y}%`;

  if (adjusting && shown) {
    return (
      <div className="thumb-uploader">
        <div
          className="thumb-drop has-image adjusting"
          role="slider"
          tabIndex={0}
          aria-label="Thumbnail position. Drag the image, or use the arrow keys."
          aria-valuetext={`${focus.x}% across, ${focus.y}% down`}
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            drag.current = { px: e.clientX, py: e.clientY, ...focus };
          }}
          onPointerMove={(e) => {
            const d = drag.current;
            if (!d) return;
            const r = e.currentTarget.getBoundingClientRect();
            // Dragging the picture right shows more of its left side, like moving a photo in a frame.
            setFocus({ x: clamp(d.x - ((e.clientX - d.px) / r.width) * 150), y: clamp(d.y - ((e.clientY - d.py) / r.height) * 150) });
          }}
          onPointerUp={() => (drag.current = null)}
          onPointerCancel={() => (drag.current = null)}
          onKeyDown={(e) => {
            const step = e.shiftKey ? 10 : 2;
            const moves: Record<string, [number, number]> = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
            const m = moves[e.key];
            if (!m) return;
            e.preventDefault();
            setFocus((f) => ({ x: clamp(f.x + m[0]), y: clamp(f.y + m[1]) }));
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={shown} alt="" draggable={false} style={{ objectPosition: pos }} />
          <span className="thumb-hint">Drag to choose what shows</span>
        </div>
        <div className="thumb-actions">
          <button type="button" className="ghost small" onClick={() => setFocus({ x: 50, y: 50 })} disabled={busy}>Centre</button>
          <button type="button" className="secondary small" onClick={() => { setFocus(saved); setAdjusting(false); }} disabled={busy}>Cancel</button>
          <button type="button" className="small" onClick={saveFocus} disabled={busy}>{busy ? "Saving…" : "Save position"}</button>
        </div>
      </div>
    );
  }

  return (
    <div className="thumb-uploader">
      <label className={`thumb-drop ${shown ? "has-image" : ""}`}>
        {shown ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={shown} alt="Thumbnail" style={{ objectPosition: pos }} />
        ) : (
          <span className="thumb-empty">
            <ImageUp size={26} />
            <b>Add a thumbnail</b>
            <span>JPEG, PNG, WebP or AVIF, up to 10 MB. 4:3 works best.</span>
          </span>
        )}
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp,image/avif"
          hidden
          disabled={busy}
          onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])}
        />
        {shown && <span className="thumb-change">{busy ? "Uploading…" : "Change"}</span>}
      </label>
      {url && !preview && (
        <div className="thumb-actions">
          <button type="button" className="secondary small" onClick={() => { setMessage(null); setAdjusting(true); }}>
            <Crosshair size={15} /> Adjust position
          </button>
        </div>
      )}
      {!preview && scan === "pending" && <p className="muted small-note">Waiting for the safety scan.</p>}
      {!preview && scan === "flagged" && <p className="error small-note">This image was blocked by the safety scan. Upload another one.</p>}
      {message && <p className="muted small-note" role="status">{message}</p>}
    </div>
  );
}
