// Search filters <-> URL. Shared by the server (default render) and the browser (live filtering),
// so a link pasted into WhatsApp opens exactly the search it was copied from.
import type { Card, Deal, Period } from "./types.ts";
import { slugify } from "./parse.ts";

export type Sort = "new" | "price-asc" | "price-desc";
export type Filters = {
  city: string; // slug, "" = any
  suburbs: string[]; // slugs
  term: "short" | "long" | "all";
  min: number | null;
  max: number | null;
  beds: number | null; // minimum
  baths: number | null; // minimum
  types: string[]; // slugs
  furnished: string[]; // furnished | semi | unfurnished
  amenities: string[]; // slugs
  from: string | null; // "available by" YYYY-MM-DD
  sort: Sort;
  view: "grid" | "map";
};

type Params = { get(name: string): string | null };

const list = (v: string | null) => (v ? v.split(",").map((s) => s.trim()).filter(Boolean) : []);
const int = (v: string | null) => {
  const n = v == null || v === "" ? NaN : Number(v);
  return Number.isFinite(n) && n >= 0 ? Math.round(n) : null;
};

export function parseFilters(p: Params, deal: Deal): Filters {
  const term = p.get("term");
  const sort = p.get("sort");
  const from = p.get("from");
  return {
    city: p.get("city") ?? "",
    suburbs: list(p.get("suburb")),
    term: deal === "rent" && (term === "short" || term === "all") ? term : "long",
    min: int(p.get("min")),
    max: int(p.get("max")),
    beds: int(p.get("beds")),
    baths: int(p.get("baths")),
    types: list(p.get("type")),
    furnished: list(p.get("furnished")),
    amenities: list(p.get("amen")),
    from: from && /^\d{4}-\d{2}-\d{2}$/.test(from) ? from : null,
    sort: sort === "price-asc" || sort === "price-desc" ? sort : "new",
    view: p.get("view") === "map" ? "map" : "grid",
  };
}

export function toSearch(f: Filters, deal: Deal): string {
  const q = new URLSearchParams();
  if (f.city) q.set("city", f.city);
  if (f.suburbs.length) q.set("suburb", f.suburbs.join(","));
  if (deal === "rent" && f.term !== "long") q.set("term", f.term);
  if (f.min != null) q.set("min", String(f.min));
  if (f.max != null) q.set("max", String(f.max));
  if (f.beds != null) q.set("beds", String(f.beds));
  if (f.baths != null) q.set("baths", String(f.baths));
  if (f.types.length) q.set("type", f.types.join(","));
  if (f.furnished.length) q.set("furnished", f.furnished.join(","));
  if (f.amenities.length) q.set("amen", f.amenities.join(","));
  if (f.from) q.set("from", f.from);
  if (f.sort !== "new") q.set("sort", f.sort);
  if (f.view !== "grid") q.set("view", f.view);
  const s = q.toString().replace(/%2C/g, ",");
  return s ? `?${s}` : "";
}

// Which price unit the slider is in. Short lets are per night, long lets per month,
// so "all terms" has no single unit and the price filter is hidden.
export function priceUnit(f: Filters, deal: Deal): Period | null {
  if (deal === "sale") return "total";
  return f.term === "short" ? "night" : f.term === "long" ? "month" : null;
}

export function priceBounds(cards: Card[], unit: Period | null): [number, number] | null {
  const prices = cards.filter((c) => c.price != null && c.period === unit).map((c) => c.price!);
  return prices.length ? [Math.min(...prices), Math.max(...prices)] : null;
}

export function countActive(f: Filters): number {
  return (
    (f.city ? 1 : 0) +
    (f.suburbs.length ? 1 : 0) +
    (f.min != null || f.max != null ? 1 : 0) +
    (f.beds != null ? 1 : 0) +
    (f.baths != null ? 1 : 0) +
    (f.types.length ? 1 : 0) +
    (f.furnished.length ? 1 : 0) +
    (f.amenities.length ? 1 : 0) +
    (f.from ? 1 : 0)
  );
}

const closed = (c: Card) => c.status === "let" || c.status === "sold";

export function applyFilters(cards: Card[], f: Filters, deal: Deal): Card[] {
  const unit = priceUnit(f, deal);
  const out = cards.filter((c) => {
    if (c.deal !== deal) return false;
    if (deal === "rent" && f.term !== "all" && c.term !== f.term && c.term !== "both") return false;
    if (f.city && slugify(c.city) !== f.city) return false;
    if (f.suburbs.length && !f.suburbs.includes(slugify(c.suburb))) return false;
    // With a price limit set, a home priced in another unit (per night in a monthly search) or not priced
    // at all can't be shown to fit the budget, so it drops out. Without a limit, everything stays.
    if (unit && (f.min != null || f.max != null)) {
      if (c.price == null || c.period !== unit) return false;
      if (f.min != null && c.price < f.min) return false;
      if (f.max != null && c.price > f.max) return false;
    }
    if (f.beds != null && (c.beds ?? 0) < f.beds) return false;
    if (f.baths != null && (c.baths ?? 0) < f.baths) return false;
    if (f.types.length && !f.types.includes(slugify(c.type))) return false;
    if (f.furnished.length && (!c.furnished || !f.furnished.includes(c.furnished))) return false;
    if (f.amenities.length) {
      const have = new Set(c.amenities.map(slugify));
      if (!f.amenities.every((a) => have.has(a))) return false;
    }
    if (f.from && (closed(c) || (c.availableFrom != null && c.availableFrom > f.from))) return false;
    return true;
  });
  return sortCards(out, f.sort);
}

export function sortCards(cards: Card[], sort: Sort): Card[] {
  const price = (c: Card) => c.price ?? (sort === "price-asc" ? Infinity : -Infinity);
  return [...cards].sort((a, b) => {
    // Let and sold stay visible for social proof, but never above something he can still let.
    if (closed(a) !== closed(b)) return closed(a) ? 1 : -1;
    if (sort === "price-asc") return price(a) - price(b);
    if (sort === "price-desc") return price(b) - price(a);
    return b.listedOn.localeCompare(a.listedOn);
  });
}

// Distinct values as { slug, label } pairs for the filter chips.
export const toOptions = (values: string[]) =>
  [...new Set(values.filter(Boolean))].sort().map((v) => ({ value: slugify(v), label: v }));
