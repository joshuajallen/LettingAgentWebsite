import type { Metadata } from "next";
import { site } from "@/site.config";

export const metadata: Metadata = { title: "Privacy notice", robots: { index: false } };

export default function Page() {
  return (
    <>
      <header className="page-head container"><h1>Privacy notice</h1></header>
      <div className="container prose">
        <p className="review-note">
          Draft for review against Kenya’s Data Protection Act, 2019. Check with an advocate before launch, and check whether you need to register
          with the Office of the Data Protection Commissioner (ODPC) as a data controller.
        </p>
        <h2>Who is responsible</h2>
        <p>{site.agentName} ({site.businessName}), {site.officeArea}, is the data controller for information you send through this site. Contact: <a href={`mailto:${site.email}`}>{site.email}</a>.</p>
        <h2>What I collect</h2>
        <ul>
          <li>What you type into a form: your name, phone number, email, how you’d like to be contacted and your message.</li>
          <li>For landlords and sellers: the property’s location, type, expected price and any photo link you share.</li>
          <li>The page you sent the form from and, for a property enquiry, its reference.</li>
        </ul>
        <h2>Why, and on what basis</h2>
        <p>To reply to you, arrange viewings and, if you ask, market your property. The basis is your consent when you send the form, and steps you ask me to take before any agreement.</p>
        <h2>Where it’s kept</h2>
        <p>Form messages are saved in a Google Sheet in my Google account and sent to me by email. Google may store this data outside Kenya; I rely on Google’s safeguards for those transfers.</p>
        <h2>How long</h2>
        <p>I keep enquiries for [24 months] after we last spoke, then delete them, unless they become part of a tenancy or sale I must keep records for.</p>
        <h2>Your rights</h2>
        <p>Under the Data Protection Act, 2019 you can ask to see the information I hold about you, have it corrected or deleted, and object to its use. Email me and I’ll respond within the time the law requires. You can also complain to the Office of the Data Protection Commissioner at odpc.go.ke.</p>
        <h2>On your device</h2>
        <ul>
          <li>Saved homes are stored only in your browser’s local storage. They never reach me.</li>
          <li>The forms use Cloudflare Turnstile to block spam bots.</li>
          <li>{site.analytics.plausibleDomain ? "Visits are counted with Plausible Analytics, which uses no cookies and collects no personal data." : "This site doesn’t use analytics or advertising cookies."}</li>
        </ul>
        <p className="muted">Last updated: [date].</p>
      </div>
    </>
  );
}
