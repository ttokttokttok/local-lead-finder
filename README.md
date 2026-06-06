# 📍 Local Lead Finder

Enter a business type and a city → get a list of real businesses with their **phone, email,
website, and socials**, ranked by contactability and ready to **export as CSV**. A working
mini-CRM seed, scraped on demand with [Apify](https://apify.com).

One of the [Apify example apps](../README.md): a small, real, cloneable product built on a
ready-made Actor.

## How it works

```
"dentist" + "Austin, Texas"
  → lukaskrivka/google-maps-with-contact-details (server-side, token stays secret)
      finds places on Google Maps AND visits each website for emails + social profiles
  → ranked by contactability (email > phone > website) → cards + CSV export
```

One Actor does the whole job: Maps search **plus** contact enrichment. Results are sorted so
the most reachable leads come first.

## Run it locally

```bash
npm install
cp .env.example .env.local        # add your APIFY_TOKEN
npm run dev                        # → http://localhost:3005
```

## Files

| Path | Role |
|------|------|
| `app/page.tsx` | The UI: inputs, summary stats, CSV export, lead grid. |
| `app/api/leads/route.ts` | Runs the Actor, caches per niche+location. |
| `lib/leads.ts` | Normalizes places + contacts, ranks by contactability. |
| `components/LeadCard.tsx` | A single business card. |

> ⚠️ Actors are paid per run. This app caps places per search and caches results for 30 minutes.
