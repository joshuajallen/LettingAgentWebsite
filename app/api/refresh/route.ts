// "Refresh now": he bookmarks /api/refresh?key=… on his phone and taps it after editing the Sheet.
// The Sheet's own script can call it too (google/setup.gs), so most edits go live within a minute.
import { timingSafeEqual } from "node:crypto";
import { revalidateTag } from "next/cache";

function allowed(key: string | null) {
  const secret = process.env.REFRESH_SECRET;
  if (!secret || !key) return false;
  const a = Buffer.from(key);
  const b = Buffer.from(secret);
  return a.length === b.length && timingSafeEqual(a, b);
}

async function handle(req: Request) {
  const key = new URL(req.url).searchParams.get("key");
  if (!allowed(key)) return new Response("Not allowed", { status: 401 });
  // expire: 0 so the very next visit gets the new Sheet, not the old copy.
  revalidateTag("listings", { expire: 0 });
  return new Response(
    `<!doctype html><meta name="viewport" content="width=device-width"><title>Refreshed</title>` +
      `<body style="font:18px/1.5 system-ui;padding:24px">Done. The site now shows what's in the Sheet. <a href="/">Open the site</a></body>`,
    { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" } },
  );
}

export const GET = handle;
export const POST = handle;
