// WhatsApp link preview: the cover photo cropped to 1200 x 630, kept small because
// WhatsApp quietly drops preview images that are too heavy.
import sharp from "sharp";
import { getListing, photoBytes } from "@/lib/listings";

export const size = { width: 1200, height: 630 };
export const contentType = "image/jpeg";
export const alt = "Cover photo of the property";

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const l = await getListing((await params).slug);
  const src = l?.photos[0]?.src;
  let jpeg: Buffer;
  try {
    if (!src) throw new Error("no photo");
    jpeg = await sharp(await photoBytes(src)).resize(1200, 630, { fit: "cover" }).jpeg({ quality: 72, mozjpeg: true }).toBuffer();
  } catch {
    // Plain paper-coloured card rather than a broken preview.
    jpeg = await sharp({ create: { width: 1200, height: 630, channels: 3, background: { r: 251, g: 250, b: 252 } } }).jpeg().toBuffer();
  }
  return new Response(new Uint8Array(jpeg), {
    headers: { "content-type": "image/jpeg", "cache-control": "public, max-age=3600, s-maxage=86400" },
  });
}
