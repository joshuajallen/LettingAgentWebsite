// Server-only reads from Google Sheets and Drive with a read-only service account.
// Nothing here is ever imported by a client component, so no key reaches the browser.
import { JWT } from "google-auth-library";
import type { RawRow } from "./parse";

const env = {
  email: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
  key: process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, "\n"),
  sheetId: process.env.GOOGLE_SHEET_ID,
  tab: process.env.GOOGLE_SHEET_TAB || "Listings",
  photos: process.env.GOOGLE_PHOTOS_FOLDER_ID,
};

export const googleConfigured = () => Boolean(env.email && env.key && env.sheetId && env.photos);

let jwt: JWT | null = null;
async function authHeader() {
  jwt ??= new JWT({
    email: env.email,
    key: env.key,
    scopes: [
      "https://www.googleapis.com/auth/spreadsheets.readonly",
      "https://www.googleapis.com/auth/drive.readonly",
    ],
  });
  const { token } = await jwt.getAccessToken();
  return { Authorization: `Bearer ${token}` };
}

async function google(url: string) {
  const res = await fetch(url, { headers: await authHeader(), cache: "no-store" });
  if (!res.ok) throw new Error(`Google API ${res.status} for ${url.split("?")[0]}`);
  return res;
}

export async function readSheet(): Promise<RawRow[]> {
  const range = encodeURIComponent(`${env.tab}!A:AZ`);
  const url =
    `https://sheets.googleapis.com/v4/spreadsheets/${env.sheetId}/values/${range}` +
    `?valueRenderOption=UNFORMATTED_VALUE&dateTimeRenderOption=SERIAL_NUMBER`;
  const { values = [] } = (await (await google(url)).json()) as { values?: unknown[][] };
  const [headers = [], ...rows] = values;
  return rows
    .filter((r) => r.some((c) => c !== "" && c != null))
    .map((r) => Object.fromEntries(headers.map((h, i) => [String(h), r[i] as RawRow[string]])));
}

type DriveFile = { id: string; name: string; mimeType: string; parents?: string[] };

async function driveList(q: string): Promise<DriveFile[]> {
  const out: DriveFile[] = [];
  let pageToken = "";
  do {
    const url =
      `https://www.googleapis.com/drive/v3/files?q=${encodeURIComponent(q)}` +
      `&fields=nextPageToken,files(id,name,mimeType,parents)&pageSize=1000&supportsAllDrives=true&includeItemsFromAllDrives=true` +
      (pageToken ? `&pageToken=${pageToken}` : "");
    const json = (await (await google(url)).json()) as { files: DriveFile[]; nextPageToken?: string };
    out.push(...json.files);
    pageToken = json.nextPageToken ?? "";
  } while (pageToken);
  return out;
}

// One subfolder per property, named by its ID. Returns photo file IDs per property, cover first.
export async function listPhotos(): Promise<Record<string, string[]>> {
  const folders = await driveList(
    `'${env.photos}' in parents and mimeType='application/vnd.google-apps.folder' and trashed=false`,
  );
  const idByFolder = new Map(folders.map((f) => [f.id, f.name.trim().toUpperCase().replace(/\s+/g, "")]));
  const files: DriveFile[] = [];
  const ids = [...idByFolder.keys()];
  for (let i = 0; i < ids.length; i += 40) {
    const parents = ids.slice(i, i + 40).map((id) => `'${id}' in parents`).join(" or ");
    files.push(...(await driveList(`(${parents}) and mimeType contains 'image/' and trashed=false`)));
  }
  const out: Record<string, DriveFile[]> = {};
  for (const f of files) {
    const id = idByFolder.get(f.parents?.[0] ?? "");
    if (id) (out[id] ??= []).push(f);
  }
  const isCover = (f: DriveFile) => /^cover\b/i.test(f.name);
  return Object.fromEntries(
    Object.entries(out).map(([id, fs]) => [
      id,
      fs
        .sort((a, b) => Number(isCover(b)) - Number(isCover(a)) || a.name.localeCompare(b.name, undefined, { numeric: true }))
        .map((f) => f.id),
    ]),
  );
}

export async function fetchDriveFile(fileId: string): Promise<Response> {
  return google(`https://www.googleapis.com/drive/v3/files/${encodeURIComponent(fileId)}?alt=media&supportsAllDrives=true`);
}
