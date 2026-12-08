# Assumptions and placeholders

Everything here needs a yes, a no or a real value before the site goes live.

## Placeholders to fill in

All in [site.config.ts](site.config.ts) unless noted. Every one shows on the site as written, so they're easy to spot.

| What | Now | Where it shows |
|---|---|---|
| Business name | `[Agency name]` | Header, footer, titles, social previews, schema.org |
| Agent's name | `[Agent name]` | Footer, About |
| Logo | none (the name is set as a wordmark) | Header |
| Phone | `+254 700 000 000` | Footer, Contact, call links |
| WhatsApp number | `254700000000` | Every WhatsApp button |
| Email | `hello@example.com` | Footer, Contact |
| Office area | `Nairobi, Kenya` | Footer, Contact, schema.org |
| Social links | none | Footer (hidden while empty) |
| EARB registration number | blank | Home page trust section (hidden while blank) |
| Fees | `[Your fee in plain words…]` | Home, /let, /sell |
| About page | two bracketed paragraphs | [app/about/page.tsx](app/about/page.tsx) |
| Areas covered | 11 suburbs I picked | Footer |
| Favicon | the Next.js default | Browser tab |
| Terms and Privacy | drafts, marked as needing review | /terms, /privacy |

## Copy that makes promises

I wrote these from what an independent agent typically does. Each is a promise to the public, so he should confirm it or change it:

- Home: "The person on WhatsApp is the person at the viewing. No call centre and no hand-offs."
- /let steps: he takes the photos himself, checks ID and employment, and handles the lease signing and key handover.
- /sell steps: an asking price based on recent sales, and seeing the sale through to transfer.
- /services: tenant checks, short lets by the night or the week, and "I'll send you what fits as it comes in".
- /enquire: "I read every one of these myself."
- Home closer and the empty search state: "New homes come in most weeks."
- /sell: an asking price "not a number picked to win the listing".
- Enquiry forms: "I use your details only to reply to this message." The privacy notice must agree with this.

## Legal

- /terms and /privacy are placeholders. They mention Kenya's Data Protection Act 2019, the ODPC, and the fact that enquiries are stored in Google (outside Kenya). A lawyer should review both. He may need to register with the ODPC as a data controller.

## Choices I made

- **Short-let prices** in the sample data are KES 9,500–18,000 a night. You gave ranges for long lets (100k–200k a month) and sales (10M–50M), not short lets.
- **Short lets** live under /rent with a Long let / Short let / Both switch. They don't get their own section.
- **Currency** is KES everywhere. The Sheet allows USD, and a USD listing would show in USD, but the price filters assume KES.
- **Let/sold listings** stay visible for 21 days, and "recently let" in the home stats counts the last 90 days. Both are in `site.listings`.
- **The live stats** on the home page hide until there are at least 5 listings, so a quiet week doesn't look empty.
- **Map pins** are moved 150–400 m, and the property map shows a 500 m circle. Suburb centres in [lib/vocab.ts](lib/vocab.ts) are approximate.
- **Reference format** is NRB-0001. Change `ID_PREFIX` in setup.gs and `idPrefix` in site.config.ts together.
- **Enquiries** go to the Sheet plus an email. There's no SMS and no auto-reply to the person enquiring.
- **Analytics** is Plausible, and is off unless `NEXT_PUBLIC_PLAUSIBLE_DOMAIN` is set.
- **Spam check** is a honeypot field, plus Cloudflare Turnstile only if its keys are set.

## Sample data

- 28 sample listings in [data/seed.ts](data/seed.ts). They include deliberately messy rows (a price typed "KES 135k", a lower-case suburb, "flat" for apartment, no photos, an inactive row, a blank ID and an unknown type) to show the site copes.
- Sample photos are from Unsplash, credited in the footer while sample data is showing. They are not his properties and some don't match their listing (a house exterior on an apartment, for example). They disappear once the Sheet is connected.

## Not verified yet

- **Never run against real Google.** The Sheets and Drive code is written to the documented APIs and handles errors, but it has only ever run on sample data. setup.gs hasn't been run either.
- **The Form's Photos question** has to be added by hand (Apps Script can't create file-upload questions). Moving uploaded photos into the listing's folder is untested.
- **Editing from the Sheets phone app**: whether the edit trigger fires there (stamping "Status changed") is unconfirmed. The agent guide tells him to type the date if it stays blank.
- **A listing that's gone** shows the friendly "no longer on the market" page with HTTP status 200, not 404, because the page streams. Search engines may keep it indexed a little longer.
- **Not deployed.** Run locally only, as agreed.
