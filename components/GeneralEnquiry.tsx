"use client";
import { useSearchParams } from "next/navigation";
import { EnquiryForm } from "./EnquiryForm";

// Reads ?looking=buy from the empty-search link so the form opens on the right choice.
export function GeneralEnquiry({ sourcePage }: { sourcePage: string }) {
  const looking = useSearchParams().get("looking") === "buy" ? "buy" : "rent";
  return (
    <EnquiryForm
      key={looking}
      kind="general"
      sourcePage={sourcePage}
      defaultLooking={looking}
      whatsappText="Hi, I'm looking for a home. Here's what I need:"
      submitLabel="Send what I’m looking for"
    />
  );
}
