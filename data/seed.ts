// Sample listings, used whenever Google isn't configured. They go through the same parser as
// real Sheet rows, including a few deliberately messy ones. All properties here are fictional;
// photos are Unsplash placeholders (free licence) and must be replaced by his own.
import type { RawRow } from "../lib/parse.ts";

const day = 86400000;
const ago = (n: number) => new Date(Date.now() - n * day).toISOString().slice(0, 10);
const ahead = (n: number) => ago(-n);

type S = {
  id: string; active?: string; status?: string; deal: string; term?: string; title?: string; desc?: string;
  price: string | number; period?: string; sc?: number; dep?: string; city?: string; suburb: string;
  type: string; beds?: number | string; baths?: number; size?: number; furn?: string; amen?: string;
  from?: string; featured?: string; listed: string; changed?: string; notes?: string; pin?: string;
};

// Column names exactly as they appear in the Google Sheet.
const toRaw = (s: S): RawRow => ({
  "Property ID": s.id,
  Active: s.active ?? "Y",
  Status: s.status ?? "Available",
  "Listing type": s.deal,
  Term: s.term ?? "",
  Title: s.title ?? "",
  Description: s.desc ?? "",
  Price: s.price,
  Currency: "KES",
  "Price period": s.period ?? "",
  "Service charge": s.sc ?? "",
  Deposit: s.dep ?? "",
  City: s.city ?? "Nairobi",
  Suburb: s.suburb,
  "Map pin": s.pin ?? "",
  "Property type": s.type,
  Beds: s.beds ?? "",
  Baths: s.baths ?? "",
  "Size (sqm)": s.size ?? "",
  Furnished: s.furn ?? "",
  Amenities: s.amen ?? "",
  "Available from": s.from ?? "",
  Featured: s.featured ?? "N",
  "Date listed": s.listed,
  "Last updated": s.changed ?? s.listed,
  "Status changed": s.changed ?? "",
  "Internal notes": s.notes ?? "",
});

const rows: S[] = [
  // ---- Long lets
  {
    id: "NRB-0101", deal: "Rent", term: "Long", price: 120000, sc: 12000, dep: "2 months", suburb: "Kilimani",
    type: "Apartment", beds: 2, baths: 2, size: 110, furn: "Semi-furnished", featured: "Y", listed: ago(3),
    title: "Two-bed corner flat off Argwings Kodhek",
    desc: "Fifth-floor corner unit with windows on two sides, so it stays bright until late afternoon. Both bedrooms are en suite and the kitchen has gas and electric hobs. The block runs a borehole and a generator that covers the lifts and water pumps.",
    amen: "Parking, Lift, Backup generator, Borehole, 24h security, Balcony", notes: "Landlord prefers a 2-year lease",
  },
  {
    id: "NRB-0102", deal: "Rent", term: "Long", price: 165000, sc: 18000, dep: "2 months", suburb: "Kileleshwa",
    type: "Apartment", beds: 3, baths: 3, size: 165, furn: "Unfurnished", featured: "Y", listed: ago(5), from: ahead(14),
    title: "Three bedrooms, a DSQ and a rooftop pool",
    desc: "A three-bed with a separate DSQ off the kitchen. The rooftop has a pool and a small gym, and the compound has two covered parking bays per unit. Available from the middle of the month.",
    amen: "DSQ, Swimming pool, Gym, Lift, Backup generator, Borehole, Parking, 24h security",
  },
  {
    id: "NRB-0103", deal: "Rent", term: "Long", price: 200000, sc: 15000, dep: "2 months", suburb: "Lavington",
    type: "Townhouse", beds: 4, baths: 4, size: 280, furn: "Unfurnished", listed: ago(10),
    title: "Four-bed townhouse with its own garden",
    desc: "One of six townhouses on a quiet gated compound. The garden is private and big enough for a dog. Ground-floor guest room, three bedrooms upstairs, and a DSQ with its own entrance.",
    amen: "Garden, DSQ, Parking, Borehole, 24h security, Pet friendly, Solar water heating",
  },
  {
    id: "NRB-0104", deal: "Rent", term: "Long", price: 100000, sc: 9000, dep: "1 month", suburb: "Westlands",
    type: "Apartment", beds: 1, baths: 1, size: 62, furn: "Furnished", listed: ago(1),
    title: "Furnished one-bed, ten minutes' walk from Sarit",
    desc: "Fully furnished and ready to move into, with fibre already connected. Good for someone who works in Westlands and would rather walk than sit in traffic.",
    amen: "Wi-Fi / fibre, Gym, Lift, Backup generator, 24h security, Parking",
  },
  {
    id: "NRB-0105", deal: "Rent", term: "Long", price: 140000, sc: 14000, dep: "2 months", suburb: "Riverside",
    type: "Apartment", beds: 2, baths: 2, size: 120, furn: "Semi-furnished", listed: ago(6),
    desc: "A quiet two-bed on Riverside Drive with a long balcony over the trees. The kitchen and wardrobes are fitted; you bring the rest.",
    amen: "Lift, Balcony, Swimming pool, Backup generator, Borehole, Parking, 24h security",
  },
  {
    id: "NRB-0106", deal: "Rent", term: "Long", price: 185000, sc: 10000, dep: "2 months", suburb: "Spring Valley",
    type: "Maisonette", beds: 3, baths: 3, size: 240, furn: "Unfurnished", listed: ago(8),
    title: "Three-bed maisonette on a leafy close",
    desc: "A family maisonette with a lawn front and back and a play area shared by eight homes. Solar water heating keeps the power bill down.",
    amen: "Garden, DSQ, Borehole, Solar water heating, Children's play area, Parking, 24h security",
  },
  {
    id: "NRB-0107", deal: "Rent", term: "Long", price: 110000, sc: 8000, dep: "1 month", suburb: "Parklands",
    type: "Apartment", beds: 3, baths: 2, size: 140, furn: "Unfurnished", listed: ago(4),
    desc: "Three bedrooms for the price of most two-beds in Westlands. Close to the Aga Khan hospital and a short drive to the schools along Limuru Road.",
    amen: "Lift, Backup generator, Borehole, Children's play area, Parking",
  },
  {
    id: "NRB-0108", deal: "Rent", term: "Long", status: "Under offer", price: 200000, dep: "2 months", suburb: "Runda",
    type: "House", beds: 4, baths: 4, size: 350, furn: "Unfurnished", listed: ago(18),
    title: "Four-bed house on half an acre",
    desc: "A standalone house with a mature garden, a pool and a two-room DSQ. An offer is in, but ask: these sometimes fall through.",
    amen: "Garden, DSQ, Swimming pool, Pet friendly, Borehole, 24h security, Parking",
  },
  {
    id: "NRB-0109", deal: "Rent", term: "Long", price: 100000, sc: 7000, dep: "1 month", suburb: "Kilimani",
    type: "Studio", baths: 1, size: 45, furn: "Furnished", listed: ago(2),
    title: "Furnished studio near Yaya Centre",
    desc: "A studio laid out properly: the bed sits behind a partition, so the living space feels separate. Fibre, a gym in the block, and Yaya Centre at the end of the road.",
    amen: "Wi-Fi / fibre, Gym, Lift, Backup generator, 24h security",
  },
  {
    id: "NRB-0110", deal: "Rent", term: "Long", price: 195000, sc: 20000, dep: "2 months", suburb: "Gigiri",
    type: "Apartment", beds: 3, baths: 3, size: 180, furn: "Furnished", featured: "Y", listed: ago(7),
    title: "Furnished three-bed near the UN",
    desc: "Furnished to a high standard and five minutes from the UN complex. The landlord will consider a diplomatic clause in the lease.",
    amen: "Swimming pool, Gym, Lift, Backup generator, Borehole, 24h security, Parking, Balcony",
  },
  {
    id: "NRB-0111", deal: "Rent", term: "Long", price: 175000, dep: "2 months", suburb: "Karen",
    type: "House", beds: 3, baths: 2, size: 220, furn: "Unfurnished", listed: ago(12),
    desc: "A single-storey house on a third of an acre with a borehole and solar. Plenty of room for dogs, and the Karen shops are a short drive away.",
    amen: "Garden, Pet friendly, Borehole, Solar water heating, DSQ, Parking",
  },

  // ---- Short lets
  {
    id: "NRB-0120", deal: "Rent", term: "Short", price: 9500, period: "Per night", suburb: "Westlands",
    type: "Apartment", beds: 1, baths: 1, size: 58, furn: "Furnished", listed: ago(9),
    title: "One-bed serviced flat, nightly",
    desc: "Cleaned twice a week, with fast Wi-Fi and a desk that's actually usable. Two-night minimum.",
    amen: "Wi-Fi / fibre, Gym, Swimming pool, Lift, Backup generator, 24h security",
  },
  {
    id: "NRB-0121", deal: "Rent", term: "Both", price: 14000, period: "Per night", suburb: "Kilimani",
    type: "Apartment", beds: 2, baths: 2, size: 105, furn: "Furnished", listed: ago(11),
    desc: "A furnished two-bed you can take for a week or a year. Nightly rate shown; ask for the monthly price on stays of three months or more.",
    amen: "Wi-Fi / fibre, Lift, Backup generator, Borehole, Parking, Balcony",
  },
  {
    id: "NRB-0122", deal: "Rent", term: "Short", price: 18000, period: "Per night", city: "Mombasa", suburb: "Nyali",
    type: "Apartment", beds: 3, baths: 3, size: 170, furn: "Furnished", featured: "Y", listed: ago(15),
    title: "Three-bed by the beach in Nyali",
    desc: "Two minutes' walk to the beach, with a pool in the compound and a sea view from the main bedroom. Sleeps six.",
    amen: "Swimming pool, Wi-Fi / fibre, Parking, 24h security, Backup generator, Balcony",
  },
  {
    id: "NRB-0123", deal: "Rent", term: "Short", price: 12500, period: "Per night", city: "Mombasa", suburb: "Shanzu",
    type: "Apartment", beds: 2, baths: 2, furn: "Furnished", listed: ago(20),
    desc: "A two-bed holiday flat with a big shared pool and a caretaker on site.",
    amen: "Swimming pool, Wi-Fi / fibre, Parking, 24h security",
  },

  // ---- Sales
  {
    id: "NRB-0201", deal: "Sale", price: 48000000, suburb: "Karen", type: "House", beds: 5, baths: 5, size: 520,
    featured: "Y", listed: ago(4),
    title: "Five-bed family house on an acre in Karen",
    desc: "Built in 2019 on a full acre of flat garden. Five en suite bedrooms, a pool, a borehole and a two-room DSQ. Title deed ready.",
    amen: "Swimming pool, Garden, DSQ, Borehole, Solar water heating, 24h security, Parking, Pet friendly",
  },
  {
    id: "NRB-0202", deal: "Sale", price: 42000000, suburb: "Runda", type: "House", beds: 4, baths: 5, size: 450,
    featured: "Y", listed: ago(9),
    desc: "A modern four-bed with a pool terrace off the living room and an upstairs family lounge. On a gated road with its own security.",
    amen: "Swimming pool, Garden, DSQ, Borehole, 24h security, CCTV, Parking",
  },
  {
    id: "NRB-0203", deal: "Sale", price: 32000000, suburb: "Lavington", type: "Townhouse", beds: 4, baths: 4, size: 300,
    listed: ago(13),
    desc: "End-of-terrace townhouse in a compound of eight, with a private garden and a study on the ground floor.",
    amen: "Garden, DSQ, Borehole, 24h security, Parking, Children's play area",
  },
  {
    id: "NRB-0204", deal: "Sale", price: 18500000, suburb: "Kileleshwa", type: "Apartment", beds: 3, baths: 3, size: 170,
    listed: ago(6),
    desc: "A three-bed on the sixth floor of a 2021 block, with a DSQ and two parking bays. Service charge is KES 15,000 a month.",
    amen: "DSQ, Lift, Swimming pool, Gym, Backup generator, Borehole, Parking",
  },
  {
    id: "NRB-0205", deal: "Sale", price: 12000000, suburb: "Westlands", type: "Apartment", beds: 2, baths: 2, size: 98,
    listed: ago(3),
    desc: "A two-bed that rents easily: the current tenant pays KES 110,000 a month and is happy to stay on.",
    amen: "Lift, Gym, Backup generator, Borehole, Parking, 24h security",
  },
  {
    id: "NRB-0206", deal: "Sale", price: 38000000, suburb: "Kitisuru", type: "House", beds: 4, baths: 4, size: 400,
    listed: ago(16),
    desc: "On a half-acre plot with valley views. The house needs some updating, and the price reflects it.",
    amen: "Garden, DSQ, Borehole, Parking, Pet friendly",
  },
  {
    id: "NRB-0207", deal: "Sale", price: 26000000, city: "Mombasa", suburb: "Nyali", type: "House", beds: 3, baths: 3, size: 260,
    listed: ago(21),
    desc: "A three-bed coastal house with a pool, ten minutes from Nyali beach. Works as a family home or a holiday let.",
    amen: "Swimming pool, Garden, DSQ, Parking, 24h security",
  },
  {
    id: "NRB-0208", deal: "Sale", price: 50000000, suburb: "Spring Valley", type: "House", beds: 5, baths: 6, size: 560,
    listed: ago(2),
    desc: "Five bedrooms, a pool and a garden designed for entertaining. Finished in 2023.",
    amen: "Swimming pool, Garden, DSQ, Borehole, Solar water heating, CCTV, 24h security, Parking",
  },
  {
    id: "NRB-0209", deal: "Sale", price: 10500000, suburb: "Ruaka", type: "Apartment", beds: 3, baths: 2, size: 125,
    listed: ago(5),
    desc: "A first home that doesn't stretch the budget: a three-bed with a borehole, a generator and a play area for children.",
    amen: "Borehole, Backup generator, Lift, Children's play area, Parking",
  },
  {
    id: "NRB-0210", deal: "Sale", status: "Under offer", price: 29500000, suburb: "Loresho", type: "Townhouse", beds: 4,
    baths: 4, size: 290, listed: ago(25),
    desc: "A four-bed townhouse backing onto the Loresho ridge. Under offer; ask about others in the same compound.",
    amen: "Garden, DSQ, Borehole, 24h security, Parking",
  },

  // ---- Recently let or sold: social proof and the "recently let" stat
  { id: "NRB-0090", deal: "Rent", status: "Let", price: 130000, suburb: "Kileleshwa", type: "Apartment", beds: 2, baths: 2, listed: ago(30), changed: ago(5) },
  { id: "NRB-0091", deal: "Rent", status: "Let", price: 150000, suburb: "Westlands", type: "Apartment", beds: 2, baths: 2, listed: ago(28), changed: ago(12) },
  { id: "NRB-0211", deal: "Sale", status: "Sold", price: 45000000, suburb: "Muthaiga", type: "House", beds: 5, baths: 5, listed: ago(60), changed: ago(8) },
  // Past the 21-day window: off the site, but still counted as recently let.
  { id: "NRB-0080", deal: "Rent", status: "Let", price: 115000, suburb: "Kilimani", type: "Apartment", beds: 2, listed: ago(70), changed: ago(40) },
  { id: "NRB-0081", deal: "Rent", status: "Let", price: 180000, suburb: "Lavington", type: "House", beds: 4, listed: ago(80), changed: ago(33) },

  // ---- Messy rows, as a phone might produce them
  // Lower-case suburb with a trailing space, "flat", "135k", blank title, day-first date, no photos.
  { id: "nrb-0130", deal: "rent", price: "KES 135k", suburb: "kilimani ", type: "flat", beds: "2", baths: 2, listed: "5/12/2026", amen: "parking; generator, wifi" },
  // Not active: must never appear.
  { id: "NRB-0131", active: "N", deal: "Rent", price: 150000, suburb: "Westlands", type: "Apartment", beds: 2, listed: ago(1), title: "Hidden draft" },
  // No ID and no usable listing type: both skipped without breaking anything.
  { id: "", deal: "Rent", price: 99000, suburb: "Westlands", type: "Apartment", listed: ago(1) },
  { id: "NRB-0132", deal: "??", price: 99000, suburb: "Westlands", type: "Apartment", listed: ago(1) },
];

export const seedRows: RawRow[] = rows.map(toRaw);

// Photos per listing, cover first. Files live in /public/seed.
const p = (...names: string[]) => names.map((n) => `/seed/${n}.jpg`);
export const seedPhotos: Record<string, string[]> = {
  "NRB-0101": p("int-21", "ext-06", "int-22", "int-30", "int-28"),
  "NRB-0102": p("ext-14", "int-25", "int-33", "int-30", "int-35"),
  "NRB-0103": p("ext-16", "int-39", "int-37", "int-28"),
  "NRB-0104": p("int-24", "ext-08", "int-36", "int-27"),
  "NRB-0105": p("int-23", "ext-07", "int-31"),
  "NRB-0106": p("ext-20", "int-38", "int-33"),
  "NRB-0107": p("int-26", "int-32", "ext-08"),
  "NRB-0108": p("ext-13", "int-29", "int-39"),
  "NRB-0109": p("int-27", "int-36"),
  "NRB-0110": p("int-29", "ext-15", "int-25", "int-28", "int-35"),
  "NRB-0111": p("ext-17", "int-34", "int-38"),
  "NRB-0120": p("int-36", "int-24", "int-27"),
  "NRB-0121": p("int-31", "int-21", "int-28"),
  "NRB-0122": p("ext-19", "int-38", "int-25"),
  "NRB-0123": p("ext-11", "int-23"),
  "NRB-0201": p("ext-01", "int-33", "int-29", "int-28", "int-39"),
  "NRB-0202": p("ext-02", "int-37", "int-30"),
  "NRB-0203": p("ext-04", "int-38", "int-34"),
  "NRB-0204": p("ext-12", "int-25", "int-30"),
  "NRB-0205": p("ext-08", "int-24", "int-22"),
  "NRB-0206": p("ext-03", "int-39", "int-26"),
  "NRB-0207": p("ext-19", "int-31"),
  "NRB-0208": p("ext-11", "int-33", "int-37", "int-29"),
  "NRB-0209": p("ext-15", "int-32", "int-35"),
  "NRB-0210": p("ext-17", "int-34"),
  "NRB-0090": p("int-22"),
  "NRB-0091": p("int-35"),
  "NRB-0211": p("ext-05"),
};
