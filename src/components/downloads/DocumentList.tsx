import Image from "next/image";
import { ArrowUpRight, FileText } from "lucide-react";

import { accreditations, type Accreditation } from "@/content/accreditations";

/**
 * The documents, one card each.
 *
 * A preview is shown only where the record carries one — a render of page
 * one of the linked file, confirmed to be the credential named. The others
 * get a plain document plate that says no preview is available, rather than
 * a generic certificate picture that a reader would take for the real one.
 */
export function DocumentList() {
  return (
    <ul className="grid gap-5 md:grid-cols-2">
      {accreditations.map((record) => (
        <li key={record.id}>
          <DocumentCard record={record} />
        </li>
      ))}
    </ul>
  );
}

function DocumentCard({ record }: { record: Accreditation }) {
  const href = record.certificateUrl;

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-[var(--radius-card)] border border-[var(--rule)] bg-canvas-raised shadow-[var(--shadow-sm)] sm:flex-row">
      <div className="relative flex shrink-0 items-start justify-center border-b border-[var(--rule)] bg-canvas-sunken p-4 sm:w-[11.5rem] sm:border-b-0 sm:border-r">
        {record.preview ? (
          <Image
            src={record.preview.src}
            alt={`Page one of the ${record.abbr} certificate`}
            width={record.preview.width}
            height={record.preview.height}
            sizes="(min-width: 640px) 10rem, 60vw"
            className="w-full max-w-[16rem] rounded-[var(--radius-control)] border border-[var(--rule)] bg-white shadow-[var(--shadow-md)]"
          />
        ) : (
          <div className="flex aspect-[1.414/1] w-full max-w-[16rem] flex-col items-center justify-center gap-2 rounded-[var(--radius-control)] border border-dashed border-[var(--rule-strong)] bg-canvas-raised text-center">
            <FileText aria-hidden className="h-6 w-6 text-neutral-500" />
            <span className="px-3 text-micro leading-snug text-neutral-600">
              Preview not available
            </span>
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <p className="label-mono text-neutral-600">{record.category}</p>
        <h3 className="mt-2 font-display text-h1 text-ink-950">{record.abbr}</h3>
        <p className="mt-1 text-small font-medium text-ink-900">{record.standard ?? record.name}</p>

        <dl className="mt-4 space-y-3 text-small">
          <div>
            <dt className="label-mono text-neutral-550">Issued by</dt>
            <dd className="mt-0.5 text-ink-800">{record.issuer}</dd>
          </div>
          <div>
            <dt className="label-mono text-neutral-550">Scope</dt>
            <dd className="mt-0.5 leading-snug text-neutral-600">{record.scope}</dd>
          </div>
        </dl>

        <div className="mt-auto pt-5">
          {href ? (
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-10 items-center gap-1.5 text-[0.9375rem] font-medium text-meniscus-600 underline decoration-meniscus-500/35 underline-offset-[5px] transition-colors duration-200 hover:decoration-meniscus-500"
            >
              Open certificate
              <ArrowUpRight aria-hidden className="h-4 w-4" />
              <span className="sr-only">for {record.name} (opens in a new tab)</span>
            </a>
          ) : (
            <span className="text-small text-neutral-600">Certificate not published</span>
          )}
          {href ? (
            <p className="mt-1 text-micro text-neutral-600">Hosted externally · opens in a new tab</p>
          ) : null}
        </div>
      </div>
    </article>
  );
}
