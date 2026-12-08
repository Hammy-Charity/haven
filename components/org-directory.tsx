"use client";

import { useMemo, useState } from "react";
import { OrgRow } from "@/components/org-row";
import { Input } from "@/components/ui/field";
import type { Organization } from "@/data/organizations";
import { cn } from "@/lib/utils";

export function OrgDirectory({ organizations, countries }: { organizations: Organization[]; countries: string[] }) {
  const [query, setQuery] = useState("");
  const [country, setCountry] = useState<string | null>(null);

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return organizations.filter(
      (o) =>
        (!country || o.country === country) &&
        (!q || [o.name, o.city, o.country, o.type, ...o.focus].some((t) => t.toLowerCase().includes(q))),
    );
  }, [organizations, query, country]);

  const tab = (active: boolean) =>
    cn(
      "h-11 border-b-[3px] px-1 text-[15px] font-semibold transition-colors",
      active ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground",
    );

  return (
    <div>
      <div className="flex flex-col gap-4 border-b border-border md:flex-row md:items-end md:justify-between">
        <div className="flex flex-wrap gap-x-6" role="group" aria-label="Filter by country">
          <button type="button" className={tab(country === null)} aria-pressed={country === null} onClick={() => setCountry(null)}>
            All countries
          </button>
          {countries.map((c) => (
            <button key={c} type="button" className={tab(country === c)} aria-pressed={country === c} onClick={() => setCountry(c)}>
              {c}
            </button>
          ))}
        </div>
        <div className="pb-3 md:w-80">
          <label htmlFor="org-search" className="sr-only">Search organizations</label>
          <Input id="org-search" type="search" placeholder="Search by name, place or cause" value={query} onChange={(e) => setQuery(e.target.value)} />
        </div>
      </div>

      <p className="mt-5 mb-3 text-[14px] text-muted-foreground" aria-live="polite">
        {shown.length === 1 ? "1 verified organization" : `${shown.length} verified organizations`}
      </p>

      {shown.length > 0 ? (
        <div className="border-b border-border">
          {shown.map((org) => <OrgRow key={org.slug} org={org} />)}
        </div>
      ) : (
        <div className="border-t border-border py-12">
          <p className="font-display text-2xl font-semibold">No organizations match that search yet.</p>
          <p className="mt-1 text-muted-foreground">Try another word, or choose All countries.</p>
        </div>
      )}
    </div>
  );
}
