import type { Lead } from "@/lib/leads";

export function LeadCard({ lead }: { lead: Lead }) {
  return (
    <article className="rounded-xl border border-border bg-card p-4 shadow-sm transition hover:border-primary">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className="truncate font-semibold text-card-foreground">{lead.name}</h3>
          <p className="text-xs text-muted-foreground">{lead.category}</p>
        </div>
        {lead.rating != null && lead.rating > 0 && (
          <span className="shrink-0 text-xs font-medium text-amber-500">
            ★ {lead.rating}
            {lead.reviews ? <span className="text-muted-foreground"> ({lead.reviews})</span> : null}
          </span>
        )}
      </div>

      <p className="mt-1.5 line-clamp-1 text-xs text-muted-foreground">📍 {lead.address}</p>

      <div className="mt-3 space-y-1 text-sm">
        {lead.phone && (
          <a href={`tel:${lead.phone}`} className="block text-card-foreground hover:text-primary">
            📞 {lead.phone}
          </a>
        )}
        {lead.emails.map((e) => (
          <a key={e} href={`mailto:${e}`} className="block truncate text-primary hover:underline">
            ✉️ {e}
          </a>
        ))}
        {lead.website && (
          <a href={lead.website} target="_blank" rel="noreferrer" className="block truncate text-card-foreground hover:text-primary">
            🌐 {lead.website.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "")}
          </a>
        )}
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-1.5">
        {lead.socials.map((s) => (
          <a
            key={s.url}
            href={s.url}
            target="_blank"
            rel="noreferrer"
            className="rounded-md bg-muted px-2 py-0.5 text-[11px] text-muted-foreground hover:text-primary"
          >
            {s.type}
          </a>
        ))}
        {lead.mapsUrl && (
          <a
            href={lead.mapsUrl}
            target="_blank"
            rel="noreferrer"
            className="ml-auto text-[11px] text-muted-foreground hover:text-primary"
          >
            Maps ↗
          </a>
        )}
      </div>
    </article>
  );
}
