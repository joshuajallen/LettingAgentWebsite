import type { Metadata } from "next";
import { SavedList } from "@/components/SavedList";
import { getCatalogue, toCard } from "@/lib/listings";

export const metadata: Metadata = { title: "Saved homes", robots: { index: false } };

export default async function Page() {
  const { listings } = await getCatalogue();
  return (
    <>
      <header className="page-head container">
        <h1>Saved homes</h1>
        <p className="lead">Kept on this phone only. Nothing to sign up for.</p>
      </header>
      <div className="container">
        <SavedList cards={listings.map(toCard)} />
      </div>
    </>
  );
}
