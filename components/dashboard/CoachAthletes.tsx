"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { dashboardCopy } from "@/components/dashboard/copy";
import { formatKg } from "@/components/dashboard/format";
import type { getCoachAthletes } from "@/lib/data/dashboard";

type Data = Awaited<ReturnType<typeof getCoachAthletes>>;

export function CoachAthletes({ athletes }: { athletes: Data }) {
  const [query, setQuery] = useState("");
  const copy = dashboardCopy.athletes;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return athletes;
    return athletes.filter((athlete) => {
      const haystack = [
        athlete.name,
        athlete.email,
        athlete.weightCategory,
        athlete.ffhmLicence,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [athletes, query]);

  return (
    <div className="flex flex-col gap-4 animate-rise">
      <div>
        <h1 className="font-display text-2xl uppercase tracking-tight text-ink">
          {copy.title}
        </h1>
        <p className="mt-1 text-sm text-muted">{copy.support}</p>
      </div>

      <div className="flex flex-col gap-3">
        <div className="relative">
          <label className="block">
            <span className="sr-only">{copy.search}</span>
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={copy.searchPlaceholder}
              autoComplete="off"
              className="h-12 w-full rounded-2xl border border-border bg-surface px-4 pr-24 text-base text-ink placeholder:text-muted focus:border-navy focus:outline-none"
            />
          </label>
          {query ? (
            <button
              type="button"
              onClick={() => setQuery("")}
              className="absolute right-2 top-1/2 inline-flex h-9 -translate-y-1/2 cursor-pointer items-center rounded-xl px-3 text-sm text-muted hover:text-navy"
            >
              {copy.clearSearch}
            </button>
          ) : null}
        </div>

        <div className="flex items-center justify-between gap-3">
          <p className="text-sm text-muted">{copy.results(filtered.length)}</p>
          <Link
            href="/dashboard/coach/adherents/nouveau"
            className="inline-flex h-11 cursor-pointer items-center justify-center rounded-xl bg-navy px-4 text-sm font-medium text-white transition-colors hover:bg-navy-soft"
          >
            {dashboardCopy.athleteForm.newAthlete}
          </Link>
        </div>
      </div>

      {filtered.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-border px-4 py-10 text-center text-sm text-muted">
          {athletes.length === 0 ? dashboardCopy.noAthletes : copy.noResults}
        </p>
      ) : (
        <ul className="flex flex-col gap-2">
          {filtered.map((athlete) => (
            <li key={athlete.id}>
              <Link
                href={`/dashboard/coach/adherents/${athlete.id}`}
                className="group flex min-h-16 w-full cursor-pointer items-center justify-between gap-3 rounded-2xl border border-border bg-surface px-4 py-3.5 text-left transition-colors hover:border-navy hover:bg-navy/5 active:bg-navy/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
              >
                <div className="min-w-0">
                  <p className="truncate text-base font-medium text-ink group-hover:text-navy">
                    {athlete.name}
                  </p>
                  <p className="mt-0.5 truncate text-sm text-muted">
                    {athlete.weightCategory ?? "—"}
                    {athlete.ffhmLicence ? ` · ${athlete.ffhmLicence}` : ""}
                    {athlete.age != null ? ` · ${athlete.age} ans` : ""}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-3">
                  <div className="text-right">
                    <p className="text-xs text-muted">{copy.totalLabel}</p>
                    <p className="font-display text-xl text-ink">
                      {formatKg(athlete.total)}
                    </p>
                  </div>
                  <span
                    aria-hidden
                    className="text-lg text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-navy"
                  >
                    ›
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
