// Turns one Sheet row into a Listing. Lenient on purpose: a typo or a blank cell
// should cost one field, never the whole site. Only a missing ID or listing type drops the row.
import type { Deal, Furnished, Listing, Period, Status, Term } from "./types.ts";
import { CITIES, findAmenity, findPlace, findType, key } from "./vocab.ts";

export type RawRow = Record<string, string | number | boolean | null | undefined>;
export type Parsed =
  | { ok: true; active: boolean; listing: Omit<Listing, "photos"> }
  | { ok: false; reason: string };

// Header aliases, matched after lower-casing and stripping punctuation, so "Size (sqm)" = "sizesqm".
// "Internal notes" is deliberately absent: it is never read, so it can never reach a page.
const COLUMNS: Record<string, string[]> = {
  id: ["propertyid", "id", "ref", "reference"],
  active: ["active", "live", "show"],
  status: ["status"],
  deal: ["listingtype", "deal", "forrentorsale"],
  term: ["term", "letterm"],
  title: ["title", "headline"],
  description: ["description"],
  price: ["price"],
  currency: ["currency"],
  period: ["priceperiod", "period"],
  serviceCharge: ["servicecharge"],
  deposit: ["deposit"],
  city: ["city", "town"],
  suburb: ["suburb", "area", "neighbourhood", "estate"],
  pin: ["mappin", "pin", "coordinates", "location"],
  type: ["propertytype"],
  beds: ["beds", "bedrooms"],
  baths: ["baths", "bathrooms"],
  size: ["sizesqm", "size", "sqm"],
  furnished: ["furnished", "furnishing"],
  amenities: ["amenities", "features"],
  availableFrom: ["availablefrom", "available"],
  featured: ["featured"],
  listedOn: ["datelisted", "listed", "listedon"],
  updatedOn: ["lastupdated", "updated"],
  statusChangedOn: ["statuschanged", "statuschangedon"],
};

function normaliseRow(raw: RawRow) {
  const byKey = new Map(Object.entries(raw).map(([k, v]) => [key(k), v]));
  const out: Record<string, RawRow[string]> = {};
  for (const [field, aliases] of Object.entries(COLUMNS)) {
    for (const a of aliases) {
      if (byKey.has(a)) {
        out[field] = byKey.get(a);
        break;
      }
    }
  }
  return out;
}

const str = (v: unknown) => (v == null ? "" : String(v).trim());
const yes = (v: unknown) => v === true || /^(y|yes|true|1|✓)$/i.test(str(v));

// "150,000", "KES 150k", "15m", "15 mn" all become numbers.
export function num(v: unknown): number | null {
  if (typeof v === "number") return Number.isFinite(v) && v >= 0 ? v : null;
  let s = str(v).toLowerCase().replace(/kes|ksh|kshs|sh|\/=|,|\s/g, "");
  if (!s) return null;
  let mult = 1;
  if (/(m|mn|million)$/.test(s)) {
    mult = 1_000_000;
    s = s.replace(/(m|mn|million)$/, "");
  } else if (/k$/.test(s)) {
    mult = 1_000;
    s = s.slice(0, -1);
  }
  const n = parseFloat(s);
  return Number.isFinite(n) && n >= 0 ? Math.round(n * mult) : null;
}

const iso = (d: Date) => (isNaN(d.getTime()) ? null : d.toISOString().slice(0, 10));

// Sheets serial numbers, ISO dates, and day-first Kenyan dates (8/12/2026 = 8 December).
export function date(v: unknown): string | null {
  if (v instanceof Date) return iso(v);
  if (typeof v === "number") {
    if (v > 20000 && v < 80000) return iso(new Date(Date.UTC(1899, 11, 30) + v * 86400000));
    return null;
  }
  const s = str(v);
  if (!s || /^(now|immediate(ly)?|asap|today)$/i.test(s)) return null;
  let m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (m) return iso(new Date(Date.UTC(+m[1], +m[2] - 1, +m[3])));
  m = s.match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{2,4})/);
  if (m) {
    const y = m[3].length === 2 ? 2000 + +m[3] : +m[3];
    return iso(new Date(Date.UTC(y, +m[2] - 1, +m[1])));
  }
  return iso(new Date(s));
}

function pickDeal(v: unknown): Deal | null {
  const s = key(str(v));
  if (/^(rent|let|letting|rental|torent|forrent)$/.test(s)) return "rent";
  if (/^(sale|sell|buy|forsale|tobuy)$/.test(s)) return "sale";
  return null;
}

function pickStatus(v: unknown): Status {
  const s = key(str(v));
  if (/^(underoffer|offer|reserved|pending)$/.test(s)) return "under-offer";
  if (/^(let|letagreed|rented|taken|occupied)$/.test(s)) return "let";
  if (/^(sold|soldstc)$/.test(s)) return "sold";
  return "available";
}

function pickTerm(v: unknown): Term {
  const s = key(str(v));
  if (s.startsWith("short")) return "short";
  if (s === "both" || s === "either" || s === "all") return "both";
  return "long";
}

function pickPeriod(v: unknown, deal: Deal, term: Term | null): Period {
  const s = key(str(v));
  if (/night|daily|day/.test(s)) return "night";
  if (/month|pm/.test(s)) return "month";
  if (/total|once|outright/.test(s)) return "total";
  if (deal === "sale") return "total";
  return term === "short" ? "night" : "month";
}

function pickFurnished(v: unknown): Furnished | null {
  const s = key(str(v));
  if (!s) return null;
  if (s.startsWith("semi") || s.startsWith("part")) return "semi";
  if (s.startsWith("un") || s === "no" || s === "n") return "unfurnished";
  if (s.startsWith("furn") || s.startsWith("fully") || s === "yes" || s === "y") return "furnished";
  return null;
}

const titleCase = (s: string) => s.toLowerCase().replace(/\b\p{L}/gu, (c) => c.toUpperCase());

export const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

// Pin can be "-1.29, 36.78" or a Google Maps URL with @lat,lng or ?q=lat,lng in it.
export function parsePin(v: unknown): { lat: number; lng: number } | null {
  const s = str(v);
  const m = s.match(/(-?\d{1,2}\.\d+)\s*,\s*(-?\d{2,3}\.\d+)/) ?? s.match(/!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/);
  if (!m) return null;
  const lat = +m[1];
  const lng = +m[2];
  // Kenya's bounding box, roughly. Anything outside is a typo.
  return lat > -5 && lat < 5.5 && lng > 33.5 && lng < 42 ? { lat, lng } : null;
}

// Moves the pin 150-400 m in a direction fixed by the ID, so it is stable across reloads
// but never lands on the front door.
function fuzz(id: string, p: { lat: number; lng: number }) {
  let h = 2166136261;
  for (const c of id) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  const angle = ((h >>> 0) % 360) * (Math.PI / 180);
  const metres = 150 + ((h >>> 9) % 250);
  const dLat = (metres / 111_320) * Math.cos(angle);
  const dLng = (metres / (111_320 * Math.cos((p.lat * Math.PI) / 180))) * Math.sin(angle);
  return { lat: +(p.lat + dLat).toFixed(5), lng: +(p.lng + dLng).toFixed(5) };
}

export function parseRow(raw: RawRow, defaultCurrency = "KES"): Parsed {
  const r = normaliseRow(raw);
  const id = str(r.id).toUpperCase().replace(/\s+/g, "");
  if (!id) return { ok: false, reason: "no property ID" };
  const deal = pickDeal(r.deal);
  if (!deal) return { ok: false, reason: `${id}: listing type is not rent or sale` };

  const term = deal === "rent" ? pickTerm(r.term) : null;
  const typeRaw = str(r.type);
  const type = findType(typeRaw) ?? (typeRaw ? titleCase(typeRaw) : "Property");

  const suburbRaw = str(r.suburb);
  const place = suburbRaw ? findPlace(suburbRaw) : undefined;
  const suburb = place?.name ?? titleCase(suburbRaw);
  const cityRaw = str(r.city);
  const city = place?.city ?? (cityRaw ? titleCase(cityRaw) : "Nairobi");
  const centre = parsePin(r.pin) ?? place ?? CITIES[city] ?? CITIES.Nairobi;

  const beds = num(r.beds);
  const roomless = type === "Studio" || type === "Bedsitter" || type === "Land" || type === "Commercial";
  const where = suburb || city;
  const title =
    str(r.title) ||
    `${beds && !roomless ? `${beds}-bed ` : ""}${type.toLowerCase()} in ${where}`.replace(/^./, (c) => c.toUpperCase());

  const amenities = [
    ...new Set(
      str(r.amenities)
        .split(/[,;\n]/)
        .map((a) => a.trim())
        .filter(Boolean)
        .map((a) => findAmenity(a) ?? titleCase(a)),
    ),
  ];

  const listedOn = date(r.listedOn) ?? date(r.updatedOn) ?? "2000-01-01";

  return {
    ok: true,
    active: yes(r.active),
    listing: {
      id,
      slug: slugify([id, beds && !roomless ? `${beds}-bed` : "", type, suburb || city].filter(Boolean).join(" ")),
      status: pickStatus(r.status),
      deal,
      term,
      title,
      description: str(r.description),
      price: num(r.price),
      currency: str(r.currency).toUpperCase() || defaultCurrency,
      period: pickPeriod(r.period, deal, term),
      serviceCharge: num(r.serviceCharge),
      deposit: str(r.deposit),
      city,
      suburb,
      ...fuzz(id, centre),
      type,
      beds: roomless && type !== "Commercial" && type !== "Land" ? 0 : beds,
      baths: num(r.baths),
      size: num(r.size),
      furnished: pickFurnished(r.furnished),
      amenities,
      availableFrom: date(r.availableFrom),
      featured: yes(r.featured),
      listedOn,
      statusChangedOn: date(r.statusChangedOn) ?? date(r.updatedOn),
    },
  };
}

// The ID is the stable part of a slug. Old links with a stale suburb or bed count still resolve.
export const idFromSlug = (slug: string) => slug.match(/^[a-z]{2,6}-?\d+/i)?.[0].toUpperCase() ?? "";
