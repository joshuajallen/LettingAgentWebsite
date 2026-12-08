import type { Metadata } from "next";
import { OwnerPage } from "@/components/OwnerPage";

export const metadata: Metadata = {
  title: "Let your property",
  description: "Landlords: I find and check a tenant for your Nairobi property and see the lease signed.",
};

export default function Page() {
  return <OwnerPage kind="let" />;
}
