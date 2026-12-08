"use client";
import Link from "next/link";
import type { Card } from "@/lib/types";
import { Figure } from "./Figure";
import { ListingCard } from "./ListingCard";
import { useSaved } from "./SaveButton";

export function SavedList({ cards }: { cards: Card[] }) {
  const ids = useSaved();
  const saved = ids.map((id) => cards.find((c) => c.id === id)).filter((c): c is Card => Boolean(c));
  const gone = ids.length - saved.length;
  if (!saved.length) {
    return (
      <div className="empty">
        <Figure name="Basket" label="An empty wire basket" className="empty__figure" />
        <div className="empty__text">
          <h2>{gone ? "The homes you saved have gone" : "Nothing saved yet"}</h2>
          <p>Tap the heart on any home and it waits here, on this phone, for when you’re ready to compare.</p>
          <div className="actions">
            <Link className="btn" href="/rent">Homes to rent</Link>
            <Link className="btn btn--ghost" href="/buy">Homes for sale</Link>
          </div>
        </div>
      </div>
    );
  }
  return (
    <>
      {gone > 0 && <p className="hint">{gone === 1 ? "One home you saved has" : `${gone} homes you saved have`} since been let or taken down.</p>}
      <ul className="grid" role="list" style={{ paddingTop: "var(--space-lg)" }}>
        {saved.map((c) => (
          <li key={c.id}><ListingCard card={c} /></li>
        ))}
      </ul>
    </>
  );
}
