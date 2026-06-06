import { findLeads } from "@/lib/leads";

export const runtime = "nodejs";
export const maxDuration = 300;

const CACHE = new Map<string, { at: number; data: unknown }>();
const TTL_MS = 1000 * 60 * 30;

export async function POST(req: Request) {
  if (!process.env.APIFY_TOKEN) {
    return Response.json({ error: "APIFY_TOKEN is not set on the server." }, { status: 500 });
  }
  const body = (await req.json().catch(() => ({}))) as { niche?: string; location?: string };
  const niche = String(body.niche ?? "").trim();
  const location = String(body.location ?? "").trim();
  if (!niche || !location) {
    return Response.json({ error: "Enter a business type and a location." }, { status: 400 });
  }

  const key = `${niche.toLowerCase()}@${location.toLowerCase()}`;
  const hit = CACHE.get(key);
  if (hit && Date.now() - hit.at < TTL_MS) {
    return Response.json({ ...(hit.data as object), cached: true });
  }

  try {
    const leads = await findLeads(niche, location);
    const data = { niche, location, leads };
    CACHE.set(key, { at: Date.now(), data });
    return Response.json(data);
  } catch (err) {
    return Response.json({ error: err instanceof Error ? err.message : "Search failed." }, { status: 502 });
  }
}
