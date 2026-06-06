import type { Lead } from "@/lib/leads";

export type LeadsResponse = {
  niche: string;
  location: string;
  leads: Lead[];
  cached?: boolean;
  error?: string;
};
