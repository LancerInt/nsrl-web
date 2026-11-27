"use client";

import { useEffect, useId, useState } from "react";
import { Plus } from "lucide-react";

import { cn } from "@/lib/utils";

/**
 * Accessible disclosure used for capability lists.
 *
 * Uses a real <button> with aria-expanded/aria-controls and keeps the panel in
 * the DOM with `hidden`, so in-page search and assistive technology can reach
 * collapsed content.
 */
export function Disclosure({
  title,
  meta,
  defaultOpen = false,
  tone = "light",
  children,
  className,
  anchorId,
  actions,
}: {
  title: React.ReactNode;
  meta?: React.ReactNode;
  defaultOpen?: boolean;
  tone?: "light" | "deep";
  children: React.ReactNode;
  className?: string;
  /**
   * A stable `id` for the whole disclosure. When the URL hash names it —
   * a search result linking straight to this group — it opens itself, so
   * the reader lands on the methods rather than on a closed heading.
   */
  anchorId?: string;
  /** Rendered at the foot of the open panel. */
  actions?: React.ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const id = useId();
  const deep = tone === "deep";

  useEffect(() => {
    if (!anchorId) return;
    const sync = () => {
      if (decodeURIComponent(window.location.hash.slice(1)) === anchorId) setOpen(true);
    };
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, [anchorId]);

  return (
    <div
      id={anchorId}
      className={cn(
        "cap-target border-t",
        deep ? "border-white/12" : "border-[var(--rule)]",
        className,
      )}
    >
      <h3>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls={`${id}-panel`}
          id={`${id}-trigger`}
          className={cn(
            "group flex w-full items-center justify-between gap-6 py-6 text-left transition-colors duration-200",
            deep ? "hover:text-ink-700" : "hover:text-ink-700",
          )}
        >
          {/* min-w-0 so a long title wraps instead of forcing the row wider
              than the shell and shoving the toggle off the screen edge. */}
          <span className="flex min-w-0 flex-1 flex-wrap items-baseline gap-x-4 gap-y-1">
            <span className="font-display text-h2">{title}</span>
            {meta ? (
              <span
                className={cn(
                  "label-mono shrink-0",
                  deep ? "text-ink-200" : "text-neutral-600",
                )}
              >
                {meta}
              </span>
            ) : null}
          </span>

          <span
            aria-hidden
            className={cn(
              "grid h-10 w-10 shrink-0 place-items-center rounded-full border transition-[transform,border-color] duration-200 ease-[var(--ease-out-quart)]",
              deep
                ? "border-white/20 group-hover:border-meniscus-300"
                : "border-[var(--rule-strong)] group-hover:border-meniscus-500/60",
              open && "rotate-45",
            )}
          >
            <Plus className="h-4 w-4" />
          </span>
        </button>
      </h3>

      <div
        id={`${id}-panel`}
        role="region"
        aria-labelledby={`${id}-trigger`}
        hidden={!open}
        className="pb-8"
      >
        {children}
        {actions ? <div className="mt-6">{actions}</div> : null}
      </div>
    </div>
  );
}
