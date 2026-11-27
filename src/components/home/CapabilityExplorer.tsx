"use client";

import { useId, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { cn } from "@/lib/utils";
import { enquiryHref } from "@/lib/enquiry";
import { ActionLink } from "@/components/ui/ActionLink";

/** The shallow projection of a division the explorer renders. Built on the server. */
export type ExplorerDivision = {
  slug: string;
  name: string;
  shortName: string;
  family: string;
  overview: string;
  claim: { value: string; label: string };
  methodCount: number;
  groups: { title: string; anchor: string }[];
  alongside: { slug: string; name: string }[];
};

export type ExplorerFoundation = {
  id: string;
  title: string;
  short: string;
  body: string;
  detail: string;
};

/**
 * The integrated capability explorer.
 *
 * ── What it has to say ─────────────────────────────────────────────────
 *
 * Seven divisions stand on three shared rails — one quality system, one
 * sample record, one archive. That is the whole argument for a single
 * laboratory, and it is a statement about *infrastructure*, not about order.
 * So the figure is a matrix, not a flow: divisions as columns, the shared
 * foundations as rails running beneath all of them, a node wherever a
 * division meets a rail. Every column meets every rail. There are no arrows,
 * no numbering and no left-to-right reading that a pipeline would need, and
 * the "runs alongside" list in the panel says "in parallel" in words.
 *
 * ── How it behaves ─────────────────────────────────────────────────────
 *
 * The division headings are an ARIA tablist: Left/Right/Home/End move and
 * select, Tab moves into the panel, and every tab is at least 44px tall for
 * touch. Selecting a division lights its column down through all three
 * rails. Only colour changes, over 150ms, and not at all under reduced
 * motion.
 *
 * Every panel is in the server HTML (inactive ones `hidden`), and the plain
 * list of division links at the foot works without JavaScript, so nothing
 * here depends on the bundle arriving.
 *
 * This replaces two sections that both listed the seven divisions — the
 * "one laboratory" selector and the grouped division index beneath it.
 */
export function CapabilityExplorer({
  divisions,
  foundations,
}: {
  divisions: ExplorerDivision[];
  foundations: ExplorerFoundation[];
}) {
  const [selected, setSelected] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const base = useId();
  const tabId = (i: number) => `${base}-tab-${i}`;
  const panelId = (i: number) => `${base}-panel-${i}`;

  /* Family spans, for the labels over the columns. Divisions arrive grouped. */
  const families: { name: string; span: number }[] = [];
  for (const d of divisions) {
    const last = families[families.length - 1];
    if (last?.name === d.family) last.span += 1;
    else families.push({ name: d.family, span: 1 });
  }

  const select = (i: number) => {
    const next = (i + divisions.length) % divisions.length;
    setSelected(next);
    tabs.current[next]?.focus();
  };

  const onKeyDown = (event: React.KeyboardEvent) => {
    const keys: Record<string, () => void> = {
      ArrowRight: () => select(selected + 1),
      ArrowDown: () => select(selected + 1),
      ArrowLeft: () => select(selected - 1),
      ArrowUp: () => select(selected - 1),
      Home: () => select(0),
      End: () => select(divisions.length - 1),
    };
    const action = keys[event.key];
    if (action) {
      event.preventDefault();
      action();
    }
  };

  /* Seven equal columns at `lg`, after a gutter for the rail labels. */
  const columns = { gridTemplateColumns: `9.5rem repeat(${divisions.length}, minmax(0, 1fr))` };

  return (
    <div>
      {/* ── The matrix ─────────────────────────────────────────────── */}
      <div className="rounded-[var(--radius-lg)] border border-[var(--rule)] bg-canvas-raised p-3 shadow-[var(--shadow-sm)] sm:p-5 lg:p-6">
        {/* Family labels, desktop only: they span their columns. */}
        <div aria-hidden className="hidden lg:grid" style={columns}>
          <span />
          {families.map((f) => (
            <span
              key={f.name}
              style={{ gridColumn: `span ${f.span}` }}
              className="label-mono mx-1.5 border-b border-[var(--rule-strong)] pb-2 text-neutral-550"
            >
              {f.name}
            </span>
          ))}
        </div>

        {/* The tablist. A horizontal scroller below `lg`, columns at `lg`. */}
        <div
          role="tablist"
          aria-label="Scientific divisions"
          aria-orientation="horizontal"
          onKeyDown={onKeyDown}
          className="-mx-3 flex snap-x gap-2 overflow-x-auto px-3 pb-1 [scrollbar-width:none] sm:-mx-5 sm:px-5 lg:mx-0 lg:mt-3 lg:grid lg:gap-0 lg:overflow-visible lg:px-0 lg:pb-0"
          style={columns}
        >
          <span aria-hidden className="hidden lg:block" />
          {divisions.map((d, i) => {
            const active = i === selected;
            return (
              <button
                key={d.slug}
                ref={(el) => {
                  tabs.current[i] = el;
                }}
                id={tabId(i)}
                type="button"
                role="tab"
                aria-selected={active}
                aria-controls={panelId(i)}
                tabIndex={active ? 0 : -1}
                onClick={() => setSelected(i)}
                className={cn(
                  "group flex min-h-11 shrink-0 snap-start items-center gap-2.5 rounded-[var(--radius-control)] border px-3 py-2 text-left",
                  "transition-[background-color,border-color,color] duration-150 ease-[var(--ease-out-quart)] motion-reduce:transition-none",
                  "lg:mx-1.5 lg:flex-col lg:items-center lg:gap-2 lg:px-1 lg:py-3 lg:text-center",
                  active
                    ? "border-ink-900 bg-ink-900 text-white"
                    : "border-[var(--rule)] bg-canvas text-ink-800 hover:border-meniscus-500 hover:text-ink-950",
                )}
              >
                <span
                  className={cn(
                    "grid h-8 w-8 shrink-0 place-items-center rounded-[var(--radius-control)] transition-colors duration-150 motion-reduce:transition-none",
                    active ? "bg-white" : "bg-canvas-raised",
                  )}
                >
                  <Image
                    src={`/icons/divisions/icon-${d.slug}.svg`}
                    alt=""
                    width={22}
                    height={22}
                    unoptimized
                  />
                </span>
                <span className="text-[0.875rem] font-medium leading-tight">{d.shortName}</span>
              </button>
            );
          })}
        </div>

        {/* The rails. Decorative: the same facts are in the panel as text. */}
        <div aria-hidden className="mt-4 lg:mt-2">
          {foundations.map((f) => (
            <div key={f.id} className="lg:grid lg:items-center" style={columns}>
              <span className="label-mono block pt-3 text-neutral-600 lg:pr-3 lg:pt-0">
                {f.short}
              </span>
              <div
                className="relative grid h-9 items-center lg:col-span-full lg:col-start-2"
                style={{ gridTemplateColumns: `repeat(${divisions.length}, minmax(0, 1fr))` }}
              >
                {/* The rail itself: one unbroken line under every division. */}
                <span className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-ink-900/20" />
                {divisions.map((d, i) => {
                  const active = i === selected;
                  return (
                    <span key={d.slug} className="relative grid h-full place-items-center">
                      {/* The column drop: where this division meets the rail. */}
                      <span
                        className={cn(
                          "absolute inset-y-0 w-px transition-colors duration-150 motion-reduce:transition-none",
                          active ? "bg-meniscus-500" : "bg-transparent",
                        )}
                      />
                      <span
                        className={cn(
                          "relative h-2.5 w-2.5 rounded-full border transition-colors duration-150 motion-reduce:transition-none",
                          active
                            ? "border-meniscus-500 bg-meniscus-500 ring-4 ring-meniscus-500/15"
                            : "border-ink-900/35 bg-canvas-raised",
                        )}
                      />
                    </span>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        <p className="mt-4 border-t border-[var(--rule)] pt-3 text-micro text-neutral-600">
          Every division sits on all three. The rails are shared infrastructure, not a sequence —
          which divisions a programme uses, and in what order, follows from the dossier.
        </p>
      </div>

      {/* ── The panels ─────────────────────────────────────────────── */}
      {divisions.map((d, i) => (
        <div
          key={d.slug}
          id={panelId(i)}
          role="tabpanel"
          aria-labelledby={tabId(i)}
          hidden={i !== selected}
          tabIndex={0}
          className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]"
        >
          <div className="rounded-[var(--radius-lg)] bg-deep p-6 text-white sm:p-8">
            <p className="label-mono text-meniscus-300">{d.family}</p>
            <h3 className="mt-2 font-display text-d3 text-white">{d.name}</h3>
            <p className="measure mt-3 text-lead text-ink-100">{d.overview}</p>

            <dl className="mt-6 grid gap-x-8 gap-y-5 border-t border-white/15 pt-5 sm:grid-cols-2">
              <div>
                <dt className="label-mono text-ink-200">{d.claim.label}</dt>
                <dd className="mt-1.5 font-display text-h1 text-white">{d.claim.value}</dd>
              </div>
              <div>
                <dt className="label-mono text-ink-200">Listed methods</dt>
                <dd className="mt-1.5 font-display text-h1 tabular-nums text-white">{d.methodCount}</dd>
              </div>
            </dl>

            <p className="label-mono mt-6 text-ink-200">Capability groups</p>
            <ul className="mt-2 grid gap-x-6 sm:grid-cols-2">
              {d.groups.map((g) => (
                <li key={g.anchor} className="border-b border-white/10">
                  <Link
                    href={`/research/${d.slug}#${g.anchor}`}
                    className="group flex min-h-11 items-center justify-between gap-3 py-2 text-small text-white transition-colors duration-150 hover:text-meniscus-200"
                  >
                    {g.title}
                    <ArrowRight aria-hidden className="h-4 w-4 shrink-0 text-meniscus-300" />
                  </Link>
                </li>
              ))}
            </ul>

            <div data-theme="deep" className="mt-7 flex flex-wrap gap-3">
              <ActionLink href={`/research/${d.slug}`} variant="solid" tone="deep" size="compact">
                {d.name} in detail
              </ActionLink>
              <ActionLink
                href={enquiryHref({ division: d.slug })}
                variant="outline"
                tone="deep"
                size="compact"
              >
                Discuss a study
              </ActionLink>
            </div>
          </div>

          <div className="flex flex-col gap-5">
            <div className="rounded-[var(--radius-lg)] border border-[var(--rule)] bg-canvas-raised p-6">
              <p className="label-mono text-neutral-600">Shared with every division</p>
              <ul className="mt-3 space-y-4">
                {foundations.map((f) => (
                  <li key={f.id} className="flex gap-3">
                    <span aria-hidden className="mt-2 h-2.5 w-2.5 shrink-0 rounded-full bg-meniscus-500" />
                    <span>
                      <span className="block text-small font-medium text-ink-950">{f.title}</span>
                      <span className="mt-0.5 block text-small leading-snug text-neutral-600">{f.body}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            {d.alongside.length ? (
              <div className="rounded-[var(--radius-lg)] border border-[var(--rule)] bg-canvas-raised p-6">
                <p className="label-mono text-neutral-600">Often runs in parallel with</p>
                <ul className="mt-2 flex flex-wrap gap-2">
                  {d.alongside.map((a) => (
                    <li key={a.slug}>
                      <Link
                        href={`/research/${a.slug}`}
                        className="inline-flex min-h-10 items-center rounded-[var(--radius-control)] border border-[var(--rule)] px-3 text-small text-ink-900 transition-colors duration-150 hover:border-meniscus-500 hover:text-meniscus-600"
                      >
                        {a.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>
        </div>
      ))}

      {/* Plain links to every division: the route that needs no script. */}
      <nav aria-label="All divisions" className="mt-6 flex flex-wrap items-baseline gap-x-5 gap-y-2 text-small">
        <span className="label-mono text-neutral-600">All divisions</span>
        {divisions.map((d) => (
          <Link
            key={d.slug}
            href={`/research/${d.slug}`}
            className="text-ink-800 underline decoration-ink-900/20 underline-offset-[5px] transition-colors duration-150 hover:text-meniscus-600 hover:decoration-meniscus-500"
          >
            {d.name}
          </Link>
        ))}
      </nav>
    </div>
  );
}
