export type Deal = "rent" | "sale";
export type Status = "available" | "under-offer" | "let" | "sold";
export type Term = "short" | "long" | "both";
export type Period = "month" | "night" | "total";
export type Furnished = "furnished" | "semi" | "unfurnished";

export type Photo = { src: string; alt: string; blur?: string };

export type Listing = {
  id: string; // e.g. NRB-0042
  slug: string; // nrb-0042-2-bed-apartment-kilimani
  status: Status;
  deal: Deal;
  term: Term | null; // rent only
  title: string;
  description: string;
  price: number | null; // null = price on request
  currency: string;
  period: Period;
  serviceCharge: number | null;
  deposit: string;
  city: string;
  suburb: string;
  lat: number; // already fuzzed: never the exact address
  lng: number;
  type: string;
  beds: number | null;
  baths: number | null;
  size: number | null;
  furnished: Furnished | null;
  amenities: string[];
  availableFrom: string | null; // YYYY-MM-DD
  featured: boolean;
  listedOn: string; // YYYY-MM-DD
  statusChangedOn: string | null;
  photos: Photo[];
};

// What a grid card needs. Keeps the client payload small on 3G.
export type Card = Omit<Listing, "description" | "photos" | "deposit" | "serviceCharge"> & {
  cover: Photo | null;
  photoCount: number;
};

export type Stats = {
  toRent: number;
  toBuy: number;
  suburbs: number;
  recentlyLet: number;
};
