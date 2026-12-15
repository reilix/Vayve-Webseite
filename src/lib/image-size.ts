import fs from "node:fs/promises";
import path from "node:path";
import { UPLOADS_DIR } from "./paths";

export type ImageSize = { width: number; height: number };

/**
 * Liest Breite und Höhe aus dem Kopf einer JPEG-, PNG-, WebP- oder GIF-Datei.
 * Rein und ohne native Abhängigkeit — sharp wäre für zwei Zahlen ein Binary
 * mehr, das auf SiteGround laufen muss. Unbekanntes Format → null.
 */
export function parseImageSize(buf: Uint8Array): ImageSize | null {
  const dv = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
  const ascii = (o: number, n: number) =>
    String.fromCharCode(...buf.subarray(o, o + n));

  // PNG: IHDR folgt direkt auf die Signatur
  if (buf.length >= 24 && buf[0] === 0x89 && ascii(1, 3) === "PNG") {
    return { width: dv.getUint32(16), height: dv.getUint32(20) };
  }

  // GIF
  if (buf.length >= 10 && ascii(0, 3) === "GIF") {
    return { width: dv.getUint16(6, true), height: dv.getUint16(8, true) };
  }

  // WebP: VP8 (verlustbehaftet), VP8L (verlustfrei), VP8X (erweitert)
  if (buf.length >= 30 && ascii(0, 4) === "RIFF" && ascii(8, 4) === "WEBP") {
    const chunk = ascii(12, 4);
    if (chunk === "VP8 ") {
      return {
        width: dv.getUint16(26, true) & 0x3fff,
        height: dv.getUint16(28, true) & 0x3fff,
      };
    }
    if (chunk === "VP8L") {
      const b = dv.getUint32(21, true);
      return { width: (b & 0x3fff) + 1, height: ((b >> 14) & 0x3fff) + 1 };
    }
    if (chunk === "VP8X") {
      const w = buf[24] | (buf[25] << 8) | (buf[26] << 16);
      const h = buf[27] | (buf[28] << 8) | (buf[29] << 16);
      return { width: w + 1, height: h + 1 };
    }
    return null;
  }

  // JPEG: Segmente bis zum ersten SOF-Marker durchgehen
  if (buf.length >= 4 && buf[0] === 0xff && buf[1] === 0xd8) {
    let o = 2;
    while (o + 9 < buf.length) {
      if (buf[o] !== 0xff) return null;
      const marker = buf[o + 1];
      if (marker === 0xff) {
        o += 1;
        continue;
      }
      const len = dv.getUint16(o + 2);
      const isSof =
        marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc;
      if (isSof) {
        return { height: dv.getUint16(o + 5), width: dv.getUint16(o + 7) };
      }
      o += 2 + len;
    }
  }
  return null;
}

const cache = new Map<string, ImageSize | null>();

/**
 * Maße eines hochgeladenen Flyers (`/uploads/<uuid>.<ext>`). Der Dateiname ist
 * eine UUID und ändert sich bei jedem neuen Upload — der Cache kann also nie
 * veralten. Externe URLs werden nicht abgefragt: null.
 */
export async function getUploadSize(publicPath: string | null | undefined): Promise<ImageSize | null> {
  if (!publicPath || !publicPath.startsWith("/uploads/")) return null;
  if (cache.has(publicPath)) return cache.get(publicPath)!;

  let size: ImageSize | null = null;
  const file = path.resolve(UPLOADS_DIR, path.basename(publicPath));
  try {
    const handle = await fs.open(file, "r");
    try {
      // 256 KB reichen auch für JPEGs mit großem EXIF-/ICC-Block
      const buf = Buffer.alloc(256 * 1024);
      const { bytesRead } = await handle.read(buf, 0, buf.length, 0);
      size = parseImageSize(buf.subarray(0, bytesRead));
    } finally {
      await handle.close();
    }
  } catch {
    size = null;
  }
  if (size && (size.width <= 0 || size.height <= 0)) size = null;
  cache.set(publicPath, size);
  return size;
}
