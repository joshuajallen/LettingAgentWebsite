import type { Metadata } from "next";
import { SearchPage } from "@/components/SearchPage";

export const metadata: Metadata = {
  title: "Homes to rent in Nairobi",
  description: "Apartments, townhouses and houses to rent in Nairobi, long let or short let, with every photo and the price.",
  alternates: { canonical: "/rent" },
};

export default function Page() {
  return <SearchPage deal="rent" />;
}
