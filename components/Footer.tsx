import Link from "next/link";
import { site } from "@/site.config";
import { whatsapp } from "@/lib/format";
import { slugify } from "@/lib/parse";
import { Wordmark } from "./Header";

const socials = Object.entries(site.socials).filter(([, url]) => url) as [string, string][];
const socialName: Record<string, string> = { instagram: "Instagram", facebook: "Facebook", tiktok: "TikTok", linkedin: "LinkedIn", x: "X" };

export function Footer({ sample }: { sample: boolean }) {
  return (
    <footer className="site-footer">
      <div className="container site-footer__grid">
        <div className="site-footer__brand">
          <Wordmark />
          <p>
            {site.agentName}, independent letting and sales agent. {site.officeArea}.
          </p>
          {site.earbNumber && <p>EARB registration {site.earbNumber}</p>}
        </div>

        <div>
          <h2 className="site-footer__head">Talk to me</h2>
          <ul className="site-footer__list">
            <li><a href={whatsapp("Hi, I found you through your website.")}>WhatsApp</a></li>
            <li><a href={`tel:${site.phone.replace(/\s/g, "")}`}>{site.phone}</a></li>
            <li><a href={`mailto:${site.email}`}>{site.email}</a></li>
            {socials.map(([k, url]) => (
              <li key={k}><a href={url} rel="me noopener">{socialName[k] ?? k}</a></li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="site-footer__head">Homes</h2>
          <ul className="site-footer__list">
            <li><Link href="/rent">To rent</Link></li>
            <li><Link href="/rent?term=short">Short lets</Link></li>
            <li><Link href="/buy">For sale</Link></li>
            <li><Link href="/let">Let your property</Link></li>
            <li><Link href="/sell">Sell your property</Link></li>
            <li><Link href="/saved">Saved homes</Link></li>
          </ul>
        </div>

        <div>
          <h2 className="site-footer__head">Areas I cover</h2>
          <ul className="site-footer__list site-footer__areas">
            {site.serviceAreas.map((a) => (
              <li key={a}><Link href={`/rent?suburb=${slugify(a)}`}>{a}</Link></li>
            ))}
          </ul>
        </div>
      </div>

      <div className="container site-footer__base">
        <p>
          <Link href="/services">Services</Link>
          <Link href="/about">About</Link>
          <Link href="/contact">Contact</Link>
          <Link href="/terms">Terms</Link>
          <Link href="/privacy">Privacy</Link>
        </p>
        {sample && (
          <p className="site-footer__credit">
            Showing sample listings. Placeholder photos from <a href="https://unsplash.com/license">Unsplash</a>, used under the Unsplash licence.
          </p>
        )}
      </div>
    </footer>
  );
}
