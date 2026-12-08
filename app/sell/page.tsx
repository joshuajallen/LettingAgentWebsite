import type { Metadata } from "next";
import { OwnerPage } from "@/components/OwnerPage";

export const metadata: Metadata = {
  title: "Sell your property",
  description: "Selling a home in Nairobi: an asking price from recent sales, viewings with serious buyers, one agent until transfer.",
};

export default function Page() {
  return <OwnerPage kind="sell" />;
}
