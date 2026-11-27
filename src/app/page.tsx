import type { Metadata } from "next";

import { site } from "@/content/site";
import { disciplines } from "@/content/disciplines";
import { industries } from "@/content/industries";
import { sharedFoundations } from "@/content/organisation";
import { divisionOptions, sectorOptions } from "@/content/enquiry-options";
import { pageMetadata } from "@/lib/seo";
import { capabilityAnchor, numberWord } from "@/lib/utils";
import { methodCount } from "@/components/research/variation";
import { HomeHero } from "@/components/home/HomeHero";
import { VerifiedEvidence } from "@/components/home/VerifiedEvidence";
import { SectorGrid, type SectorCard } from "@/components/home/SectorGrid";
import { CapabilityExplorer, type ExplorerDivision } from "@/components/home/CapabilityExplorer";
import { SiteRecord } from "@/components/home/SiteRecord";
import { HomeEnquiry } from "@/components/home/HomeEnquiry";
import { Eyebrow } from "@/components/ui/Eyebrow";

export const metadata: Metadata = pageMetadata({
  title: `${site.name} — Complete Preclinical Research, Start to Finish`,
  description:
    "NSRL is a one-stop preclinical contract research organisation with seven scientific divisions under one quality system, serving the agrochemical, industrial chemical and food and feed additive sectors.",
  path: "/",
});

/*
 * Server-side projections. The content modules carry long-form copy,
 * capability trees and SEO strings these sections never read; narrowing each
 * record here keeps them out of the explorer's client bundle.
 */
const sectorCards: SectorCard[] = industries.map((industry) => ({
  slug: industry.slug,
  index: industry.index,
  name: industry.name,
  promise: industry.promise,
  summary: industry.summary,
  frameworks: industry.frameworks.slice(0, 4),
}));

const explorerDivisions: ExplorerDivision[] = disciplines.map((d) => ({
  slug: d.slug,
  name: d.name,
  shortName: d.shortName ?? d.name,
  family: d.family,
  overview: d.overview,
  claim: { value: d.claim.value, label: d.claim.unit ?? "Key capability" },
  methodCount: methodCount(d),
  groups: d.capabilities.slice(0, 4).map((g) => ({ title: g.title, anchor: capabilityAnchor(g.title) })),
  alongside: d.adjacent
    .map((slug) => disciplines.find((x) => x.slug === slug))
    .filter((x): x is (typeof disciplines)[number] => Boolean(x))
    .map((x) => ({ slug: x.slug, name: x.name })),
}));

/**
 * The page answers a sponsor's questions in the order they ask them:
 *
 *   hero               what the laboratory does, and its recorded scale
 *   verified evidence  the certificates themselves — hidden until NSRL's own
 *                      are on file (the reference organisation's were removed)
 *   sectors            does it work in my regulatory world
 *   capability         which divisions, and what they share (one explorer;
 *                      this replaces two sections that both listed all seven)
 *   on the record      the site; its figures and acceptance record show once
 *                      NSRL supplies its own
 *   enquiry            start, with the sector and division carried over
 */
export default function HomePage() {
  return (
    <>
      <HomeHero />
      <VerifiedEvidence />
      <SectorGrid sectors={sectorCards} />

      <section aria-labelledby="capability" className="bg-canvas-sunken py-[var(--section-y)]">
        <div className="shell">
          <div className="grid gap-x-14 gap-y-5 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] lg:items-end">
            <div>
              <Eyebrow>Integrated capability</Eyebrow>
              <h2 id="capability" className="mt-4 max-w-[20ch] font-display text-d2 text-ink-950">
                {numberWord(disciplines.length, { capitalise: true })} divisions on one shared
                foundation.
              </h2>
            </div>
            <p className="max-w-[46ch] text-small text-neutral-600">
              Most programmes are assembled from several vendors, and every boundary re-ships
              material and re-validates methods. Here every division works to one quality system,
              one sample record and one archive. Choose a division to see what it does and what it
              shares.
            </p>
          </div>
          <div className="mt-9">
            <CapabilityExplorer divisions={explorerDivisions} foundations={[...sharedFoundations]} />
          </div>
        </div>
      </section>

      <SiteRecord />
      <HomeEnquiry sectors={sectorOptions} divisions={divisionOptions} />
    </>
  );
}
