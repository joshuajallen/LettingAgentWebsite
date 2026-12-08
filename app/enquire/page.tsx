import type { Metadata } from "next";
import { Suspense } from "react";
import { EnquiryForm } from "@/components/EnquiryForm";
import { GeneralEnquiry } from "@/components/GeneralEnquiry";

export const metadata: Metadata = {
  title: "Tell me what you’re looking for",
  description: "Send your area, budget and move-in date, and I’ll message you when a home that fits comes in.",
};

const fallback = (
  <EnquiryForm kind="general" sourcePage="/enquire" whatsappText="Hi, I'm looking for a home. Here's what I need:" submitLabel="Send what I’m looking for" />
);

export default function Page() {
  return (
    <>
      <header className="page-head container">
        <h1>Tell me what you’re looking for</h1>
        <p className="lead">The area, the budget and when you need to move. I’ll message you when something fits.</p>
      </header>
      <div className="container two-col">
        <div className="prose" style={{ paddingBottom: 0 }}>
          <h2 style={{ marginTop: 0 }}>What happens next</h2>
          <ol>
            <li>I read every one of these myself.</li>
            <li>If something on my books fits, I send it over with its reference.</li>
            <li>If not, I keep your brief and message you when a match comes in.</li>
          </ol>
        </div>
        <Suspense fallback={fallback}>
          <GeneralEnquiry sourcePage="/enquire" />
        </Suspense>
      </div>
    </>
  );
}
