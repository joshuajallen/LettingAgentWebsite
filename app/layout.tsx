import type { Metadata, Viewport } from "next";
import { Albert_Sans, Gloock } from "next/font/google";
import Script from "next/script";
import { ViewTransition } from "react";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { getCatalogue } from "@/lib/listings";
import { site } from "@/site.config";
import "./globals.css";

const gloock = Gloock({ weight: "400", subsets: ["latin"], variable: "--font-gloock", display: "swap" });
const albert = Albert_Sans({ subsets: ["latin"], variable: "--font-albert", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.businessName}: homes to rent and buy in Nairobi`, template: `%s | ${site.businessName}` },
  description: `Homes to rent and buy in ${site.serviceAreas.slice(0, 4).join(", ")} and across Nairobi, from ${site.agentName}, an independent agent.`,
  openGraph: { type: "website", siteName: site.businessName, locale: "en_KE" },
};

export const viewport: Viewport = { themeColor: "#fcfbfd", width: "device-width", initialScale: 1 };

const business = {
  "@context": "https://schema.org",
  "@type": "RealEstateAgent",
  name: site.businessName,
  url: site.url,
  telephone: site.phone,
  email: site.email,
  areaServed: site.serviceAreas.map((name) => ({ "@type": "Place", name })),
  address: { "@type": "PostalAddress", addressLocality: "Nairobi", addressCountry: "KE" },
  sameAs: Object.values(site.socials).filter(Boolean),
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const { source } = await getCatalogue();
  return (
    <html lang="en-KE" className={`${gloock.variable} ${albert.variable}`}>
      <body>
        <a href="#main" className="skip">Skip to content</a>
        <Header />
        <ViewTransition>
          <main id="main">{children}</main>
        </ViewTransition>
        <Footer sample={source === "sample"} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(business).replace(/</g, "\\u003c") }} />
        {site.analytics.plausibleDomain && (
          <Script defer data-domain={site.analytics.plausibleDomain} src="https://plausible.io/js/script.js" strategy="afterInteractive" />
        )}
      </body>
    </html>
  );
}
