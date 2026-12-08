import Image from "next/image";
import Link from "next/link";
import { ListingCard } from "@/components/ListingCard";
import { Icon } from "@/components/Icon";
import { toOptions } from "@/lib/filters";
import { whatsapp } from "@/lib/format";
import { getCatalogue, toCard } from "@/lib/listings";
import type { Listing } from "@/lib/types";
import { site } from "@/site.config";

const min = site.listings.statsMinimum;
const open = (l: Listing) => l.status === "available" || l.status === "under-offer";

export default async function Home() {
  const { listings, stats } = await getCatalogue();
  const live = listings.filter(open);
  const newest = [...live].sort((a, b) => b.listedOn.localeCompare(a.listedOn));
  const featured = [...newest.filter((l) => l.featured), ...newest.filter((l) => !l.featured)].slice(0, 6);
  // Door photos come from homes not already in the featured grid, so the same picture never shows twice.
  const shown = new Set(featured.map((l) => l.id));
  const coverFor = (deal: Listing["deal"]) =>
    (newest.find((l) => l.deal === deal && !shown.has(l.id) && l.photos[0]) ?? newest.find((l) => l.deal === deal && l.photos[0]))?.photos[0];
  const rentCover = coverFor("rent");
  const buyCover = coverFor("sale");
  const suburbs = toOptions(live.map((l) => l.suburb));

  const tiles = [
    { n: stats.toRent, label: "homes to rent right now", href: "/rent" },
    { n: stats.toBuy, label: "homes for sale", href: "/buy" },
    { n: stats.suburbs, label: "suburbs with a home on the books", href: null },
    { n: stats.recentlyLet, label: `let or sold in the last ${site.listings.recentlyLetDays} days`, href: null },
  ].filter((t) => t.n >= min);

  return (
    <>
      <section className="hero container" aria-labelledby="hero-title">
        <div className="hero__head">
          <h1 id="hero-title">Homes from Kilimani to Karen</h1>
          <p className="hero__sub">Quote a home’s reference on WhatsApp and I’ll arrange a viewing.</p>
        </div>

        <div className="doors">
          {[
            { href: "/rent", label: "Looking to rent", n: stats.toRent, photo: rentCover },
            { href: "/buy", label: "Looking to buy", n: stats.toBuy, photo: buyCover },
          ].map((d, i) => (
            <Link key={d.href} href={d.href} className="door">
              {d.photo && (
                <Image src={d.photo.src} alt="" fill priority={i === 0} sizes="(max-width: 48rem) 100vw, 50vw" quality={55}
                  placeholder={d.photo.blur ? "blur" : "empty"} blurDataURL={d.photo.blur} />
              )}
              <span className="door__text">
                <span className="door__label">{d.label}</span>
                {d.n >= min && (
                  <span className="door__count">
                    <span className="num">{d.n}</span> homes
                  </span>
                )}
              </span>
            </Link>
          ))}
        </div>

        <p className="hero__secondary">
          <span>Own a property?</span>
          <Link href="/let">Looking to let</Link>
          <Link href="/sell">Looking to sell</Link>
        </p>
      </section>

      <section className="container" aria-label="Quick search">
        <form className="quick" action="/rent" method="get">
          <label className="field">
            <span>Area</span>
            <select name="suburb" defaultValue="">
              <option value="">Anywhere</option>
              {suburbs.map((s) => (
                <option key={s.value} value={s.value}>{s.label}</option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>Bedrooms</span>
            <select name="beds" defaultValue="">
              <option value="">Any</option>
              <option value="1">1+</option>
              <option value="2">2+</option>
              <option value="3">3+</option>
              <option value="4">4+</option>
            </select>
          </label>
          <div className="quick__go">
            <button className="btn" type="submit" formAction="/rent">Search rentals</button>
            <button className="btn btn--ghost" type="submit" formAction="/buy">Search sales</button>
          </div>
        </form>
      </section>

      {featured.length > 0 && (
      <section className="section container" aria-labelledby="featured-title" data-reveal>
        <div className="section__head">
          <h2 id="featured-title">Homes I’d go and see first</h2>
          <Link href="/rent">All homes to rent</Link>
        </div>
        <ul className="grid" role="list">
          {featured.map((l) => (
            <li key={l.id}>
              <ListingCard card={toCard(l)} />
            </li>
          ))}
        </ul>
      </section>
      )}

      {tiles.length >= 2 && (
        <section className="section container" aria-labelledby="stats-title" data-reveal>
          <div className="section__head">
            <h2 id="stats-title">Counted from today’s listings</h2>
          </div>
          <div className="stats">
            {tiles.map((t) => {
              const body = (
                <>
                  <span className="stat__value num">{t.n}</span>
                  <span className="stat__label">{t.label}</span>
                </>
              );
              return (
                <div className="stat" key={t.label}>
                  {t.href ? <Link href={t.href}>{body}</Link> : body}
                </div>
              );
            })}
          </div>
        </section>
      )}

      <section className="section container" aria-labelledby="owners-title" data-reveal>
        <div className="section__head">
          <h2 id="owners-title">Own a place? I’ll find the tenant or the buyer</h2>
        </div>
        <div className="split">
          <div className="offer">
            <h3>Letting your property</h3>
            <p>I photograph it, find and check the tenant, and see the lease signed.</p>
            <Link href="/let">How letting with me works</Link>
          </div>
          <div className="offer">
            <h3>Selling your property</h3>
            <p>An asking price from what’s sold nearby, then serious buyers only.</p>
            <Link href="/sell">How selling with me works</Link>
          </div>
        </div>
      </section>

      <section className="section container" aria-labelledby="trust-title" data-reveal>
        <div className="trust">
          <h2 id="trust-title">You deal with me, start to finish</h2>
          <dl>
            <dt>The person on WhatsApp is the person at the viewing</dt>
            <dd>No call centre and no hand-offs. You message me, and I open the door.</dd>
            <dt>Fees</dt>
            <dd>{site.fees}</dd>
            {site.earbNumber && (
              <>
                <dt>Registered</dt>
                <dd>Estate Agents Registration Board, number {site.earbNumber}.</dd>
              </>
            )}
          </dl>
        </div>
      </section>

      <section className="section container" aria-labelledby="closer-title">
        <div className="closer">
          <h2 id="closer-title">Not seeing the right place yet?</h2>
          <p className="lead">Send me the area, the budget and when you need to move. New homes come onto the books most weeks.</p>
          <div className="actions">
            <Link className="btn" href="/enquire">Tell me what you need</Link>
            <a className="btn btn--ghost" href={whatsapp("Hi, I'm looking for a home. Here's what I need:")}>
              <Icon name="chat" size={18} />
              WhatsApp me
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
