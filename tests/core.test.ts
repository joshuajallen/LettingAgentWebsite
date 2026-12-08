// Run with: npm test   (Node's built-in runner; no extra dependencies)
import { test } from "node:test";
import assert from "node:assert/strict";
import { seedRows } from "../data/seed.ts";
import { applyFilters, parseFilters, priceBounds, toSearch } from "../lib/filters.ts";
import { date, idFromSlug, num, parsePin, parseRow } from "../lib/parse.ts";
import type { Card } from "../lib/types.ts";

test("num reads prices the way people type them", () => {
  assert.equal(num("KES 135k"), 135000);
  assert.equal(num("15m"), 15_000_000);
  assert.equal(num("12.5 mn"), 12_500_000);
  assert.equal(num("1,500,000"), 1_500_000);
  assert.equal(num("Ksh 95,000/="), 95000);
  assert.equal(num(""), null);
  assert.equal(num("ask"), null);
  assert.equal(num(-3), null);
});

test("date handles Sheets serials, ISO and day-first dates", () => {
  assert.equal(date(45000), "2023-03-15");
  assert.equal(date("2026-12-05"), "2026-12-05");
  assert.equal(date("5/12/2026"), "2026-12-05"); // 5 December, not May 12
  assert.equal(date("now"), null);
  assert.equal(date(""), null);
});

test("parsePin accepts coordinates and Maps links, rejects places outside Kenya", () => {
  assert.deepEqual(parsePin("-1.2921, 36.7820"), { lat: -1.2921, lng: 36.782 });
  assert.deepEqual(parsePin("https://www.google.com/maps/place/x/@-1.2633,36.8045,17z"), { lat: -1.2633, lng: 36.8045 });
  assert.equal(parsePin("51.5072, -0.1276"), null);
  assert.equal(parsePin("near the mall"), null);
});

test("a messy row is cleaned up, not dropped", () => {
  const r = parseRow({
    "Property ID": " nrb-0130", Active: "y", "Listing type": "rent", Price: "KES 135k", Suburb: "kilimani ",
    "Property type": "flat", Beds: "2", Amenities: "parking; generator, wifi, rooftop bar",
  });
  assert.ok(r.ok);
  const l = r.listing;
  assert.equal(l.id, "NRB-0130");
  assert.equal(l.suburb, "Kilimani");
  assert.equal(l.city, "Nairobi");
  assert.equal(l.type, "Apartment");
  assert.equal(l.price, 135000);
  assert.equal(l.period, "month");
  assert.equal(l.term, "long");
  assert.equal(l.title, "2-bed apartment in Kilimani");
  assert.deepEqual(l.amenities, ["Parking", "Backup generator", "Wi-Fi / fibre", "Rooftop Bar"]);
  assert.equal(l.slug, "nrb-0130-2-bed-apartment-kilimani");
  assert.equal(idFromSlug(l.slug), "NRB-0130");
});

test("rows without an ID or a listing type are skipped with a reason", () => {
  assert.equal(parseRow({ "Listing type": "Rent" }).ok, false);
  assert.equal(parseRow({ "Property ID": "NRB-1", "Listing type": "??" }).ok, false);
});

test("internal notes never leave the parser", () => {
  const r = parseRow({ "Property ID": "NRB-1", "Listing type": "Sale", "Internal notes": "owner is divorcing, will drop price" });
  assert.ok(r.ok);
  assert.ok(!JSON.stringify(r).includes("divorcing"));
});

test("the map pin is moved off the exact spot, the same way every time", () => {
  const row = { "Property ID": "NRB-7", "Listing type": "Rent", "Map pin": "-1.2900, 36.7800" };
  const a = parseRow(row), b = parseRow(row);
  assert.ok(a.ok && b.ok);
  assert.deepEqual([a.listing.lat, a.listing.lng], [b.listing.lat, b.listing.lng]);
  const metres = Math.hypot((a.listing.lat + 1.29) * 111320, (a.listing.lng - 36.78) * 111320);
  assert.ok(metres > 120 && metres < 450, `moved ${metres} m`);
});

// Seed rows as grid cards
const cards: Card[] = seedRows.flatMap((raw) => {
  const r = parseRow(raw);
  if (!r.ok || !r.active) return [];
  const { description: _d, deposit: _p, serviceCharge: _s, ...rest } = r.listing;
  return [{ ...rest, cover: null, photoCount: 0 }];
});
const q = (s: string) => new URLSearchParams(s);

test("filters survive a trip through the URL", () => {
  const s = "?city=nairobi&suburb=kilimani,westlands&term=short&min=5000&max=15000&beds=1&type=apartment&amen=wi-fi-fibre&sort=price-asc&view=map";
  assert.equal(toSearch(parseFilters(q(s), "rent"), "rent"), s);
  assert.equal(toSearch(parseFilters(q(""), "rent"), "rent"), "");
  assert.equal(parseFilters(q("term=short"), "sale").term, "long"); // term is rent-only
});

test("rent defaults to long lets; short shows short and 'both'", () => {
  const long = applyFilters(cards, parseFilters(q(""), "rent"), "rent");
  assert.ok(long.length > 5 && long.every((c) => c.term === "long" || c.term === "both"));
  const short = applyFilters(cards, parseFilters(q("term=short"), "rent"), "rent");
  assert.deepEqual(short.map((c) => c.id).sort(), ["NRB-0120", "NRB-0121", "NRB-0122", "NRB-0123"]);
});

test("price, beds and suburb filters", () => {
  const f = parseFilters(q("max=130000&beds=2&suburb=kilimani"), "rent");
  const ids = applyFilters(cards, f, "rent").map((c) => c.id);
  assert.ok(ids.includes("NRB-0101"));
  assert.ok(!ids.includes("NRB-0109")); // studio, 0 beds
  assert.ok(!ids.includes("NRB-0130")); // 135k
  assert.ok(applyFilters(cards, f, "rent").every((c) => c.suburb === "Kilimani" && (c.beds ?? 0) >= 2));
});

test("a price limit drops homes priced in another unit", () => {
  const ids = applyFilters(cards, parseFilters(q("max=200000"), "rent"), "rent").map((c) => c.id);
  assert.ok(!ids.includes("NRB-0121")); // "both" term, priced per night
  assert.equal(applyFilters(cards, parseFilters(q("max=1000"), "rent"), "rent").length, 0);
});

test("let and sold sort last, whatever the sort order", () => {
  for (const sort of ["new", "price-asc", "price-desc"]) {
    const out = applyFilters(cards, parseFilters(q(`sort=${sort}`), "sale"), "sale");
    const firstClosed = out.findIndex((c) => c.status === "sold");
    assert.ok(firstClosed === -1 || out.slice(firstClosed).every((c) => c.status === "sold" || c.status === "let"));
  }
});

test("price bounds follow the data, per unit", () => {
  assert.deepEqual(priceBounds(cards.filter((c) => c.deal === "sale"), "total"), [10_500_000, 50_000_000]);
  const night = priceBounds(cards.filter((c) => c.deal === "rent"), "night");
  assert.ok(night && night[0] >= 8000 && night[1] <= 20000);
});
