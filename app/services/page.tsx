import type { Metadata } from "next";
import Link from "next/link";
import { site } from "@/site.config";

export const metadata: Metadata = { title: "Services", description: "Letting, short lets, sales and home finding across Nairobi, from one independent agent." };

const services = [
  { h: "Letting", p: "For landlords: photos, pricing, tenant checks, viewings and the lease signing.", href: "/let", cta: "Let your property" },
  { h: "Short lets", p: "Furnished homes let by the night or the week, listed alongside the long lets.", href: "/rent?term=short", cta: "See short lets" },
  { h: "Sales", p: "For sellers: an asking price from recent sales, viewings with serious buyers, and the work through to transfer.", href: "/sell", cta: "Sell your property" },
  { h: "Finding you a home", p: "Tell me the area, budget and move-in date, and I’ll send you what fits as it comes in.", href: "/enquire", cta: "Tell me what you need" },
];

export default function Page() {
  return (
    <>
      <header className="page-head container">
        <h1>What I do</h1>
        <p className="lead">Four services, all handled by me, across {site.serviceAreas.slice(0, 3).join(", ")} and the rest of Nairobi.</p>
      </header>
      <div className="container two-col">
        <ol className="steps">
          {services.map((s) => (
            <li key={s.h}>
              <h3>{s.h}</h3>
              <p>{s.p} <Link href={s.href}>{s.cta}</Link></p>
            </li>
          ))}
        </ol>
        <div className="prose" style={{ paddingBottom: 0 }}>
          <h2 style={{ marginTop: 0 }}>Fees</h2>
          <p>{site.fees}</p>
        </div>
      </div>
    </>
  );
}
