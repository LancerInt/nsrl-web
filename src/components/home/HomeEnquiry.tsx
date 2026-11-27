import { contact } from "@/content/site";
import type { EnquiryOption } from "@/lib/enquiry";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { buttonClasses } from "@/components/ui/ActionLink";

/**
 * The homepage's closing ask, with context.
 *
 * Instead of a generic "request a proposal", the visitor says which sector
 * and — if they know — which division, and arrives at the enquiry form with
 * both already filled in. It is a plain GET form to /contact: no script is
 * involved, so it works with the bundle blocked, and the contact page reads
 * the same `sector` and `division` parameters every other link uses.
 *
 * It takes the place of the site-wide closing band on this page (see
 * `ClosingCtaGate`), so the homepage still ends with exactly one ask.
 */
export function HomeEnquiry({
  sectors,
  divisions,
}: {
  sectors: EnquiryOption[];
  divisions: EnquiryOption[];
}) {
  return (
    <section aria-labelledby="home-enquiry" className="border-t border-[var(--rule)] bg-canvas-sunken">
      <div className="shell py-[var(--section-y)]">
        <div className="grid gap-x-14 gap-y-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
          <div>
            <Eyebrow>Start an enquiry</Eyebrow>
            <h2 id="home-enquiry" className="mt-4 max-w-[16ch] font-display text-d2 text-ink-950">
              Tell us what has to be registered.
            </h2>
            <p className="mt-4 max-w-[42ch] text-small text-neutral-600">
              Choose the sector, and the division if you know it. The enquiry form opens with both
              filled in, so a study director reads your question in context.
            </p>
            <p className="mt-6 text-small text-neutral-600">
              Prefer to talk?{" "}
              <a
                href={`tel:${contact.phoneHref}`}
                className="font-medium text-ink-950 underline decoration-ink-900/25 underline-offset-[5px] transition-colors duration-200 hover:text-meniscus-600 hover:decoration-meniscus-500"
              >
                {contact.phoneDisplay}
              </a>
            </p>
          </div>

          <form
            action="/contact#enquiry"
            method="get"
            className="rounded-[var(--radius-card)] border border-[var(--rule)] bg-canvas-raised p-[clamp(1.25rem,3vw,2rem)] shadow-[var(--shadow-sm)]"
          >
            <ChoiceGroup legend="Sector" name="sector" options={sectors} />
            <ChoiceGroup
              legend="Division"
              name="division"
              options={divisions}
              optional
              className="mt-6"
            />
            <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-3 border-t border-[var(--rule)] pt-6">
              <button type="submit" className={buttonClasses()}>
                Continue to the enquiry form
              </button>
              <span className="text-micro text-neutral-600">Nothing is sent from this step.</span>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}

/** A row of radio chips. Native radios, so arrow keys and touch just work. */
function ChoiceGroup({
  legend,
  name,
  options,
  optional,
  className,
}: {
  legend: string;
  name: string;
  options: EnquiryOption[];
  optional?: boolean;
  className?: string;
}) {
  const all = [{ value: "", label: "Not sure yet" }, ...options];
  return (
    <fieldset className={className}>
      <legend className="label-form text-ink-900">
        {legend}
        {optional ? <span className="ml-1.5 font-normal text-neutral-550">(optional)</span> : null}
      </legend>
      <div className="mt-3 flex flex-wrap gap-2">
        {all.map((option) => (
          <label key={option.value || "none"} className="relative">
            <input
              type="radio"
              name={name}
              value={option.value}
              defaultChecked={option.value === ""}
              className="peer absolute inset-0 cursor-pointer appearance-none rounded-[var(--radius-control)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-meniscus-500"
            />
            <span className="pointer-events-none inline-flex min-h-10 items-center rounded-[var(--radius-control)] border border-[var(--rule-strong)] bg-canvas px-3.5 text-small text-ink-800 transition-colors duration-150 peer-hover:border-meniscus-500 peer-checked:border-ink-900 peer-checked:bg-ink-900 peer-checked:text-white">
              {option.label}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
