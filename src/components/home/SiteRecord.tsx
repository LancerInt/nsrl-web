import { capacityStats } from "@/content/organisation";
import { acceptingAuthorities, acceptingCountries } from "@/content/accreditations";
import { facilityShowcase, images } from "@/content/imagery";
import { formatCount } from "@/lib/utils";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { ActionLink } from "@/components/ui/ActionLink";
import { Plate } from "@/components/visuals/Plate";
import { ConceptualLabel } from "@/components/visuals/ConceptualLabel";

/**
 * The laboratory on the record: what is measured about the Salem site, and
 * who has accepted its reports.
 *
 * The evidence here is the figures and the acceptance record, set first and
 * large. The artwork comes after them, smaller, and is labelled once for the
 * set as conceptual — this is the section that names the site, which is
 * exactly why its pictures must not be read as photographs of it.
 * ASSET_MANIFEST.csv marks all three slots REAL PHOTO NEEDED; when verified
 * photographs arrive as `kind: "photograph"`, the label goes with them.
 *
 * The figures and the acceptance record are both empty at present — what
 * was here belonged to the reference organisation — and each block hides
 * itself until NSRL's own are entered in the content layer.
 */
export function SiteRecord() {
  return (
    <section data-theme="deep" aria-labelledby="site-record" className="bg-deep text-white">
      <div className="shell py-[var(--section-y)]">
        <div className="grid gap-x-14 gap-y-5 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] lg:items-end">
          <div>
            <Eyebrow tone="deep">On the record</Eyebrow>
            <h2 id="site-record" className="mt-4 max-w-[20ch] font-display text-d2 text-white">
              One site in Salem, Tamil Nadu.
            </h2>
          </div>
          <p className="max-w-[44ch] text-small text-ink-100">
            Every division works at the same address, which is what lets a study involve several
            of them without changing custodian.
          </p>
        </div>

        {capacityStats.length ? (
        <dl className="mt-10 grid grid-cols-2 gap-x-8 gap-y-7 border-y border-white/15 py-8 lg:grid-cols-4">
          {capacityStats.map((stat) => (
            <div key={stat.label}>
              <dt className="label-mono text-ink-200">{stat.label}</dt>
              <dd className="mt-2">
                <span className="block font-display text-d3 leading-none text-white">
                  {formatCount(stat.value)}
                  {stat.suffix ?? ""}
                </span>
                <span className="mt-2 block text-micro text-ink-200">{stat.caption}</span>
              </dd>
            </div>
          ))}
        </dl>
        ) : null}

        {acceptingAuthorities.length ? (
        <div className="grid gap-x-14 gap-y-6 border-b border-white/15 py-8 md:grid-cols-2">
          <div>
            <h3 className="label-mono text-ink-200">Study reports accepted by</h3>
            <p className="mt-3 font-display text-h1 text-white">{acceptingAuthorities.join(" · ")}</p>
          </div>
          <div>
            <h3 className="label-mono text-ink-200">Reports accepted by agencies in</h3>
            <p className="mt-3 text-lead text-white">{acceptingCountries.join(" · ")}</p>
          </div>
        </div>
        ) : null}

        <ul className="mt-10 grid gap-x-5 border-t border-white/15 pt-10 gap-y-6 md:grid-cols-3">
          {facilityShowcase.map((frame) => {
            const image = images[frame.image];
            return (
              <li key={frame.title}>
                <figure>
                  <Plate image={image} ratio="landscape" sizes="(min-width: 768px) 31vw, 100vw" tone="deep" />
                  <figcaption className="mt-3">
                    <span className="block font-display text-h3 text-white">{frame.title}</span>
                    <span className="mt-1 block text-small leading-snug text-ink-100">{frame.caption}</span>
                  </figcaption>
                </figure>
              </li>
            );
          })}
        </ul>

        <ConceptualLabel tone="deep" className="mt-5">
          All three are conceptual illustrations — not photographs of NSRL premises or equipment.
        </ConceptualLabel>

        <div className="mt-8">
          <ActionLink href="/facilities" variant="outline" tone="deep">
            Walk the facility
          </ActionLink>
        </div>
      </div>
    </section>
  );
}
