import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { Suspense } from "react";
import { AreaMap } from "@/components/AreaMap";
import { EnquiryForm } from "@/components/EnquiryForm";
import { Gallery } from "@/components/Gallery";
import { Icon } from "@/components/Icon";
import { ListingCard } from "@/components/ListingCard";
import { SaveButton } from "@/components/SaveButton";
import { ShareButton } from "@/components/ShareButton";
import { availability, facts, furnishedLabel, listingUrl, money, priceLine, statusLabel, whatsappAbout } from "@/lib/format";
import { getCatalogue, getListing, similar, toCard } from "@/lib/listings";
import type { Listing } from "@/lib/types";
import { site } from "@/site.config";

export async function generateStaticParams() {
  const { listings } = await getCatalogue();
  // Cache Components refuses an empty list; with an empty Sheet, a placeholder that renders the not-found page.
  return listings.length ? listings.map((l) => ({ slug: l.slug })) : [{ slug: "none" }];
}

function summary(l: Listing) {
  const p = priceLine(l);
  return [`${p.amount}${p.unit ? ` ${p.unit}` : ""}`, facts(l).join(", "), `${l.suburb || l.city}.`, l.description.split(/(?<=\.)\s/)[0] ?? ""]
    .filter(Boolean)
    .join(". ")
    .replace(/\.\./g, ".")
    .slice(0, 200);
}

export async function generateMetadata({ params }: PageProps<"/property/[slug]">): Promise<Metadata> {
  const l = await getListing((await params).slug);
  if (!l) return { title: "Home not found" };
  const title = `${l.title}, ${l.suburb || l.city} (${l.id})`;
  return {
    title,
    description: summary(l),
    alternates: { canonical: `/property/${l.slug}` },
    openGraph: { title, description: summary(l), url: listingUrl(l), type: "website" },
  };
}

export default function Page(props: PageProps<"/property/[slug]">) {
  return (
    <Suspense fallback={<div className="container property" style={{ minHeight: "100vh" }} />}>
      <Property params={props.params} />
    </Suspense>
  );
}

async function Property({ params }: { params: PageProps<"/property/[slug]">["params"] }) {
  const { slug } = await params;
  const l = await getListing(slug);
  if (!l) notFound();
  // Old link with a stale suburb or bed count in it: send it to the current address.
  if (slug !== l.slug) permanentRedirect(`/property/${l.slug}`);

  const { listings, today } = await getCatalogue();
  const more = similar(l, listings);
  const price = priceLine(l);
  const closed = l.status === "let" || l.status === "sold";
  const back = l.deal === "rent" ? { href: "/rent", label: "Homes to rent" } : { href: "/buy", label: "Homes for sale" };

  const keyFacts: [string, string][] = [
    ["Type", l.type],
    ...(l.beds ? [["Bedrooms", String(l.beds)] as [string, string]] : []),
    ...(l.baths ? [["Bathrooms", String(l.baths)] as [string, string]] : []),
    ...(l.size ? [["Size", `${l.size} m²`] as [string, string]] : []),
    ...(l.furnished ? [["Furnishing", furnishedLabel[l.furnished]] as [string, string]] : []),
    ["Availability", availability(l, today)],
    ...(l.deal === "rent" && l.term ? [["Term", l.term === "short" ? "Short let" : l.term === "both" ? "Short or long" : "Long let"] as [string, string]] : []),
    ...(l.serviceCharge ? [["Service charge", `${money(l.serviceCharge, l.currency)} a month`] as [string, string]] : []),
    ...(l.deposit ? [["Deposit", l.deposit] as [string, string]] : []),
  ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "RealEstateListing",
    name: l.title,
    url: listingUrl(l),
    datePosted: l.listedOn,
    description: l.description || summary(l),
    image: l.photos.slice(0, 5).map((p) => `${site.url}${p.src}`),
    identifier: l.id,
    offers: {
      "@type": "Offer",
      price: l.price ?? undefined,
      priceCurrency: l.currency,
      businessFunction: l.deal === "rent" ? "http://purl.org/goodrelations/v1#LeaseOut" : "http://purl.org/goodrelations/v1#Sell",
      availability: closed ? "https://schema.org/SoldOut" : "https://schema.org/InStock",
    },
    contentLocation: { "@type": "Place", name: `${l.suburb}, ${l.city}`, address: { "@type": "PostalAddress", addressLocality: l.suburb || l.city, addressRegion: l.city, addressCountry: "KE" } },
  };

  return (
    <article className="property has-stickybar">
      <div className="container">
        <nav className="crumbs" aria-label="Breadcrumb">
          <Link href={back.href}>{back.label}</Link>
          <span aria-hidden="true">/</span>
          <span>{l.suburb || l.city}</span>
        </nav>
        <Gallery id={l.id} photos={l.photos} title={l.title} />

        <div className="property__layout">
          <div>
            <header className="property__head">
              <p className="property__ref">
                <span className="property__ref-id num">{l.id}</span>
                {statusLabel[l.status] && <span className={`tag tag--${l.status}`} style={{ position: "static" }}>{statusLabel[l.status]}</span>}
              </p>
              <h1>{l.title}</h1>
              <p className="property__where">{l.suburb ? `${l.suburb}, ${l.city}` : l.city}</p>
              <p className="property__price">
                <span className="num">{price.amount}</span>
                {price.unit && <span className="card__unit"> {price.unit}</span>}
              </p>
            </header>

            <dl className="facts">
              {keyFacts.map(([k, v]) => (
                <div key={k}>
                  <dt>{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>

            {l.description && (
              <section className="property__block">
                <h2>About this home</h2>
                <p className="property__desc">{l.description}</p>
              </section>
            )}

            {l.amenities.length > 0 && (
              <section className="property__block">
                <h2>What it has</h2>
                <ul className="amenities">
                  {l.amenities.map((a) => (
                    <li key={a}>{a}</li>
                  ))}
                </ul>
              </section>
            )}

            <section className="property__block">
              <h2>Where it is</h2>
              <p className="muted">The circle shows the area, not the building. I’ll send the exact location when we book a viewing.</p>
              <AreaMap lat={l.lat} lng={l.lng} label={`${l.suburb || l.city}`} />
            </section>

            <section className="property__block" id="enquire">
              <h2>{closed ? "Looking for something like this?" : `Ask about ${l.id}`}</h2>
              <EnquiryForm
                kind="property"
                propertyId={l.id}
                sourcePage={`/property/${l.slug}`}
                defaultMessage={closed
                  ? `I saw ${l.id} has gone. I'm looking for something similar in ${l.suburb || l.city}.`
                  : `Hi, I'd like to view ${l.id}, ${l.title}. When could I see it?`}
                whatsappText={`Hi, I'm interested in ${l.id}: ${l.title}. ${listingUrl(l)}`}
                submitLabel={closed ? "Send" : "Ask to view"}
              />
            </section>
          </div>

          <aside className="aside" aria-label="Contact about this home">
            <div className="aside__box">
              <h2>Quote <span className="num">{l.id}</span></h2>
              <p className="muted">I’ll know exactly which home you mean.</p>
              <a className="btn" href={whatsappAbout(l)}>
                <Icon name="chat" size={18} />
                WhatsApp me about this
              </a>
              <a className="btn btn--ghost" href="#enquire">Send an enquiry</a>
              <div className="actions">
                <ShareButton url={listingUrl(l)} title={`${l.title} (${l.id})`} />
                <SaveButton id={l.id} label={l.title} variant="inline" />
              </div>
            </div>
          </aside>
        </div>

        {more.length > 0 && (
          <section className="section" aria-labelledby="similar-title">
            <div className="section__head">
              <h2 id="similar-title">Similar homes</h2>
              <Link href={back.href}>See all</Link>
            </div>
            <ul className="grid" role="list">
              {more.map((m) => (
                <li key={m.id}>
                  <ListingCard card={toCard(m)} />
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>

      <div className="stickybar">
        <a className="btn" href={whatsappAbout(l)}>
          <Icon name="chat" size={18} />
          WhatsApp
        </a>
        <a className="btn btn--ghost" href="#enquire">Enquire</a>
      </div>

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
    </article>
  );
}
