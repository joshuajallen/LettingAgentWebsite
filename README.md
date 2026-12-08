# Listings website

The website for an independent letting and sales agent in Nairobi. He manages listings from his phone in Google Sheets, a Google Form and a Drive folder. The site reads them server-side and refreshes on its own.

- Next.js 16 (App Router, Cache Components), React 19, plain CSS. No Tailwind, no UI kit.
- Listings come from a Google Sheet, read with a service account. No Google key ever reaches the browser.
- Photos come from Drive, proxied and resized through `/api/img/[id]` and `next/image`.
- Enquiries go to an Apps Script web app, which writes them to an Enquiries tab and emails him.

The agent's own guide is [AGENT_GUIDE.md](AGENT_GUIDE.md). What's still a placeholder or a guess is in [ASSUMPTIONS.md](ASSUMPTIONS.md).

## Run it locally

```bash
npm install
npm run dev          # http://localhost:3000, sample listings, no setup needed
npm test             # parser, filters and visibility rules (Node's test runner)
npm run build && npm start   # production build, the way it will run live
```

With no `.env.local`, the site uses the 28 sample listings in [data/seed.ts](data/seed.ts) and the photos in `public/seed/`. The footer then says "Showing sample listings". Enquiry forms log to the terminal and report success, in dev only.

## Where things are

| Path | What it does |
|---|---|
| [site.config.ts](site.config.ts) | Business name, phone, WhatsApp, email, areas, fees text, listing rules. **Every placeholder is here.** |
| [lib/listings.ts](lib/listings.ts) | `getCatalogue()`: reads the Sheet (or seed), parses, applies visibility, attaches photos, caches |
| [lib/parse.ts](lib/parse.ts) | Turns one messy Sheet row into a `Listing`, or a reason to skip it |
| [lib/google.ts](lib/google.ts) | Service-account auth, Sheets read, Drive photo listing and download |
| [lib/filters.ts](lib/filters.ts) | Search filters, their URL form, and sorting |
| [app/actions.ts](app/actions.ts) | The enquiry Server Action: validation, honeypot, Turnstile, forward to Apps Script |
| [app/api/img/[id]/route.ts](app/api/img/[id]/route.ts) | Drive photo proxy. Only serves file IDs that belong to a live listing |
| [app/api/refresh/route.ts](app/api/refresh/route.ts) | "Refresh now": drops the listings cache. Needs `?key=REFRESH_SECRET` |
| [google/setup.gs](google/setup.gs) | Apps Script that creates the Sheet, Form and Photos folder, and receives enquiries |
| [app/globals.css](app/globals.css), [app/tokens.css](app/tokens.css) | All styling. Colours and type only through the tokens |

## Connect it to Google

Takes about 20 minutes, once. You need a Google account that can edit the agent's Drive folder.

### 1. Create the Sheet, Form and Photos folder

1. Go to [script.google.com](https://script.google.com) > **New project**. Paste in [google/setup.gs](google/setup.gs). `ROOT_FOLDER_ID` at the top is already set to his shared folder.
2. Pick `setup` in the function menu and press **Run**. Approve the permissions.
3. Open **Executions** (or the log). It prints the Sheet link, the Form link, the Form editor link, `GOOGLE_SHEET_ID` and `GOOGLE_PHOTOS_FOLDER_ID`. Keep them.
4. Open the Form editor link and add one question by hand: **File upload**, titled exactly `Photos`, allowing images, up to 10 files. Apps Script can't create file-upload questions. Anyone filling the Form must be signed in to Google for uploads to work, and he will be.

`setup()` creates:

- a **Listings** tab with dropdowns, number and date checks, and notes on the tricky columns;
- an **Enquiries** tab with a Status dropdown (New, Contacted, Viewing booked, Closed);
- a **Lists** tab holding the dropdown options (add a suburb there and it shows in the dropdown);
- a **Photos** folder;
- the **Add a property** Form;
- two triggers: a new Form answer becomes a Listings row with the next ID (NRB-0001…) and its own photo folder, and any edit stamps "Last updated" (and "Status changed" when Status changes).

The Form also fills a "Form Responses 1" tab. That's Google's own copy; the site ignores it.

### 2. Let the website read it

1. In [Google Cloud console](https://console.cloud.google.com), create a project (or reuse one). Enable the **Google Sheets API** and the **Google Drive API**.
2. **IAM & Admin > Service accounts > Create**. No roles needed. Open it, go to **Keys > Add key > JSON**, and download the file.
3. In Drive, share the agent's root folder with the service account's email as **Viewer**. That covers the Sheet and every photo inside it.
4. Put `client_email` and `private_key` from the JSON into `GOOGLE_SERVICE_ACCOUNT_EMAIL` and `GOOGLE_PRIVATE_KEY`. The scopes are read-only (`spreadsheets.readonly`, `drive.readonly`).

### 3. Receive enquiries

1. In the Apps Script project: **Deploy > New deployment > Web app**. Execute as **Me**, access **Anyone**. Copy the URL into `ENQUIRY_WEBHOOK_URL`.
2. **Project Settings > Script properties**, add:
   - `ENQUIRY_SECRET`: a long random string, also set as the site's `ENQUIRY_WEBHOOK_SECRET`.
   - `NOTIFY_EMAIL`: where enquiry emails go. Defaults to the script owner.
   - `REFRESH_URL`: `https://<site>/api/refresh?key=<REFRESH_SECRET>`. Lets edits show within a minute instead of ten.
3. After any change to `setup.gs`, use **Deploy > Manage deployments > Edit > New version**, or the web app keeps running the old code.

"Anyone" is needed because the website posts to it without a Google login. The shared secret is what stops other people writing to his Sheet.

### 4. Environment

Copy [.env.example](.env.example) to `.env.local` (locally) or into the host's environment settings. All four `GOOGLE_*` values must be set before the site switches from sample data to the Sheet.

## How listings get from the Sheet to the page

- `getCatalogue()` is a `'use cache'` function tagged `listings`, with the `listings` cache profile in [next.config.ts](next.config.ts). Pages are served from cache, and the Sheet is read again when the cache is more than 10 minutes old. Visitors never wait on Google.
- `/api/refresh?key=…` calls `revalidateTag('listings', { expire: 0 })`, so the next visit gets fresh data. Apps Script calls it after edits, at most once a minute. He can also bookmark it.
- If the Google read throws, the last good copy is kept (in memory, per server instance), and Next keeps serving the pages it already has. On a cold start with Google down, a page that isn't cached yet errors rather than showing an empty site. An emptied Sheet is not an error: the site would show no homes.
- Every row goes through `parseRow()`. Only a missing ID or listing type drops a row, and a skipped row logs its reason. Everything else falls back: "KES 135k" becomes 135000, "kilimani " becomes Kilimani, "flat" becomes Apartment, a missing title becomes "2-bed apartment in Kilimani", and a missing pin uses the suburb's centre. **Internal notes** is never read.
- Visible means `Active = Y`, and Status is Available or Under offer, or Let/Sold changed within the last 21 days (`site.listings.letVisibleDays`). Let and sold homes sort last. After 21 days their URL shows "no longer on the market" with similar homes.
- Map pins are moved 150–400 m from the true spot, the same way every time for a given ID, and the property page draws a 500 m circle. The exact address never ships.
- Photos: one Drive subfolder per property ID inside Photos. A file named `cover…` comes first, then by number in the name, then by name. They're served through `/api/img/<fileId>`, which only answers for IDs in the live catalogue, rejects SVG, and caches for a day in the browser and a week at the CDN.

## Deploying

Not deployed yet; it has only been run locally. Any Node host that runs Next.js 16 works. Vercel needs no config. Netlify needs its current Next.js runtime.

1. Set the environment variables, including `NEXT_PUBLIC_SITE_URL` (share links, sitemap and social previews use it).
2. Update `REFRESH_URL` in the Apps Script properties to the live address.
3. Optional: [Cloudflare Turnstile](https://dash.cloudflare.com/?to=/:account/turnstile) keys turn on the spam check. Without them, the honeypot field still catches simple bots.
4. Optional: set `NEXT_PUBLIC_PLAUSIBLE_DOMAIN` to load Plausible. Nothing loads otherwise.

## Checks

- `npm test`: 13 tests covering prices, dates, pins, messy rows, skipped rows, internal notes never leaking, pin fuzzing, URL filters and sorting.
- `npm run build` must pass with no prerender errors. Anything time-based (like "Available now") reads `today` from the cached catalogue, never `new Date()` in a page.
- The design rules are in the comment block at the top of `app/globals.css`.
