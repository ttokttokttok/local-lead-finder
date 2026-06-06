"use client";

import { useState } from "react";
import { LeadCard } from "@/components/LeadCard";
import type { LeadsResponse } from "@/components/types";
import type { Lead } from "@/lib/leads";

const EXAMPLES = [
  { niche: "dentist", location: "Austin, Texas" },
  { niche: "coffee shop", location: "Portland, Oregon" },
  { niche: "law firm", location: "Miami, Florida" },
];

export default function Page() {
  const [niche, setNiche] = useState("");
  const [location, setLocation] = useState("");
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<LeadsResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function run(n = niche, l = location) {
    if (!n.trim() || !l.trim()) return setError("Enter a business type and a location.");
    setError(null);
    setLoading(true);
    setData(null);
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ niche: n, location: l }),
      });
      const json = (await res.json()) as LeadsResponse;
      if (!res.ok || json.error) throw new Error(json.error || "Search failed.");
      setData(json);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  const leads = data?.leads ?? [];
  const withEmail = leads.filter((l) => l.emails.length).length;
  const withPhone = leads.filter((l) => l.phone).length;

  return (
    <main className="mx-auto max-w-5xl px-4 py-10">
      <header className="text-center">
        <div className="text-4xl">📍</div>
        <h1 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">Local Lead Finder</h1>
        <p className="mx-auto mt-2 max-w-xl text-sm text-muted-foreground">
          Enter a business type and a city. Get a list of real businesses with their phone, email,
          website, and socials — ranked by contactability and ready to export. Scraped on demand
          with Apify.
        </p>
      </header>

      <div className="mx-auto mt-7 grid max-w-2xl grid-cols-1 gap-2 sm:grid-cols-[1fr_1fr_auto]">
        <input
          value={niche}
          onChange={(e) => setNiche(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && run()}
          placeholder="Business type (e.g. dentist)"
          className="rounded-xl border border-border bg-card px-3 py-3 outline-none focus:border-primary"
        />
        <input
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && run()}
          placeholder="Location (e.g. Austin, Texas)"
          className="rounded-xl border border-border bg-card px-3 py-3 outline-none focus:border-primary"
        />
        <button
          onClick={() => run()}
          disabled={loading}
          className="rounded-xl bg-primary px-6 py-3 font-bold text-primary-foreground transition hover:opacity-90 disabled:opacity-60"
        >
          {loading ? "…" : "Find leads"}
        </button>
      </div>

      {!data && !loading && (
        <div className="mt-3 flex flex-wrap justify-center gap-2">
          <span className="text-xs text-muted-foreground">Try:</span>
          {EXAMPLES.map((ex) => (
            <button
              key={ex.niche}
              onClick={() => {
                setNiche(ex.niche);
                setLocation(ex.location);
                run(ex.niche, ex.location);
              }}
              className="rounded-full border border-border bg-card px-3 py-1 text-xs hover:border-primary"
            >
              {ex.niche} · {ex.location}
            </button>
          ))}
        </div>
      )}

      {error && (
        <p className="mx-auto mt-4 max-w-2xl rounded-lg border border-red-300 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </p>
      )}

      {loading && (
        <div className="mx-auto mt-8 max-w-2xl rounded-2xl border border-border bg-card p-6">
          <div className="flex items-center gap-3 text-sm">
            <span className="h-2.5 w-2.5 rounded-full bg-primary shimmer" />
            <span>Scraping Google Maps + contact details — lukaskrivka/google-maps-with-contact-details</span>
          </div>
          <p className="mt-2 text-xs text-muted-foreground">
            Visiting each business&apos;s website for emails &amp; socials — ~60–180s.
          </p>
        </div>
      )}

      {data && (
        <div className="mt-8">
          {/* Summary + export */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card p-4">
            <div className="flex gap-6 text-sm">
              <Stat label="leads" value={leads.length} />
              <Stat label="with email" value={withEmail} />
              <Stat label="with phone" value={withPhone} />
            </div>
            <button
              onClick={() => downloadCsv(data)}
              disabled={!leads.length}
              className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition hover:opacity-90 disabled:opacity-50"
            >
              ⬇ Export CSV
            </button>
          </div>

          {leads.length === 0 ? (
            <p className="mt-6 rounded-xl border border-border bg-card p-6 text-center text-sm text-muted-foreground">
              No businesses found — try a broader type or a bigger city.
            </p>
          ) : (
            <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {leads.map((l, i) => (
                <LeadCard key={i} lead={l} />
              ))}
            </div>
          )}
        </div>
      )}

      <footer className="mt-12 border-t border-border pt-6 text-center text-xs text-muted-foreground">
        Built on{" "}
        <a className="text-primary hover:underline" href="https://apify.com" target="_blank" rel="noreferrer">
          Apify
        </a>{" "}
        · lukaskrivka/google-maps-with-contact-details
      </footer>
    </main>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <div className="text-xl font-bold tabular-nums text-primary">{value}</div>
      <div className="text-xs text-muted-foreground">{label}</div>
    </div>
  );
}

function downloadCsv(data: LeadsResponse) {
  const headers = ["Name", "Category", "Address", "Phone", "Email", "Website", "Rating", "Reviews"];
  const rows = data.leads.map((l: Lead) =>
    [l.name, l.category, l.address, l.phone ?? "", l.emails[0] ?? "", l.website ?? "", l.rating ?? "", l.reviews ?? ""]
      .map((v) => `"${String(v).replace(/"/g, '""')}"`)
      .join(","),
  );
  const csv = [headers.join(","), ...rows].join("\n");
  const blob = new Blob([csv], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `leads-${data.niche}-${data.location}.csv`.replace(/[^a-z0-9.-]+/gi, "-");
  a.click();
  URL.revokeObjectURL(url);
}
