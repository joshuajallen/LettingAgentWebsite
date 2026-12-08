import type { MetadataRoute } from "next";
import { getCatalogue } from "@/lib/listings";
import { site } from "@/site.config";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { listings } = await getCatalogue();
  const pages = ["", "/rent", "/buy", "/let", "/sell", "/enquire", "/services", "/about", "/contact", "/terms", "/privacy"];
  return [
    ...pages.map((p) => ({ url: `${site.url}${p}`, changeFrequency: "weekly" as const, priority: p === "" ? 1 : 0.7 })),
    ...listings.map((l) => ({ url: `${site.url}/property/${l.slug}`, lastModified: l.statusChangedOn ?? l.listedOn, changeFrequency: "daily" as const, priority: 0.8 })),
  ];
}
