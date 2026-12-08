// Everything about the agent lives here. Replace every [bracketed] value before launch.
// Nothing else in the codebase should hardcode a name, number or address.

export const site = {
  businessName: "Shaneels Lettings",
  agentName: "[Agent name]",
  // Path to a logo in /public, e.g. "/logo.svg". Leave null to show the business name as text.
  logo: null as string | null,

  phone: "+254 712 372 286", // shown on the site and used for tel: links
  whatsapp: "254712372286", // international format, digits only, no + or spaces
  email: "hello@example.com",
  officeArea: "Nairobi, Kenya", // no street address needed

  // Leave a value empty to hide that icon.
  socials: {
    instagram: "",
    facebook: "",
    tiktok: "",
    linkedin: "",
    x: "",
  },

  serviceAreas: [
    "Kilimani",
    "Kileleshwa",
    "Lavington",
    "Westlands",
    "Riverside",
    "Parklands",
    "Spring Valley",
    "Runda",
    "Gigiri",
    "Karen",
    "Nyali",
  ],

  currency: "KES",
  // Estate Agents Registration Board number. Leave empty to hide.
  earbNumber: "",
  // One or two plain sentences, shown on the home and services pages.
  fees: "[Your fee in plain words, e.g. who pays it, how much, and when. Viewing is always free.]",

  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",

  listings: {
    idPrefix: "NRB", // the Google Form script numbers new listings NRB-0001, NRB-0002…
    letVisibleDays: 21, // a let/sold property stays on the site this long, then drops off
    recentlyLetDays: 90, // window for the "recently let" stat
    statsMinimum: 5, // a stat below this number is hidden rather than shown
  },

  // Privacy-friendly analytics. Set a domain to switch Plausible on.
  analytics: {
    plausibleDomain: process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN ?? "",
  },
};

export type SiteConfig = typeof site;
