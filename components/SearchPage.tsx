import { Suspense } from "react";
import { applyFilters, parseFilters, toOptions } from "@/lib/filters";
import { getCatalogue, toCard } from "@/lib/listings";
import { slugify } from "@/lib/parse";
import type { Deal } from "@/lib/types";
import { Browser } from "./Browser";
import { ListingCard } from "./ListingCard";

const copy = {
  rent: { title: "Homes to rent in Nairobi", sub: "Long lets by the month, short lets by the night. Tap a home to see every photo and message me about it." },
  sale: { title: "Homes for sale", sub: "Houses, townhouses and apartments with the asking price on every listing." },
};

export async function SearchPage({ deal }: { deal: Deal }) {
  const { listings } = await getCatalogue();
  const cards = listings.filter((l) => l.deal === deal).map(toCard);
  const pick = (f: (c: (typeof cards)[number]) => string) => toOptions(cards.map(f));
  const suburbs = [...new Map(cards.filter((c) => c.suburb).map((c) => [slugify(c.suburb), { value: slugify(c.suburb), label: c.suburb, city: slugify(c.city) }])).values()]
    .sort((a, b) => a.label.localeCompare(b.label));
  const amenities = toOptions(cards.flatMap((c) => c.amenities));
  // Rendered on the server for the first paint (and for anyone without JavaScript):
  // the default search. The filtering UI takes over once the page is interactive.
  const initial = applyFilters(cards, parseFilters(new URLSearchParams(), deal), deal);

  return (
    <>
      <header className="page-head container">
        <h1>{copy[deal].title}</h1>
        <p className="lead">{copy[deal].sub}</p>
      </header>
      <Suspense
        fallback={
          <>
            <div className="filterbar"><div className="container filterbar__inner" style={{ minHeight: 65 }} /></div>
            <div className="container">
              <p className="results-count"><span><span className="num">{initial.length}</span> homes</span></p>
              <ul className="grid" role="list">
                {initial.map((c, i) => (
                  <li key={c.id}><ListingCard card={c} priority={i < 2} /></li>
                ))}
              </ul>
            </div>
          </>
        }
      >
        <Browser
          deal={deal}
          cards={cards}
          cities={pick((c) => c.city)}
          suburbs={suburbs}
          types={pick((c) => c.type)}
          amenities={amenities}
        />
      </Suspense>
    </>
  );
}
