/**
 * Listings CMS for the website: one Google Sheet, one Google Form, one Photos folder.
 *
 * Install (once, about 10 minutes, steps in README.md):
 *   1. script.google.com > New project > paste this file > set ROOT_FOLDER_ID below.
 *   2. Run setup() and approve the permissions. It creates the Sheet, the Form, the Photos folder
 *      and the triggers, and logs their links.
 *   3. Deploy > New deployment > Web app (Execute as: Me, Who has access: Anyone). Copy the URL
 *      into the website's ENQUIRY_WEBHOOK_URL.
 *   4. Project Settings > Script properties: set ENQUIRY_SECRET (same value as the site's
 *      ENQUIRY_WEBHOOK_SECRET), NOTIFY_EMAIL, and REFRESH_URL (https://<site>/api/refresh?key=<REFRESH_SECRET>).
 *
 * What runs after that, with no one touching it:
 *   onFormSubmit  a new listing from the Form gets the next ID, a photo folder named after it, and a row.
 *   onSheetEdit   edits stamp "Last updated"; a Status change stamps "Status changed"; the site is told to refresh.
 *   doPost        website enquiries become rows in the Enquiries tab and an email to him.
 */

const ROOT_FOLDER_ID = "1pDbtTjSAo3rDGvU10YGtm47xKzXqlgfY"; // the shared Drive folder
const ID_PREFIX = "NRB";

const HEADERS = [
  "Property ID", "Active", "Status", "Listing type", "Term", "Title", "Description", "Price", "Currency",
  "Price period", "Service charge", "Deposit", "City", "Suburb", "Map pin", "Property type", "Beds", "Baths",
  "Size (sqm)", "Furnished", "Amenities", "Available from", "Featured", "Date listed", "Last updated",
  "Status changed", "Internal notes",
];
const ENQUIRY_HEADERS = ["Timestamp", "Type", "Source page", "Property ID", "Name", "Phone", "Email", "Contact by", "Details", "Message", "Status", "Notes"];

const LISTS = {
  Cities: ["Nairobi", "Mombasa"],
  Suburbs: ["Gigiri", "Hurlingham", "Karen", "Kileleshwa", "Kilimani", "Kitisuru", "Langata", "Lavington", "Loresho", "Muthaiga",
    "Nyali", "Parklands", "Riverside", "Ruaka", "Runda", "Shanzu", "Spring Valley", "Upper Hill", "Westlands"],
  "Property types": ["Apartment", "House", "Townhouse", "Maisonette", "Studio", "Bedsitter", "Commercial", "Land"],
  Amenities: ["Parking", "Backup generator", "Borehole", "Lift", "Swimming pool", "Gym", "24h security", "CCTV", "DSQ", "Balcony",
    "Garden", "Pet friendly", "Wi-Fi / fibre", "Solar water heating", "Children's play area"],
};
const CHOICES = {
  Active: ["Y", "N"],
  Status: ["Available", "Under offer", "Let", "Sold"],
  "Listing type": ["Rent", "Sale"],
  Term: ["Long", "Short", "Both"],
  Currency: ["KES", "USD"],
  "Price period": ["Per month", "Per night", "Total"],
  Furnished: ["Furnished", "Semi-furnished", "Unfurnished"],
  Featured: ["Y", "N"],
};

// ---------------------------------------------------------------- setup (run once)

function setup() {
  const root = DriveApp.getFolderById(ROOT_FOLDER_ID);
  const ss = SpreadsheetApp.create("Listings (website)");
  DriveApp.getFileById(ss.getId()).moveTo(root);
  const photos = root.createFolder("Photos");

  // Lists tab: the source for every dropdown. Add a suburb here and it appears in the dropdown.
  const lists = ss.getSheets()[0].setName("Lists");
  Object.keys(LISTS).forEach((name, col) => {
    lists.getRange(1, col + 1).setValue(name).setFontWeight("bold");
    lists.getRange(2, col + 1, LISTS[name].length, 1).setValues(LISTS[name].map((v) => [v]));
  });

  // Listings tab
  const sh = ss.insertSheet("Listings", 0);
  sh.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]).setFontWeight("bold").setBackground("#f3f1f6");
  sh.setFrozenRows(1);
  sh.setFrozenColumns(1);
  const col = (h) => HEADERS.indexOf(h) + 1;
  const body = (h) => sh.getRange(2, col(h), 999, 1);
  const pick = (values) => SpreadsheetApp.newDataValidation().requireValueInList(values, true).setAllowInvalid(false).build();
  const fromList = (name) => {
    const c = Object.keys(LISTS).indexOf(name) + 1;
    return SpreadsheetApp.newDataValidation().requireValueInRange(lists.getRange(2, c, 200, 1), true).setAllowInvalid(false).build();
  };
  const number = SpreadsheetApp.newDataValidation().requireNumberGreaterThanOrEqualTo(0).setAllowInvalid(false)
    .setHelpText("A number only, e.g. 150000. No commas or KES.").build();
  const date = SpreadsheetApp.newDataValidation().requireDate().setAllowInvalid(false).setHelpText("Pick a date.").build();

  Object.keys(CHOICES).forEach((h) => body(h).setDataValidation(pick(CHOICES[h])));
  body("City").setDataValidation(fromList("Cities"));
  body("Suburb").setDataValidation(fromList("Suburbs"));
  body("Property type").setDataValidation(fromList("Property types"));
  ["Price", "Service charge", "Beds", "Baths", "Size (sqm)"].forEach((h) => body(h).setDataValidation(number));
  ["Available from", "Date listed", "Last updated", "Status changed"].forEach((h) => body(h).setDataValidation(date).setNumberFormat("d mmm yyyy"));
  sh.getRange(1, col("Amenities")).setNote("Comma-separated, e.g. Parking, Borehole, DSQ. Names from the Lists tab.");
  sh.getRange(1, col("Map pin")).setNote("Optional. In Google Maps, press and hold the spot, then copy the numbers, e.g. -1.2921, 36.7820. The site moves it a few hundred metres so the exact address never shows.");
  sh.getRange(1, col("Internal notes")).setNote("Never shown on the website.");
  sh.getRange(1, col("Property ID")).setNote("Filled in automatically by the Form. If you add a row by hand, use the next number, e.g. NRB-0043.");
  sh.setColumnWidth(col("Description"), 320);

  // Enquiries tab: his lightweight CRM
  const enq = ss.insertSheet("Enquiries", 1);
  enq.getRange(1, 1, 1, ENQUIRY_HEADERS.length).setValues([ENQUIRY_HEADERS]).setFontWeight("bold").setBackground("#f3f1f6");
  enq.setFrozenRows(1);
  enq.getRange(2, ENQUIRY_HEADERS.indexOf("Status") + 1, 999, 1)
    .setDataValidation(pick(["New", "Contacted", "Viewing booked", "Closed"]));
  enq.getRange(2, 1, 999, 1).setNumberFormat("d mmm yyyy, h:mm");

  // The Form: what he fills in on his phone to add a property
  const form = FormApp.create("Add a property");
  DriveApp.getFileById(form.getId()).moveTo(root);
  form.setDescription("Fill this in on your phone. The listing goes live on the website within a few minutes.")
    .setCollectEmail(false).setConfirmationMessage("Got it. It'll be on the website in a few minutes.");
  form.addMultipleChoiceItem().setTitle("Listing type").setChoiceValues(CHOICES["Listing type"]).setRequired(true);
  form.addListItem().setTitle("Suburb").setChoiceValues(LISTS.Suburbs).setRequired(true);
  form.addListItem().setTitle("City").setChoiceValues(LISTS.Cities).setRequired(true);
  form.addListItem().setTitle("Property type").setChoiceValues(LISTS["Property types"]).setRequired(true);
  const whole = FormApp.createTextValidation().requireNumberGreaterThanOrEqualTo(0).setHelpText("A number, e.g. 3").build();
  form.addTextItem().setTitle("Beds").setValidation(whole);
  form.addTextItem().setTitle("Baths").setValidation(whole);
  form.addTextItem().setTitle("Price").setHelpText("Numbers only, e.g. 150000").setValidation(whole).setRequired(true);
  form.addMultipleChoiceItem().setTitle("Price period").setChoiceValues(CHOICES["Price period"]).setRequired(true);
  form.addMultipleChoiceItem().setTitle("Term").setHelpText("Rentals only").setChoiceValues(CHOICES.Term);
  form.addMultipleChoiceItem().setTitle("Furnished").setChoiceValues(CHOICES.Furnished);
  form.addCheckboxItem().setTitle("Amenities").setChoiceValues(LISTS.Amenities);
  form.addTextItem().setTitle("Service charge").setHelpText("A month, numbers only").setValidation(whole);
  form.addTextItem().setTitle("Deposit").setHelpText("e.g. 2 months");
  form.addTextItem().setTitle("Size (sqm)").setValidation(whole);
  form.addDateItem().setTitle("Available from").setHelpText("Leave blank if it's available now");
  form.addTextItem().setTitle("Title").setHelpText("Optional. Leave blank and the site writes one, e.g. '3-bed apartment in Kilimani'");
  form.addParagraphTextItem().setTitle("Description").setHelpText("Two or three sentences: what's special about it");
  form.addTextItem().setTitle("Map pin").setHelpText("Optional. In Google Maps, press and hold the spot and copy the numbers");
  form.addMultipleChoiceItem().setTitle("Featured").setHelpText("Show it on the home page?").setChoiceValues(["Y", "N"]);
  form.addParagraphTextItem().setTitle("Internal notes").setHelpText("Never shown on the website");
  form.setDestination(FormApp.DestinationType.SPREADSHEET, ss.getId());

  // Triggers
  ScriptApp.getProjectTriggers().forEach((t) => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger("onFormSubmitListing").forSpreadsheet(ss).onFormSubmit().create();
  ScriptApp.newTrigger("onSheetEdit").forSpreadsheet(ss).onEdit().create();

  const props = PropertiesService.getScriptProperties();
  props.setProperties({ SHEET_ID: ss.getId(), PHOTOS_FOLDER_ID: photos.getId(), FORM_ID: form.getId() });

  Logger.log("Sheet:  " + ss.getUrl());
  Logger.log("Form (send this link to his phone): " + form.getPublishedUrl());
  Logger.log("Form editor (add the Photos question here): " + form.getEditUrl());
  Logger.log("GOOGLE_SHEET_ID=" + ss.getId());
  Logger.log("GOOGLE_PHOTOS_FOLDER_ID=" + photos.getId());
  Logger.log("Next: add a 'Photos' file-upload question to the Form (Apps Script can't create that type), then deploy the web app.");
}

// ---------------------------------------------------------------- new listing from the Form

function onFormSubmitListing(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    const props = PropertiesService.getScriptProperties();
    const ss = SpreadsheetApp.openById(props.getProperty("SHEET_ID"));
    const sh = ss.getSheetByName("Listings");
    const answers = e.namedValues || {};
    const get = (k) => (answers[k] && answers[k][0] ? String(answers[k][0]).trim() : "");

    const id = nextId(sh);
    const folder = DriveApp.getFolderById(props.getProperty("PHOTOS_FOLDER_ID")).createFolder(id);

    // Uploaded photos arrive as Drive links in the Form's own folder: move them into the listing's folder.
    const photoLinks = (answers.Photos || []).join(",").split(",").map((s) => s.trim()).filter(Boolean);
    photoLinks.forEach((link, i) => {
      const fileId = (link.match(/[-\w]{25,}/) || [])[0];
      if (!fileId) return;
      try {
        const f = DriveApp.getFileById(fileId);
        f.moveTo(folder);
        if (i === 0) f.setName("cover " + f.getName());
      } catch (err) {
        console.warn("Couldn't move photo " + link + ": " + err);
      }
    });

    const now = new Date();
    const row = HEADERS.map((h) => {
      switch (h) {
        case "Property ID": return id;
        case "Active": return "Y";
        case "Status": return "Available";
        case "Currency": return "KES";
        case "Date listed":
        case "Last updated": return now;
        case "Featured": return get("Featured") || "N";
        case "Available from": return get("Available from") ? new Date(get("Available from")) : "";
        case "Status changed": return "";
        default: return safe(get(h));
      }
    });
    sh.appendRow(row);
    pingSite();
  } finally {
    lock.releaseLock();
  }
}

function nextId(sh) {
  const ids = sh.getRange(2, 1, Math.max(1, sh.getLastRow() - 1), 1).getValues().flat();
  const max = ids.reduce((m, v) => {
    const n = parseInt(String(v).replace(/\D/g, ""), 10);
    return isNaN(n) ? m : Math.max(m, n);
  }, 0);
  return ID_PREFIX + "-" + String(max + 1).padStart(4, "0");
}

// ---------------------------------------------------------------- edits in the Sheet

function onSheetEdit(e) {
  const sh = e.range.getSheet();
  if (sh.getName() !== "Listings" || e.range.getRow() < 2) return;
  const col = (h) => HEADERS.indexOf(h) + 1;
  const first = e.range.getRow();
  const rows = e.range.getNumRows();
  const now = new Date();
  sh.getRange(first, col("Last updated"), rows, 1).setValue(now);
  const statusTouched = e.range.getColumn() <= col("Status") && e.range.getLastColumn() >= col("Status");
  if (statusTouched) sh.getRange(first, col("Status changed"), rows, 1).setValue(now);
  pingSite();
}

// Tells the website to reload the Sheet. At most once a minute, so a burst of edits is one refresh.
function pingSite() {
  const props = PropertiesService.getScriptProperties();
  const url = props.getProperty("REFRESH_URL");
  if (!url) return;
  const last = Number(props.getProperty("LAST_PING") || 0);
  if (Date.now() - last < 60000) return;
  props.setProperty("LAST_PING", String(Date.now()));
  try {
    UrlFetchApp.fetch(url, { method: "post", muteHttpExceptions: true });
  } catch (err) {
    console.warn("Refresh ping failed (the site refreshes itself every 10 minutes anyway): " + err);
  }
}

// ---------------------------------------------------------------- enquiries from the website

function doPost(e) {
  const out = (obj) => ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
  let data;
  try {
    data = JSON.parse(e.postData.contents);
  } catch (err) {
    return out({ ok: false, error: "bad json" });
  }
  const props = PropertiesService.getScriptProperties();
  if (!props.getProperty("ENQUIRY_SECRET") || data.secret !== props.getProperty("ENQUIRY_SECRET")) {
    return out({ ok: false, error: "not allowed" });
  }

  const row = [
    new Date(), data.type, data.sourcePage, data.propertyId, data.name, data.phone, data.email,
    data.contactBy, data.details, data.message, "New", "",
  ].map((v, i) => (i === 0 ? v : safe(String(v == null ? "" : v).slice(0, 3000))));

  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    SpreadsheetApp.openById(props.getProperty("SHEET_ID")).getSheetByName("Enquiries").appendRow(row);
  } finally {
    lock.releaseLock();
  }

  const to = props.getProperty("NOTIFY_EMAIL") || Session.getEffectiveUser().getEmail();
  const wa = toWhatsApp(data.phone);
  const lines = [
    data.type + (data.propertyId ? " about " + data.propertyId : ""),
    "",
    "Name: " + data.name,
    data.phone ? "Phone: " + data.phone + (wa ? "  (WhatsApp: " + wa + ")" : "") : "",
    data.email ? "Email: " + data.email : "",
    data.contactBy ? "Prefers: " + data.contactBy : "",
    data.details ? "\n" + data.details : "",
    data.message ? "\nMessage:\n" + data.message : "",
    "\nFrom page: " + data.sourcePage,
  ].filter(Boolean);
  MailApp.sendEmail({
    to: to,
    subject: "New enquiry: " + (data.propertyId || data.type) + " from " + data.name,
    body: lines.join("\n"),
    replyTo: data.email || undefined,
  });
  return out({ ok: true });
}

// Anything starting with = + - @ would run as a formula in the Sheet. Prefix it so it stays text.
function safe(v) {
  return typeof v === "string" && /^[=+\-@]/.test(v) ? "'" + v : v;
}

// 0712 345 678 or +254 712 345 678 -> https://wa.me/254712345678
function toWhatsApp(phone) {
  let d = String(phone || "").replace(/\D/g, "");
  if (/^0[17]\d{8}$/.test(d)) d = "254" + d.slice(1);
  return /^254\d{9}$/.test(d) ? "https://wa.me/" + d : "";
}
