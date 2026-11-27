import type { Metadata } from "next";
import Link from "next/link";
import { FileText } from "lucide-react";

import {
  accreditations,
  acceptingAuthorities,
  acceptingCountries,
} from "@/content/accreditations";
import { contact, site } from "@/content/site";
import { pageMetadata } from "@/lib/seo";
import { enquiryHref } from "@/lib/enquiry";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { DocumentList } from "@/components/downloads/DocumentList";

const hasDocuments = accreditations.length > 0;

export const metadata: Metadata = {
  ...pageMetadata({
    title: "Downloads — Certificates & Approvals",
    description:
      "NSRL's certificates and approvals, each with its issuing authority and scope.",
    path: "/downloads",
  }),
  /* Not indexed while it has nothing to list. The page stays reachable for
     inbound links but is out of the navigation and the sitemap. */
  ...(hasDocuments ? {} : { robots: { index: false, follow: true } }),
};

/**
 * Downloads, as a document page: a short heading, the documents, and one line
 * on what to do if the one you need is not here.
 *
 * Currently empty. The four records this page listed were the reference
 * organisation's certificates (Bioscience Research Foundation), removed on
 * 27 Nov 2026 — see `content/accreditations.ts`. The page renders the
 * documents again, unchanged, as soon as NSRL's own are entered there.
 */
export default function DownloadsPage() {
  return (
    <>
      <section className="border-b border-[var(--rule)] bg-canvas">
        <div className="shell pb-8 pt-[calc(var(--nav-h)+clamp(1.25rem,2.5vw,2rem))]">
          <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Downloads" }]} baseUrl={site.url} />
          <div className="mt-6 grid gap-x-12 gap-y-4 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-end">
            <div>
              <Eyebrow>Downloads</Eyebrow>
              <h1 className="mt-4 font-display text-d2 text-ink-950">Certificates and approvals.</h1>
            </div>
            {hasDocuments ? (
              <p className="max-w-[46ch] text-small text-neutral-600">
                Each document names the body that issued it and the scope it covers.
              </p>
            ) : null}
          </div>
        </div>
      </section>

      <section aria-label="Documents" className="bg-canvas">
        <div className="shell py-[var(--section-y-tight)]">
          {hasDocuments ? (
            <DocumentList />
          ) : (
            <div className="flex max-w-[44rem] items-start gap-4 rounded-[var(--radius-card)] border border-[var(--rule)] bg-canvas-raised p-6 shadow-[var(--shadow-sm)]">
              <FileText aria-hidden className="mt-1 h-5 w-5 shrink-0 text-neutral-550" />
              <div>
                <h2 className="font-display text-h2 text-ink-950">No documents are published here yet.</h2>
                <p className="mt-2 text-small text-neutral-600">
                  Certificates and approvals will be listed on this page once they are available.
                  If you need a document for a study now, ask and we will send it directly.
                </p>
              </div>
            </div>
          )}

          <div className="mt-8 grid gap-6 border-t border-[var(--rule)] pt-6 text-small md:grid-cols-2">
            {acceptingAuthorities.length ? (
              <p className="text-neutral-600">
                <span className="label-mono mr-2 text-neutral-550">Reports accepted by</span>
                {acceptingAuthorities.join(" · ")}
                {acceptingCountries.length ? `, and agencies in ${acceptingCountries.join(", ")}` : ""}.
              </p>
            ) : (
              <span />
            )}
            <p className="text-neutral-600 md:text-right">
              Need a certificate or scope document?{" "}
              <Link
                href={enquiryHref({ method: "Certificate or scope document request" })}
                className="font-medium text-meniscus-600 underline decoration-meniscus-500/35 underline-offset-[5px] transition-colors duration-200 hover:decoration-meniscus-500"
              >
                Ask for it
              </Link>{" "}
              or call{" "}
              <a href={`tel:${contact.phoneHref}`} className="font-medium text-ink-900 underline decoration-ink-900/25 underline-offset-[5px]">
                {contact.phoneDisplay}
              </a>
              .
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
