import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import { accreditations, acceptingAuthorities } from "@/content/accreditations";
import { Eyebrow } from "@/components/ui/Eyebrow";

/**
 * Verified evidence, directly under the hero.
 *
 * For a regulated laboratory the credentials *are* the proposition, so the
 * second thing on the page is the register itself — and, where one exists,
 * the document. Only the OECD GLP record carries a `preview`: it is the one
 * certificate whose linked file has been opened and confirmed to be the
 * credential named (see `accreditations.ts`). The other three are listed with
 * their issuer and a link, and no frame, because a thumbnail is a stronger
 * assertion than a link and has not been earned for them yet.
 *
 * No certification body's mark is reproduced; none was supplied.
 */
export function VerifiedEvidence() {
  /* No register, no section. The records that were here were the reference
     organisation's (see content/accreditations.ts); this band returns when
     NSRL's own are entered. */
  if (!accreditations.length) return null;
  const lead = accreditations.find((a) => a.preview && a.certificateUrl);

  return (
    <section aria-labelledby="verified" className="border-b border-[var(--rule)] bg-canvas">
      <div className="shell py-[var(--section-y)]">
        <div className="grid gap-x-14 gap-y-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
          <div>
            <Eyebrow>Verified evidence</Eyebrow>
            <h2 id="verified" className="mt-4 max-w-[18ch] font-display text-d2 text-ink-950">
              Accredited, with the certificates on file.
            </h2>
            <p className="mt-4 max-w-[44ch] text-small text-neutral-600">
              Each credential names the body that issued it.
              {acceptingAuthorities.length
                ? ` Study reports issued by the laboratory have been accepted by the ${acceptingAuthorities.join(" and the ")}.`
                : null}
            </p>

            {lead?.preview ? (
              <figure className="mt-8">
                <a
                  href={lead.certificateUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group block max-w-[26rem] rounded-[var(--radius-card)] border border-[var(--rule)] bg-canvas-raised p-2.5 shadow-[var(--shadow-md)] transition-[border-color,box-shadow] duration-200 hover:border-meniscus-500/50 hover:shadow-[var(--shadow-lg)]"
                >
                  <Image
                    src={lead.preview.src}
                    alt={`Page one of the ${lead.abbr} certificate issued by ${lead.issuer}`}
                    width={lead.preview.width}
                    height={lead.preview.height}
                    sizes="(min-width: 1024px) 26rem, 90vw"
                    className="w-full rounded-[var(--radius-control)] border border-[var(--rule)]"
                  />
                  <span className="flex items-center justify-between gap-3 px-1.5 pb-0.5 pt-3">
                    <span className="text-small font-medium text-ink-950">
                      {lead.abbr} certificate
                    </span>
                    <span className="inline-flex items-center gap-1 text-micro font-medium text-meniscus-600">
                      Open document
                      <ArrowUpRight aria-hidden className="h-3.5 w-3.5" />
                    </span>
                  </span>
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
                <figcaption className="mt-2.5 text-micro text-neutral-600">
                  Page one of the published certificate.
                </figcaption>
              </figure>
            ) : null}
          </div>

          <div>
            <div className="flex items-baseline justify-between gap-4 border-b border-[var(--rule-strong)] pb-3">
              <h3 className="label-mono text-neutral-600">Accredited, certified and recognised by</h3>
              <Link
                href="/downloads"
                className="shrink-0 whitespace-nowrap text-small font-medium text-meniscus-600 underline decoration-meniscus-500/35 underline-offset-[5px] transition-colors duration-200 hover:decoration-meniscus-500"
              >
                All documents
              </Link>
            </div>

            <ul>
              {accreditations.map((record) => (
                <li key={record.id} className="border-b border-[var(--rule)]">
                  <div className="grid gap-x-6 gap-y-2 py-5 sm:grid-cols-[9rem_minmax(0,1fr)_auto] sm:items-baseline">
                    <span className="font-display text-h2 text-ink-950">{record.abbr}</span>
                    <span>
                      <span className="block text-small font-medium text-ink-900">
                        {record.standard ?? record.name}
                      </span>
                      <span className="mt-0.5 block text-micro text-neutral-600">{record.issuer}</span>
                    </span>
                    {record.certificateUrl ? (
                      <a
                        href={record.certificateUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-10 items-center gap-1.5 justify-self-start rounded-[var(--radius-control)] text-small font-medium text-meniscus-600 underline decoration-meniscus-500/35 underline-offset-[5px] transition-colors duration-200 hover:decoration-meniscus-500 sm:justify-self-end"
                      >
                        Certificate
                        <ArrowUpRight aria-hidden className="h-4 w-4" />
                        <span className="sr-only">for {record.name} (opens in a new tab)</span>
                      </a>
                    ) : (
                      <span className="text-micro text-neutral-600">Not published</span>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
