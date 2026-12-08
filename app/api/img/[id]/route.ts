// Proxies listing photos from Drive. The service account can read everything in his folder,
// including the Sheet with internal notes, so this serves only file IDs that are a photo
// of a listing currently on the site, and only if Drive says the file is an image.
import { fetchDriveFile } from "@/lib/google";
import { getCatalogue } from "@/lib/listings";

const notFound = () => new Response("Not found", { status: 404 });

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[\w-]{10,128}$/.test(id)) return notFound();

  const { listings } = await getCatalogue();
  const src = `/api/img/${id}`;
  if (!listings.some((l) => l.photos.some((p) => p.src === src))) return notFound();

  let res: Response;
  try {
    res = await fetchDriveFile(id);
  } catch {
    return new Response("Photo unavailable", { status: 502 });
  }
  const type = res.headers.get("content-type") ?? "";
  if (!type.startsWith("image/") || type.includes("svg")) return notFound();

  return new Response(res.body, {
    headers: {
      "content-type": type,
      "cache-control": "public, max-age=86400, s-maxage=604800, stale-while-revalidate=604800",
      "x-content-type-options": "nosniff",
    },
  });
}
