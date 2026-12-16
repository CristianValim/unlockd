"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ImageUp } from "lucide-react";

/** Thumbnail picker for a pack or service: uploads straight to storage, then the server swaps it in. */
export function ThumbnailUploader({
  target,
  id,
  url,
  scan,
}: {
  target: "pack" | "service";
  id: string;
  url: string | null;
  scan: string;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [preview, setPreview] = useState<string | null>(null);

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
  return (
    <div className="thumb-uploader">
      <label className={`thumb-drop ${shown ? "has-image" : ""}`}>
        {shown ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={shown} alt="Thumbnail" />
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
      {!preview && scan === "pending" && <p className="muted small-note">Waiting for the safety scan.</p>}
      {!preview && scan === "flagged" && <p className="error small-note">This image was blocked by the safety scan. Upload another one.</p>}
      {message && <p className="muted small-note" role="status">{message}</p>}
    </div>
  );
}
