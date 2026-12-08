import type { Metadata } from "next";
import { Suspense } from "react";
import { EnquiryForm } from "@/components/EnquiryForm";
import { GeneralEnquiry } from "@/components/GeneralEnquiry";
import { whatsapp } from "@/lib/format";
import { site } from "@/site.config";

export const metadata: Metadata = { title: "Contact", description: `WhatsApp, call or email ${site.agentName} about renting, buying, letting or selling in Nairobi.` };

export default function Page() {
  return (
    <>
      <header className="page-head container">
        <h1>WhatsApp is quickest</h1>
        <p className="lead">If it’s about a particular home, start with its reference, like NRB-0101.</p>
      </header>
      <div className="container two-col">
        <ul className="contact-list">
          <li><span>WhatsApp</span><a href={whatsapp("Hi, I found you through your website.")}>Message me</a></li>
          <li><span>Phone</span><a href={`tel:${site.phone.replace(/\s/g, "")}`}>{site.phone}</a></li>
          <li><span>Email</span><a href={`mailto:${site.email}`}>{site.email}</a></li>
          <li><span>Based in</span><p>{site.officeArea}. Viewings by appointment.</p></li>
        </ul>
        <Suspense fallback={<EnquiryForm kind="general" sourcePage="/contact" whatsappText="Hi, I found you through your website." submitLabel="Send" />}>
          <GeneralEnquiry sourcePage="/contact" />
        </Suspense>
      </div>
    </>
  );
}
