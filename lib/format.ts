import { site } from "@/site.config";
import type { Card, Listing, Period } from "./types";

const group = new Intl.NumberFormat("en-KE", { maximumFractionDigits: 0 });

export function money(n: number, currency = site.currency) {
  return `${currency} ${group.format(n)}`;
}

// Sale prices read better short: KES 48M, KES 10.5M.
export function moneyShort(n: number, currency = site.currency) {
  if (n >= 1_000_000) return `${currency} ${+(n / 1_000_000).toFixed(n % 1_000_000 ? 1 : 0)}M`;
  if (n >= 10_000) return `${currency} ${+(n / 1000).toFixed(0)}k`;
  return money(n, currency);
}

export const per: Record<Period, string> = { month: "a month", night: "a night", total: "" };

export function priceLine(l: Pick<Card, "price" | "currency" | "period">) {
  if (l.price == null) return { amount: "Price on request", unit: "" };
  return { amount: l.period === "total" ? moneyShort(l.price, l.currency) : money(l.price, l.currency), unit: per[l.period] };
}

export function facts(l: Pick<Card, "beds" | "baths" | "size" | "type">) {
  const out: string[] = [];
  if (l.type === "Studio" || l.type === "Bedsitter") out.push(l.type);
  else if (l.beds) out.push(`${l.beds} bed`);
  if (l.baths) out.push(`${l.baths} bath`);
  if (l.size) out.push(`${group.format(l.size)} m²`);
  return out;
}

export const furnishedLabel = { furnished: "Furnished", semi: "Semi-furnished", unfurnished: "Unfurnished" } as const;
export const statusLabel = { available: "", "under-offer": "Under offer", let: "Let", sold: "Sold" } as const;

export function availability(l: Pick<Listing, "availableFrom" | "status">, today: string) {
  if (l.status === "let" || l.status === "sold") return statusLabel[l.status];
  if (!l.availableFrom || l.availableFrom <= today) return "Available now";
  return `From ${new Date(l.availableFrom).toLocaleDateString("en-GB", { day: "numeric", month: "long", timeZone: "UTC" })}`;
}

export const whatsapp = (text: string) => `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(text)}`;
export const listingUrl = (l: Pick<Card, "slug">) => `${site.url}/property/${l.slug}`;
export const whatsappAbout = (l: Pick<Card, "id" | "title" | "slug">) =>
  whatsapp(`Hi, I'm interested in ${l.id}: ${l.title}. ${listingUrl(l)}`);
