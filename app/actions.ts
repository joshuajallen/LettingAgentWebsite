"use server";
// Every form on the site posts here. Validated on the server (the browser's checks are a courtesy),
// spam-checked, then handed to the Apps Script in his Sheet, which adds the row and emails him.
import { headers } from "next/headers";

export type EnquiryState = { ok: boolean; message: string; errors?: Record<string, string>; values?: Record<string, string> } | null;

type Kind = "property" | "general" | "let" | "sell";

// Which fields each form may send, with a length cap. Anything else is ignored.
const FIELDS: Record<Kind, Record<string, number>> = {
  property: { propertyId: 20, message: 2000 },
  general: { looking: 10, budget: 60, areas: 200, beds: 10, moveIn: 20, message: 2000 },
  let: { propertyType: 40, location: 120, beds: 10, expectedPrice: 60, availableFrom: 20, photosLink: 500, message: 2000 },
  sell: { propertyType: 40, location: 120, beds: 10, expectedPrice: 60, photosLink: 500, message: 2000 },
};
const LABELS: Record<string, string> = {
  looking: "Looking to", budget: "Budget", areas: "Areas", beds: "Bedrooms", moveIn: "Move-in date",
  propertyType: "Property type", location: "Location", expectedPrice: "Expected price or rent",
  availableFrom: "Available from", photosLink: "Photos link",
};

const clean = (v: FormDataEntryValue | null, max: number) =>
  typeof v === "string" ? v.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "").trim().slice(0, max) : "";

async function turnstileOk(token: string) {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) return true; // not configured (local development)
  if (!token) return false;
  const ip = (await headers()).get("cf-connecting-ip") ?? (await headers()).get("x-forwarded-for")?.split(",")[0] ?? "";
  const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
    method: "POST",
    body: new URLSearchParams({ secret, response: token, remoteip: ip }),
  }).catch(() => null);
  const json = (await res?.json().catch(() => null)) as { success?: boolean } | null;
  return Boolean(json?.success);
}

export async function sendEnquiry(_prev: EnquiryState, form: FormData): Promise<EnquiryState> {
  const kind = clean(form.get("kind"), 10) as Kind;
  if (!(kind in FIELDS)) return { ok: false, message: "Something went wrong with this form. Please WhatsApp me instead." };

  // Bots fill every field; people never see this one.
  if (clean(form.get("website"), 200)) return { ok: true, message: "Thanks, I’ve got your message." };

  const name = clean(form.get("name"), 100);
  const phone = clean(form.get("phone"), 30);
  const email = clean(form.get("email"), 200);
  const contactBy = clean(form.get("contactBy"), 10);

  const errors: Record<string, string> = {};
  if (!name) errors.name = "Add your name so I know who I’m replying to.";
  if (!phone && !email) errors.phone = "Add a phone number or an email address.";
  if (phone && !/^\+?[\d\s()-]{7,20}$/.test(phone)) errors.phone = "That number doesn’t look right. Try the format 0712 345 678.";
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) errors.email = "That email doesn’t look complete. Write it as name@example.com.";
  if (contactBy === "email" && !email) errors.email = "Add an email address, or pick call or WhatsApp.";

  const details: Record<string, string> = {};
  for (const [field, max] of Object.entries(FIELDS[kind])) details[field] = clean(form.get(field), max);
  if (details.photosLink && !/^https?:\/\/\S+$/i.test(details.photosLink)) errors.photosLink = "Paste the full link, starting with https://";
  if ((kind === "let" || kind === "sell") && !details.location) errors.location = "Tell me roughly where the property is.";

  // Sent back so the form can refill itself: React resets a form after its action runs.
  const values = { ...details, name, phone, email, contactBy };
  if (Object.keys(errors).length) return { ok: false, message: "A couple of things need fixing before this can go.", errors, values };

  if (!(await turnstileOk(clean(form.get("cf-turnstile-response"), 4000)))) {
    return { ok: false, message: "The spam check didn’t go through. Refresh the page and try again, or WhatsApp me.", values };
  }

  const row = {
    type: { property: "Property enquiry", general: "Looking for a home", let: "Landlord: let my property", sell: "Seller: sell my property" }[kind],
    sourcePage: clean(form.get("sourcePage"), 300),
    propertyId: details.propertyId ?? "",
    name,
    phone,
    email,
    contactBy,
    details: Object.entries(details)
      .filter(([k, v]) => v && k !== "message" && k !== "propertyId")
      .map(([k, v]) => `${LABELS[k] ?? k}: ${v}`)
      .join("\n"),
    message: details.message ?? "",
  };

  const url = process.env.ENQUIRY_WEBHOOK_URL;
  if (!url) {
    if (process.env.NODE_ENV === "production") {
      console.error("[enquiry] ENQUIRY_WEBHOOK_URL is not set; enquiry not saved", { type: row.type });
      return { ok: false, message: "The form isn’t connected yet. Please WhatsApp or call me instead.", values };
    }
    console.info("[enquiry] (development, not sent)", row);
    return { ok: true, message: `Thanks, ${name.split(" ")[0]}. In development, so nothing was sent: the row is in the server log.` };
  }

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ secret: process.env.ENQUIRY_WEBHOOK_SECRET, ...row }),
      redirect: "follow",
    });
    const json = (await res.json().catch(() => null)) as { ok?: boolean } | null;
    if (!res.ok || !json?.ok) throw new Error(`webhook ${res.status}`);
  } catch (err) {
    console.error("[enquiry] webhook failed", err);
    return { ok: false, message: "That didn’t go through on my side. Please try again in a minute, or WhatsApp me.", values };
  }

  const how = contactBy === "email" ? "by email" : contactBy === "call" ? "with a call" : contactBy === "whatsapp" ? "on WhatsApp" : "";
  return { ok: true, message: `Thanks, ${name.split(" ")[0]}. I’ve got it and I’ll come back to you ${how || "soon"}.`.replace("  ", " ") };
}
