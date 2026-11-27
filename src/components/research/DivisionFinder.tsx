"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, Search, X } from "lucide-react";

import { contact } from "@/content/site";
import { enquiryHref } from "@/lib/enquiry";

/** One searchable string, with what it is and where it lives. */
export type FinderTerm = {
  text: string;
  /** "Method", "Guideline", "Capability group", "Instrument", a species label… */
  kind: string;
  /** The capability group a method belongs to. */
  group?: string;
  /** Element id on the division page this term is listed under. */
  anchor: string;
};

/**
 * The searchable projection of a division. Built on the server in
 * `app/research/page.tsx` so the capability trees, body copy and SEO strings
 * the register renders from never cross into the client bundle — only the
 * strings a query is matched against.
 */
export type FinderEntry = {
  slug: string;
  name: string;
  family: string;
  summary: string;
  terms: FinderTerm[];
};

export type FinderFamily = {
  /** Anchor on the register section for this family. */
  id: string;
  name: string;
  count: number;
};

type Result = { entry: FinderEntry; matches: FinderTerm[]; score: number };

const MAX_MATCHES_SHOWN = 4;

function search(entries: FinderEntry[], query: string): Result[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const has = (text: string, word: string) => text.toLowerCase().includes(word);

  const results: Result[] = [];
  for (const entry of entries) {
    const termText = entry.terms.map((t) => t.text).join(" ");
    const haystack = `${entry.name} ${entry.family} ${entry.summary} ${termText}`;
    // Every word must appear somewhere in the record, so "oecd earthworm"
    // narrows rather than widens.
    if (!words.every((w) => has(haystack, w))) continue;

    // The specific items that explain the match: those containing every
    // word first, then those containing any.
    const full = entry.terms.filter((t) => words.every((w) => has(t.text, w)));
    const partial = full.length
      ? []
      : entry.terms.filter((t) => words.some((w) => has(t.text, w)));
    const matches = (full.length ? full : partial).filter(
      // A method and its own group title both matching says the same thing twice.
      (t, i, all) => all.findIndex((o) => o.text === t.text) === i,
    );

    const nameHit = words.every((w) => has(entry.name, w));
    results.push({ entry, matches, score: (nameHit ? 100 : 0) + full.length * 10 + partial.length });
  }
  return results.sort((a, b) => b.score - a.score);
}

/** Wrap each occurrence of the query words in <mark>. */
function Highlight({ text, query }: { text: string; query: string }) {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return <>{text}</>;
  const escaped = words.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  const parts = text.split(new RegExp(`(${escaped.join("|")})`, "gi"));
  return (
    <>
      {parts.map((part, i) =>
        i % 2 === 1 ? (
          <mark key={i} className="bg-meniscus-100 px-0.5 text-ink-950">
            {part}
          </mark>
        ) : (
          part
        ),
      )}
    </>
  );
}

/**
 * Two ways into the division register, offered together.
 *
 * Jump links for the visitor who knows which family they want — plain
 * anchors, so they work with the bundle blocked. Search for the visitor who
 * knows the endpoint but not the department: "earthworm", "OECD 203" and
 * "sterility" each land on the division that runs them, and the result says
 * which method or guideline matched and links straight to it on that page.
 *
 * The query lives in the URL (`?q=`), replaced rather than pushed so typing
 * does not fill the history. Following a result and pressing Back returns to
 * the same query and the same results.
 *
 * The register itself is always rendered below this, whatever the query.
 */
export function DivisionFinder({
  entries,
  families,
  bare = false,
}: {
  entries: FinderEntry[];
  families: FinderFamily[];
  /** Render without the band wrapper (the research index folds it into its hero). */
  bare?: boolean;
}) {
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const inputId = useId();
  const resultsId = useId();

  /* Restore the query from the URL — on a Back to this page, or a shared link. */
  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get("q");
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time sync from the URL
    if (q) setQuery(q);
  }, []);

  /* Keep the URL in step, without adding history entries.

     Skips its first run. On mount `query` is still the empty server value,
     and writing that back would strip `?q=` from the URL in the same commit
     that is restoring it — which also broke Back, because the scroll
     position is stored against the URL including the query. */
  const urlSynced = useRef(false);
  useEffect(() => {
    if (!urlSynced.current) {
      urlSynced.current = true;
      return;
    }
    const url = new URL(window.location.href);
    const trimmed = query.trim();
    if (trimmed) url.searchParams.set("q", trimmed);
    else url.searchParams.delete("q");
    if (url.href !== window.location.href) {
      window.history.replaceState(window.history.state, "", url);
    }
  }, [query]);

  const trimmed = query.trim();
  const results = useMemo(
    () => (trimmed.length < 2 ? null : search(entries, trimmed)),
    [entries, trimmed],
  );

  const clear = () => {
    setQuery("");
    inputRef.current?.focus();
  };

  const linkClass =
    "font-medium text-meniscus-600 underline decoration-meniscus-500/35 underline-offset-[5px] transition-colors duration-200 hover:decoration-meniscus-500";

  const body = (
    <>
      <div className="grid gap-x-12 gap-y-7 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div role="search">
          <label htmlFor={inputId} className="label-form text-ink-900">
            Search divisions, methods and guidelines
          </label>
          <div className="relative mt-2">
            <Search
              aria-hidden
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-550"
            />
            <input
              ref={inputRef}
              id={inputId}
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Escape" && query) {
                  event.preventDefault();
                  clear();
                }
              }}
              placeholder="e.g. OECD 203, earthworm, sterility"
              autoComplete="off"
              spellCheck={false}
              aria-describedby={`${inputId}-hint`}
              aria-controls={resultsId}
              className="field-control pl-10 pr-12"
            />
            {/* The one clear control. The browser's own cancel glyph is
                suppressed in globals.css so there are never two. */}
            {query ? (
              <button
                type="button"
                onClick={clear}
                aria-label="Clear search"
                className="absolute right-1 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-[var(--radius-control)] text-neutral-600 transition-colors duration-200 hover:bg-ink-900/6 hover:text-ink-950 active:bg-ink-900/10"
              >
                <X aria-hidden className="h-4 w-4" />
              </button>
            ) : null}
          </div>
          <p id={`${inputId}-hint`} className="mt-2 text-micro text-neutral-600">
            Matches division names, capability groups, methods, guideline numbers, species and
            instruments. Press Escape to clear.
          </p>

          <p className="mt-4 text-small text-neutral-600">
            Need help choosing the right study?{" "}
            <a href={`tel:${contact.phoneHref}`} className={linkClass}>
              Call {contact.phoneDisplay}
            </a>{" "}
            or{" "}
            <Link href={enquiryHref()} className={linkClass}>
              tell us what you need to prove
            </Link>
            .
          </p>
        </div>

        <nav aria-label="Division families">
          <p className="label-mono text-neutral-600">Or jump to a family</p>
          <ul className="mt-3 flex flex-wrap gap-2">
            {families.map((family) => (
              <li key={family.id}>
                <a
                  href={`#${family.id}`}
                  className="group inline-flex min-h-10 items-center gap-2.5 rounded-[var(--radius-control)] border border-[var(--rule)] bg-canvas-raised px-3.5 transition-colors duration-200 hover:border-meniscus-500"
                >
                  <span className="text-small font-medium text-ink-900 transition-colors duration-200 group-hover:text-meniscus-600">
                    {family.name}
                  </span>
                  <span className="label-mono tabular-nums text-neutral-550">{family.count}</span>
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      {/* Results, in place above the register and announced politely. */}
      <div id={resultsId} aria-live="polite" className="empty:hidden">
        {results ? (
          <div className="mt-8 border-t border-[var(--rule)] pt-6">
            <p className="label-mono text-neutral-600">
              {results.length === 0
                ? `No division matches “${trimmed}”`
                : `${results.length} ${results.length === 1 ? "division" : "divisions"} match “${trimmed}”`}
            </p>

            {results.length === 0 ? (
              <p className="mt-3 max-w-[56ch] text-small text-neutral-600">
                Try a guideline number, a species or an endpoint — or{" "}
                <Link href={enquiryHref({ method: trimmed })} className={linkClass}>
                  ask us which division runs “{trimmed}”
                </Link>
                .
              </p>
            ) : (
              <ul className="mt-4 grid gap-3 md:grid-cols-2">
                {results.map(({ entry, matches }) => (
                  <li
                    key={entry.slug}
                    className="flex flex-col rounded-[var(--radius-card)] border border-[var(--rule)] bg-canvas-raised p-5 shadow-[var(--shadow-sm)]"
                  >
                    <div className="flex items-baseline justify-between gap-4">
                      <Link
                        href={`/research/${entry.slug}`}
                        className="group inline-flex items-center gap-2 font-display text-h2 text-ink-950 transition-colors duration-200 hover:text-meniscus-600"
                      >
                        <Highlight text={entry.name} query={trimmed} />
                        <ArrowRight aria-hidden className="h-4 w-4 text-meniscus-500" />
                      </Link>
                      <span className="label-mono shrink-0 text-neutral-550">{entry.family}</span>
                    </div>

                    {matches.length ? (
                      <>
                        <p className="label-mono mt-4 text-neutral-600">Matched</p>
                        <ul className="mt-2 divide-y divide-[var(--rule)] border-y border-[var(--rule)]">
                          {matches.slice(0, MAX_MATCHES_SHOWN).map((term) => (
                            <li key={`${term.kind}-${term.text}`}>
                              <Link
                                href={`/research/${entry.slug}#${term.anchor}`}
                                className="group row-interactive -mx-2 flex items-start justify-between gap-3 rounded-[var(--radius-control)] px-2 py-2.5"
                              >
                                <span className="min-w-0">
                                  <span className="block text-small text-ink-950">
                                    <Highlight text={term.text} query={trimmed} />
                                  </span>
                                  <span className="mt-0.5 block text-micro text-neutral-600">
                                    {term.kind}
                                    {term.group ? ` · ${term.group}` : ""}
                                  </span>
                                </span>
                                <span className="mt-0.5 inline-flex shrink-0 items-center gap-1 text-micro font-medium text-meniscus-600">
                                  {term.anchor === "specifications" ? "Specifications" : "View capability"}
                                  <ArrowRight aria-hidden className="h-3.5 w-3.5" />
                                </span>
                              </Link>
                            </li>
                          ))}
                        </ul>
                        {matches.length > MAX_MATCHES_SHOWN ? (
                          <p className="mt-2 text-micro text-neutral-600">
                            and {matches.length - MAX_MATCHES_SHOWN} more on the division page
                          </p>
                        ) : null}
                      </>
                    ) : (
                      <p className="mt-3 text-small leading-snug text-neutral-600">{entry.summary}</p>
                    )}

                    <div className="mt-auto pt-4">
                      <Link
                        href={enquiryHref({
                          division: entry.slug,
                          method: matches[0]?.text ?? trimmed,
                        })}
                        className={`text-micro ${linkClass}`}
                      >
                        Discuss this with {entry.name}
                      </Link>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        ) : null}
      </div>
    </>
  );

  if (bare) return body;

  return (
    <section aria-label="Find a division" className="border-y border-[var(--rule)] bg-canvas-sunken">
      <div className="shell py-[var(--section-y-tight)]">{body}</div>
    </section>
  );
}
