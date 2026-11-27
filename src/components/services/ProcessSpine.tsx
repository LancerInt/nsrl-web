import { studyLifecycle } from "@/content/organisation";
import { Section } from "@/components/ui/Section";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { ActionLink } from "@/components/ui/ActionLink";

/**
 * The seven stages of a study, set in three phases.
 *
 * Seven tiles in a three-column grid always leave one alone on the last row,
 * and an orphaned "Archive" tile read as a stage that had been forgotten
 * rather than the one that lasts ten years. Grouping by phase — before,
 * during, after — gives the seven a shape of their own (3 · 2 · 2) and tells
 * the reader something the flat grid did not: where the sponsor's work ends
 * and the laboratory's begins.
 *
 * Each phase is a column at `lg`, with its stages as a numbered list down a
 * single rule. Below `lg` the phases stack in the same order, so the reading
 * order is identical at every width and nothing is ever orphaned.
 */
export function ProcessSpine() {
  const phases = Array.from(new Set(studyLifecycle.map((stage) => stage.phase)));

  return (
    <Section tone="sunken">
      <div className="py-[var(--section-y)]">
        <div className="grid gap-x-16 gap-y-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
          <div data-reveal>
            <Eyebrow>The working method</Eyebrow>
            <h2 className="mt-5 font-display text-d2 text-ink-950">
              What happens between your first call and your report.
            </h2>
          </div>
          <div data-reveal className="lg:pt-3">
            <p className="text-lead text-neutral-600">
              We start from the authority that will read the dossier, not from a study list.
              Divisions run in parallel wherever the science allows, and the record stays unbroken
              from receipt through to the tenth year of archival.
            </p>
            <ActionLink href="/about#quality-system" variant="text" className="mt-5">
              How the quality system governs it
            </ActionLink>
          </div>
        </div>

        <div className="mt-12 grid gap-x-8 gap-y-10 lg:grid-cols-3">
          {phases.map((phase) => {
            const stages = studyLifecycle.filter((stage) => stage.phase === phase);
            return (
              <section key={phase} aria-label={phase} className="rounded-[var(--radius-card)] border border-[var(--rule)] bg-canvas-raised p-6 shadow-[var(--shadow-sm)]">
                <h3 className="flex items-baseline justify-between gap-4 border-b border-[var(--rule)] pb-3">
                  <span className="label-mono text-meniscus-600">{phase}</span>
                  <span className="label-mono tabular-nums text-neutral-550">
                    {stages[0].index}–{stages[stages.length - 1].index}
                  </span>
                </h3>

                <ol className="mt-5 space-y-6">
                  {stages.map((stage, i) => (
                    <li key={stage.index} className="relative grid grid-cols-[2rem_minmax(0,1fr)] gap-x-4">
                      {/* The rule to the next stage in this phase — node to
                          node, so it never runs on past the last one. */}
                      {i < stages.length - 1 ? (
                        <span aria-hidden className="absolute -bottom-6 left-[0.9375rem] top-8 w-px bg-[var(--rule-strong)]" />
                      ) : null}
                      <span className="relative grid h-8 w-8 place-items-center rounded-full border border-[var(--rule-strong)] bg-canvas-raised font-mono text-[0.75rem] tabular-nums text-ink-800">
                        {stage.index}
                      </span>
                      <div>
                        <h4 className="font-display text-h2 text-ink-950">{stage.title}</h4>
                        <p className="mt-1.5 text-small text-neutral-600">{stage.body}</p>
                        {stage.detail ? (
                          <p className="mt-2 text-micro text-neutral-550">{stage.detail}</p>
                        ) : null}
                      </div>
                    </li>
                  ))}
                </ol>
              </section>
            );
          })}
        </div>
      </div>
    </Section>
  );
}
