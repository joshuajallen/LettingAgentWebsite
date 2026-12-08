import type { Metadata } from "next";
import { SearchPage } from "@/components/SearchPage";

export const metadata: Metadata = {
  title: "Homes for sale in Nairobi",
  description: "Houses, townhouses and apartments for sale in Nairobi, with the asking price on every listing.",
  alternates: { canonical: "/buy" },
};

export default function Page() {
  return <SearchPage deal="sale" />;
}
