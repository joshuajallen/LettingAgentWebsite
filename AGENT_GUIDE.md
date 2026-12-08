# Running your website from your phone

Your website reads one Google Sheet. Change the Sheet and the website changes, usually within a minute and always within 10. You never touch the website itself.

You have three things in your Google Drive folder:

- **Add a property**: a Form. Use it for every new listing.
- **Listings (website)**: the Sheet. One row per property. Use it to change or remove a listing.
- **Photos**: a folder with one folder inside per property, named by its reference (e.g. NRB-0012).

Put the Form link and the Sheet on your home screen: open each in Chrome, tap ⋮, then **Add to home screen**. Install the **Google Sheets** and **Google Drive** apps too.

## Add a property

1. Open **Add a property**.
2. Fill it in. Only the starred questions are required. Leave the title blank and the site writes one, like "3-bed apartment in Kilimani".
3. Add the photos in the **Photos** question. The first one you pick is the cover.
4. Send it.

It gets the next reference (NRB-0013, NRB-0014…) and goes live within a few minutes. Visitors quote that reference on WhatsApp, so you'll always know which home they mean.

**Prices:** numbers only. 150000, not "KES 150k".

## Photos

- Up to 10, landscape, in daylight, lights on. Start with the best room.
- **Change the cover:** in Drive, open Photos, then the property's folder. Rename the photo you want to `cover`.
- **Add more later:** upload them into the same folder. They show on the next refresh.
- **Remove one:** delete it from the folder.
- No photos yet? The listing still shows, with "Photos coming soon".

## Change a listing

Open the Sheet, find the row, and edit the cell. Tap a cell with a dropdown to pick from the list. Don't type over it.

Don't rename, move or delete the columns. Don't change a reference once a listing is live; old links and WhatsApp messages use it.

## When it's let or sold

Change **Status** to **Let** or **Sold**.

It stays on the site for 3 weeks marked "Let" or "Sold", which shows you're getting results, and then drops off by itself. Its page then tells visitors it's gone and shows similar homes.

**Status changed** should fill in with today's date by itself; that's what starts the 3 weeks. If it stays blank, type today's date in it. Otherwise the home may drop off straight away instead of showing as "Let" for 3 weeks.

**Under offer** keeps it listed, with an "Under offer" tag.

## Take it down

Change **Active** to **N**. It disappears from the site at the next refresh. Change it back to **Y** to bring it back. Nothing is deleted, so you can do this for a landlord who's taking a break.

## Put it on the home page

Set **Featured** to **Y**. The home page shows 6 homes: featured ones first, newest first, then your newest other listings to fill the gaps. Pick your best few, not all of them.

## Put it on the map

Optional, but it helps. In Google Maps, press and hold the spot until a pin drops, then copy the numbers at the top (like `-1.2921, 36.7820`) into **Map pin**. The site never shows the exact spot: it moves the pin a few hundred metres and draws a circle around the area. Without a pin, it uses the middle of the suburb.

## Enquiries

Every enquiry from the website:

- lands in the **Enquiries** tab of the Sheet, newest at the bottom, with the property reference if there is one;
- emails you, with a WhatsApp link to the person if they gave a Kenyan mobile number.

Use the **Status** column (New, Contacted, Viewing booked, Closed) and the **Notes** column to keep track. The website never shows this tab.

## Make it show now

Changes appear within 10 minutes on their own, and usually within a minute. To force it, open your refresh link (it looks like `https://<your site>/api/refresh?key=…`). Bookmark it. Don't share it.

## Private notes

Write anything you don't want visitors to see in **Internal notes**: the landlord's number, the key holder, your commission. The website never reads that column.

## Adding a new suburb

Open the **Lists** tab and add the suburb at the bottom of the Suburbs column. It then appears in the Sheet's dropdown. For it to appear in the Form too, ask whoever set the site up.

## Something looks wrong

- **A listing isn't showing.** Check that Active is Y, Status isn't Let or Sold from more than 3 weeks ago, and the row has a reference and a listing type (Rent or Sale). Then open your refresh link.
- **A price looks odd.** Make sure it's a number only, and that Price period is right (Per month, Per night, or Total for a sale).
- **Photos aren't showing.** Check the folder's name matches the reference exactly, e.g. NRB-0012.
- **The website shows old details.** Open your refresh link, wait a minute, and reload.
