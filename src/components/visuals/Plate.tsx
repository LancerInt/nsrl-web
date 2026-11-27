import type { SiteImage } from "@/content/imagery";
import { cn } from "@/lib/utils";
import { SpecimenPlate } from "@/components/visuals/SpecimenPlate";

const RATIO = {
  landscape: "aspect-[16/10]",
  portrait: "aspect-[4/5]",
  wide: "aspect-[16/9]",
} as const;

/**
 * The one frame every piece of artwork on the site is mounted in.
 *
 * The visual direction is the cool-lit specimen set: navy ground, steel and
 * glass, a teal rim light. Twenty-six of the twenty-nine images share that
 * lighting already; what made them read as different sets was the framing —
 * five ratios, three radii, some with shadows, some with borders, some on
 * paper and some on navy. Here there are three ratios, one radius, one navy
 * ground (so a frame waiting on its image reads as a plate, not a hole), one
 * inner hairline and one soft foot, on every surface.
 */
export function Plate({
  image,
  ratio = "landscape",
  sizes,
  priority,
  tone = "light",
  className,
}: {
  image: SiteImage;
  ratio?: keyof typeof RATIO;
  sizes: string;
  priority?: boolean;
  /** The surface the plate sits on; only the outer edge changes. */
  tone?: "light" | "deep";
  className?: string;
}) {
  return (
    <div
      className={cn(
        "relative isolate overflow-hidden rounded-[var(--radius-lg)] bg-deep-raised",
        tone === "light" ? "shadow-[var(--shadow-md)]" : "ring-1 ring-white/10",
        RATIO[ratio],
        className,
      )}
    >
      <SpecimenPlate
        src={image.src}
        alt={image.alt}
        position={image.position}
        sizes={sizes}
        priority={priority}
      />
      {/* The shared foot and the inner hairline, identical on every plate. */}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 rounded-[inherit] bg-[linear-gradient(to_top,color-mix(in_oklab,var(--color-deep)_38%,transparent),transparent_38%)] shadow-[inset_0_0_0_1px_rgb(255_255_255/0.08)]"
      />
    </div>
  );
}
