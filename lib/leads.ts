import { ApifyClient } from "apify-client";

const client = new ApifyClient({ token: process.env.APIFY_TOKEN });

export type Social = { type: string; url: string };
export type Lead = {
  name: string;
  category: string;
  address: string;
  phone?: string;
  website?: string;
  emails: string[];
  socials: Social[];
  rating: number | null;
  reviews: number | null;
  mapsUrl?: string;
};

type Row = Record<string, unknown>;
const str = (v: unknown): string => (v == null ? "" : String(v));
const numOrNull = (v: unknown): number | null => {
  if (v == null) return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
};
const arr = (v: unknown): string[] => (Array.isArray(v) ? (v as unknown[]).map(str).filter(Boolean) : []);
const EMAIL_RE = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;
const validEmails = (v: unknown): string[] => arr(v).filter((e) => EMAIL_RE.test(e));

const SOCIAL_FIELDS: [string, string][] = [
  ["instagrams", "Instagram"],
  ["facebooks", "Facebook"],
  ["linkedIns", "LinkedIn"],
  ["twitters", "X"],
  ["youtubes", "YouTube"],
  ["tiktoks", "TikTok"],
];

export async function findLeads(niche: string, location: string): Promise<Lead[]> {
  const run = await client.actor("lukaskrivka/google-maps-with-contact-details").call(
    {
      searchStringsArray: [niche],
      locationQuery: location,
      maxCrawledPlacesPerSearch: 20,
      language: "en",
      searchMatching: "all",
      website: "allPlaces",
      skipClosedPlaces: true,
    },
    { timeout: 240 },
  );
  const { items } = await client.dataset(run.defaultDatasetId).listItems();

  const leads: Lead[] = [];
  for (const r of items as Row[]) {
    const name = str(r.title);
    if (!name) continue;
    const socials: Social[] = [];
    for (const [field, label] of SOCIAL_FIELDS) {
      for (const url of arr(r[field]).slice(0, 1)) socials.push({ type: label, url });
    }
    leads.push({
      name,
      category: str(r.categoryName),
      address: str(r.address),
      phone: str(r.phone) || undefined,
      website: str(r.website) || undefined,
      emails: validEmails(r.emails).slice(0, 3),
      socials,
      rating: numOrNull(r.totalScore),
      reviews: numOrNull(r.reviewsCount),
      mapsUrl: str(r.url) || (r.placeId ? `https://www.google.com/maps/place/?q=place_id:${str(r.placeId)}` : undefined),
    });
  }
  // Most contactable first: has email > has phone, then by rating.
  return leads.sort((a, b) => score(b) - score(a));
}

function score(l: Lead): number {
  return (l.emails.length ? 4 : 0) + (l.phone ? 2 : 0) + (l.website ? 1 : 0) + (l.rating ?? 0) / 10;
}
