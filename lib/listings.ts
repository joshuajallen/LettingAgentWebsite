// The single source of listings for every page. Cached for ~10 minutes and tagged "listings",
// so /api/refresh can force an update straight after he edits the Sheet.
import { readFile } from "node:fs/promises";
import path from "node:path";
import { cacheLife, cacheTag } from "next/cache";
import sharp from "sharp";
import { seedPhotos, seedRows } from "@/data/seed";
import { site } from "@/site.config";
import { fetchDriveFile, googleConfigured, listPhotos, readSheet } from "./google";
import { idFromSlug, parseRow, type RawRow } from "./parse";
import type { Card, Listing, Stats } from "./types";

// today is captured with the cache, so "available now" refreshes when the listings do.
export type Catalogue = { listings: Listing[]; stats: Stats; source: "google" | "sample"; today: string };

const DAY = 86400000;
const daysSince = (d: string | null) => (d ? (Date.now() - Date.parse(d)) / DAY : Infinity);

// Last catalogue that loaded cleanly. If Google has a bad minute we keep serving this
// rather than an empty site to someone who just tapped a WhatsApp link.
let lastGood: Catalogue | null = null;

export async function getCatalogue(): Promise<Catalogue> {
  "use cache";
  cacheLife("listings");
  cacheTag("listings");

  // USE_SAMPLE_DATA=1 keeps the sample homes showing even when Google is connected.
  const useGoogle = googleConfigured() && process.env.USE_SAMPLE_DATA?.trim() !== "1";
  let rows: RawRow[];
  let photos: Record<string, string[]>;
  try {
    [rows, photos] = useGoogle ? await Promise.all([readSheet(), listPhotos()]) : [seedRows, seedPhotos];
  } catch (err) {
    console.error("[listings] Google read failed:", err);
    if (lastGood) return lastGood;
    throw err; // no good copy yet: let Next keep whatever page it already has
  }

  const all: (Omit<Listing, "photos"> & { active: boolean })[] = [];
  const seen = new Set<string>();
  for (const raw of rows) {
    const parsed = parseRow(raw, site.currency);
    if (!parsed.ok) {
      console.warn(`[listings] skipped row: ${parsed.reason}`);
      continue;
    }
    if (seen.has(parsed.listing.id)) {
      console.warn(`[listings] duplicate ID ${parsed.listing.id}, keeping the first`);
      continue;
    }
    seen.add(parsed.listing.id);
    all.push({ ...parsed.listing, active: parsed.active });
  }

  const visible = all.filter((l) => {
    if (!l.active) return false;
    if (l.status === "available" || l.status === "under-offer") return true;
    // Let/sold stays up for a few weeks as proof he gets results, then drops off.
    return daysSince(l.statusChangedOn) <= site.listings.letVisibleDays;
  });

  const listings: Listing[] = await Promise.all(
    visible.map(async ({ active: _, ...l }) => {
      const files = photos[l.id] ?? [];
      const srcs = useGoogle ? files.map((f) => `/api/img/${f}`) : files;
      return {
        ...l,
        photos: await Promise.all(
          srcs.map(async (src, i) => ({
            src,
            alt: `${l.title}, photo ${i + 1} of ${srcs.length}`,
            // shortcut: blur placeholder for the cover only; extend to the gallery if first paint looks rough.
            blur: i === 0 ? await getBlur(src) : undefined,
          })),
        ),
      };
    }),
  );

  const open = listings.filter((l) => l.status === "available" || l.status === "under-offer");
  const stats: Stats = {
    toRent: open.filter((l) => l.deal === "rent").length,
    toBuy: open.filter((l) => l.deal === "sale").length,
    suburbs: new Set(open.map((l) => l.suburb).filter(Boolean)).size,
    recentlyLet: all.filter(
      (l) => (l.status === "let" || l.status === "sold") && daysSince(l.statusChangedOn) <= site.listings.recentlyLetDays,
    ).length,
  };

  const catalogue: Catalogue = { listings, stats, source: useGoogle ? "google" : "sample", today: new Date().toISOString().slice(0, 10) };
  lastGood = catalogue;
  return catalogue;
}

// Tiny blurred preview, cached forever per image (a Drive file ID never changes its photo in practice).
async function getBlur(src: string): Promise<string | undefined> {
  "use cache";
  cacheLife("max");
  try {
    const out = await sharp(await photoBytes(src)).resize(16).webp({ quality: 40 }).toBuffer();
    return `data:image/webp;base64,${out.toString("base64")}`;
  } catch {
    return undefined;
  }
}

// The original bytes of a listing photo, from Drive or from /public/seed.
export async function photoBytes(src: string): Promise<Buffer> {
  if (src.startsWith("/api/img/")) {
    return Buffer.from(await (await fetchDriveFile(src.slice("/api/img/".length))).arrayBuffer());
  }
  if (!src.startsWith("/seed/") || src.includes("..")) throw new Error("not a listing photo");
  return readFile(path.join(process.cwd(), "public", src));
}

export const toCard = ({ description: _d, photos, deposit: _p, serviceCharge: _s, ...rest }: Listing): Card => ({
  ...rest,
  cover: photos[0] ?? null,
  photoCount: photos.length,
});

export async function getListing(slug: string) {
  const { listings } = await getCatalogue();
  const id = idFromSlug(slug);
  return listings.find((l) => l.id === id) ?? null;
}

export function similar(listing: Listing, listings: Listing[], n = 3): Listing[] {
  const score = (l: Listing) =>
    (l.suburb === listing.suburb ? 3 : 0) +
    (l.type === listing.type ? 1 : 0) +
    (l.beds === listing.beds ? 1 : 0) +
    (listing.price && l.price ? 2 - Math.min(2, Math.abs(l.price - listing.price) / listing.price) : 0);
  return listings
    .filter((l) => l.id !== listing.id && l.deal === listing.deal && (l.status === "available" || l.status === "under-offer"))
    .sort((a, b) => score(b) - score(a))
    .slice(0, n);
}
