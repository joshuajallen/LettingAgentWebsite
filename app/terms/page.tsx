import type { Metadata } from "next";
import { site } from "@/site.config";

export const metadata: Metadata = { title: "Terms of use", robots: { index: false } };

export default function Page() {
  return (
    <>
      <header className="page-head container"><h1>Terms of use</h1></header>
      <div className="container prose">
        <p className="review-note">Draft for review. Have a Kenyan advocate check this before launch. It is a starting point, not legal advice.</p>
        <h2>Who we are</h2>
        <p>This site is run by {site.agentName} ({site.businessName}), an independent estate agent based in {site.officeArea}. “I”, “me” and “my” mean {site.agentName}.</p>
        <h2>The listings</h2>
        <p>Details, prices and photos come from property owners and are shared in good faith. They can change or be withdrawn at any time, and a listing is not an offer or a contract. Please check anything that matters to you, such as size, service charge or title, before you commit.</p>
        <p>Maps show the general area, not the exact location. I share the address when we arrange a viewing.</p>
        <h2>Fees</h2>
        <p>Viewing a property through this site is free. Any fee for letting or selling is agreed in writing with the owner before work starts.</p>
        <h2>Using the site</h2>
        <ul>
          <li>Don’t copy listings or photos for use elsewhere without permission.</li>
          <li>Don’t use the forms to send spam or anything unlawful.</li>
          <li>Links to other sites, such as WhatsApp or OpenStreetMap, are covered by their own terms.</li>
        </ul>
        <h2>Liability</h2>
        <p>I work to keep the site accurate and available but can’t promise it always will be. To the extent the law allows, I’m not liable for losses from relying on a listing without checking it.</p>
        <h2>Law</h2>
        <p>These terms are governed by the laws of Kenya.</p>
        <p className="muted">Last updated: [date].</p>
      </div>
    </>
  );
}
