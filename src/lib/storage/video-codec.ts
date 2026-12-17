import "server-only";
import { signedDownloadUrl } from "./signed-urls";

/** Video codecs that current browsers can play inside MP4/QuickTime. */
const PLAYABLE = new Set(["avc1", "avc3", "hvc1", "hev1", "vp09", "av01"]);

const NAMES: Record<string, string> = {
  mp4v: "MPEG-4 Part 2",
  s263: "H.263",
  jpeg: "Motion JPEG",
  mjpa: "Motion JPEG",
  apcn: "Apple ProRes",
  apch: "Apple ProRes",
  apcs: "Apple ProRes",
  ap4h: "Apple ProRes",
};

async function range(url: string, start: number, end: number): Promise<Buffer> {
  const res = await fetch(url, { headers: { Range: `bytes=${start}-${end}` } });
  if (!res.ok) throw new Error(`range ${res.status}`);
  return Buffer.from(await res.arrayBuffer());
}

/**
 * Reads the video codec of an MP4/MOV object without downloading the whole file:
 * walks the top-level boxes to the moov box, then reads the first video sample entry.
 * Returns null when it can't tell (the upload is then allowed).
 */
export async function mp4VideoCodec(storageKey: string, size: number): Promise<string | null> {
  const url = await signedDownloadUrl(storageKey);
  let offset = 0;
  for (let guard = 0; guard < 64 && offset + 8 <= size; guard++) {
    const head = await range(url, offset, Math.min(offset + 15, size - 1));
    let boxSize = head.readUInt32BE(0);
    const type = head.toString("latin1", 4, 8);
    if (boxSize === 1 && head.length >= 16) boxSize = Number(head.readBigUInt64BE(8));
    else if (boxSize === 0) boxSize = size - offset;
    if (boxSize < 8) return null;
    if (type === "moov") {
      if (boxSize > 50 * 1024 * 1024) return null;
      const moov = await range(url, offset, offset + boxSize - 1);
      return firstVideoCodec(moov);
    }
    offset += boxSize;
  }
  return null;
}

/** Finds the sample entry of the track whose handler is 'vide'. */
function firstVideoCodec(moov: Buffer): string | null {
  let from = 0;
  for (;;) {
    const trak = moov.indexOf("trak", from, "latin1");
    if (trak < 0) return null;
    const next = moov.indexOf("trak", trak + 4, "latin1");
    const slice = moov.subarray(trak, next < 0 ? moov.length : next);
    const hdlr = slice.indexOf("hdlr", 0, "latin1");
    const isVideo = hdlr >= 0 && slice.toString("latin1", hdlr + 12, hdlr + 16) === "vide";
    const stsd = slice.indexOf("stsd", 0, "latin1");
    if (isVideo && stsd >= 0 && stsd + 20 <= slice.length) return slice.toString("latin1", stsd + 16, stsd + 20);
    if (next < 0) return null;
    from = next;
  }
}

export function isPlayableCodec(codec: string): boolean {
  return PLAYABLE.has(codec);
}

export function codecName(codec: string): string {
  return NAMES[codec] ?? codec;
}
