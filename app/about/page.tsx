import type { Metadata } from "next";
import Link from "next/link";
import { site } from "@/site.config";

export const metadata: Metadata = { title: "About", description: `${site.agentName}, an independent letting and sales agent in Nairobi.` };

export default function Page() {
  return (
    <>
      <header className="page-head container">
        <h1>{site.agentName}</h1>
        <p className="lead">Independent letting and sales agent, {site.officeArea}.</p>
      </header>
      <div className="container prose">
        <p className="review-note">Placeholder: replace this page with your own words before launch.</p>
        <p>[Two or three sentences in your own voice: how long you’ve worked in Nairobi property, the areas you know best, and why you work on your own.]</p>
        <p>[One sentence on how you work: for example, that you visit every home yourself before it’s listed.]</p>
        {site.earbNumber && <p>Registered with the Estate Agents Registration Board, number {site.earbNumber}.</p>}
        <div className="actions">
          <Link className="btn" href="/contact">Get in touch</Link>
          <Link className="btn btn--ghost" href="/rent">See homes to rent</Link>
        </div>
      </div>
    </>
  );
}
