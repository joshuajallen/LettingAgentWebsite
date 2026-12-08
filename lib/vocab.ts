// Fixed vocabularies used to clean up what comes out of the Sheet.
// The Sheet's dropdowns use the same labels (see google/setup.gs).

type Place = { name: string; city: string; lat: number; lng: number; aliases?: string[] };

// Approximate suburb centres. Only used to place a pin when a listing has no map pin of its own.
export const PLACES: Place[] = [
  { name: "Kilimani", city: "Nairobi", lat: -1.2905, lng: 36.7837 },
  { name: "Kileleshwa", city: "Nairobi", lat: -1.2795, lng: 36.78 },
  { name: "Lavington", city: "Nairobi", lat: -1.277, lng: 36.769 },
  { name: "Westlands", city: "Nairobi", lat: -1.2655, lng: 36.803 },
  { name: "Riverside", city: "Nairobi", lat: -1.2735, lng: 36.799, aliases: ["riverside drive"] },
  { name: "Parklands", city: "Nairobi", lat: -1.26, lng: 36.818 },
  { name: "Spring Valley", city: "Nairobi", lat: -1.252, lng: 36.788 },
  { name: "Loresho", city: "Nairobi", lat: -1.254, lng: 36.758 },
  { name: "Kitisuru", city: "Nairobi", lat: -1.235, lng: 36.78 },
  { name: "Runda", city: "Nairobi", lat: -1.218, lng: 36.815 },
  { name: "Gigiri", city: "Nairobi", lat: -1.234, lng: 36.806 },
  { name: "Muthaiga", city: "Nairobi", lat: -1.247, lng: 36.836 },
  { name: "Karen", city: "Nairobi", lat: -1.319, lng: 36.708 },
  { name: "Langata", city: "Nairobi", lat: -1.35, lng: 36.755, aliases: ["lang'ata"] },
  { name: "Upper Hill", city: "Nairobi", lat: -1.298, lng: 36.815, aliases: ["upperhill"] },
  { name: "Hurlingham", city: "Nairobi", lat: -1.296, lng: 36.793 },
  { name: "Ruaka", city: "Nairobi", lat: -1.205, lng: 36.78 },
  { name: "Nyali", city: "Mombasa", lat: -4.023, lng: 39.71 },
  { name: "Shanzu", city: "Mombasa", lat: -3.968, lng: 39.743 },
];

export const CITIES: Record<string, { lat: number; lng: number }> = {
  Nairobi: { lat: -1.2864, lng: 36.8172 },
  Mombasa: { lat: -4.0435, lng: 39.6682 },
};

export const PROPERTY_TYPES = [
  "Apartment",
  "House",
  "Townhouse",
  "Maisonette",
  "Studio",
  "Bedsitter",
  "Commercial",
  "Land",
] as const;

const TYPE_ALIASES: Record<string, string> = {
  flat: "Apartment",
  apartments: "Apartment",
  villa: "House",
  bungalow: "House",
  standalone: "House",
  bedsit: "Bedsitter",
  office: "Commercial",
  shop: "Commercial",
  plot: "Land",
};

export const AMENITIES = [
  "Parking",
  "Backup generator",
  "Borehole",
  "Lift",
  "Swimming pool",
  "Gym",
  "24h security",
  "CCTV",
  "DSQ",
  "Balcony",
  "Garden",
  "Pet friendly",
  "Wi-Fi / fibre",
  "Solar water heating",
  "Children's play area",
] as const;

const AMENITY_ALIASES: Record<string, string> = {
  generator: "Backup generator",
  backuppower: "Backup generator",
  elevator: "Lift",
  pool: "Swimming pool",
  security: "24h security",
  guards: "24h security",
  askari: "24h security",
  servantquarter: "DSQ",
  servantsquarter: "DSQ",
  sq: "DSQ",
  pets: "Pet friendly",
  petfriendly: "Pet friendly",
  wifi: "Wi-Fi / fibre",
  fibre: "Wi-Fi / fibre",
  fiber: "Wi-Fi / fibre",
  internet: "Wi-Fi / fibre",
  solar: "Solar water heating",
  playground: "Children's play area",
  playarea: "Children's play area",
};

export const key = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");

const placeIndex = new Map<string, Place>();
for (const p of PLACES) {
  placeIndex.set(key(p.name), p);
  for (const a of p.aliases ?? []) placeIndex.set(key(a), p);
}
export const findPlace = (suburb: string) => placeIndex.get(key(suburb));

const typeIndex = new Map<string, string>(PROPERTY_TYPES.map((t) => [key(t), t]));
for (const [a, t] of Object.entries(TYPE_ALIASES)) typeIndex.set(a, t);
export const findType = (s: string) => typeIndex.get(key(s));

const amenityIndex = new Map<string, string>(AMENITIES.map((a) => [key(a), a]));
for (const [a, t] of Object.entries(AMENITY_ALIASES)) amenityIndex.set(a, t);
export const findAmenity = (s: string) => amenityIndex.get(key(s));
