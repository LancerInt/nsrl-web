/**
 * Accreditations, approvals and recognitions.
 *
 * ── Empty on purpose ───────────────────────────────────────────────────
 *
 * This register held four records — OECD GLP (NGCMA), NABL ISO/IEC 17025,
 * SIRO/DSIR and CIBRC — and an acceptance record (US FDA, EMA, and agencies
 * in six countries). Every one of them was extracted from the reference site
 * (brfchennai.com), and every linked certificate was a Bioscience Research
 * Foundation document naming BRF, not NSRL, as the holder. They were removed
 * on 27 Nov 2026 at the client's instruction: no BRF document or data may
 * appear on this site.
 *
 * Nothing is lost structurally. Every section that renders credentials —
 * the homepage evidence band, Downloads, the division credential strip, the
 * research matrix, About — hides itself while this array is empty and
 * reappears when NSRL's own records are entered here.
 *
 * ── Adding a record ────────────────────────────────────────────────────
 *
 * Enter only a credential NSRL itself holds, with `certificateUrl` pointing
 * at NSRL's own copy of the certificate (ideally served from this site), and
 * set `preview` only after the document has been opened and confirmed to
 * name NSRL as the holder.
 */

export type Accreditation = {
  id: string;
  abbr: string;
  name: string;
  issuer: string;
  /**
   * The published standard the accreditation is assessed against, in the
   * short form a reviewer would search for (e.g. "ISO/IEC 17025:2017").
   */
  standard?: string;
  scope: string;
  /** Grouping used by the downloads page and the accreditation wall. */
  category: "Good Laboratory Practice" | "Testing & calibration" | "Sector approval";
  certificateUrl?: string;
  /**
   * A thumbnail of the linked certificate's first page, rendered from the
   * document itself and served locally. A preview is a stronger assertion
   * than a link — a reader takes the image as the certificate — so set it
   * only once the document is confirmed to be NSRL's and to be the
   * credential this record describes.
   */
  preview?: { src: string; width: number; height: number };
};

export const accreditations: Accreditation[] = [];

// Serving one accreditation's certificate under another's name is the single
// failure that would read as fabrication on a page whose whole premise is
// verifiable evidence. Fail the build rather than ship it.
const certificateUrls = accreditations
  .map((a) => a.certificateUrl)
  .filter((url): url is string => Boolean(url));
if (new Set(certificateUrls).size !== certificateUrls.length) {
  throw new Error(
    "Two accreditations share a certificate URL. Each certificate must be its own document.",
  );
}

// The reference organisation's documents lived on Google Drive. Refuse the
// build if one is ever pasted back in; NSRL's certificates should be served
// from this site.
if (certificateUrls.some((url) => /drive\.google\.com/.test(url))) {
  throw new Error(
    "A certificate URL points at Google Drive. Serve NSRL's own certificate from /public instead.",
  );
}

export function getAccreditation(id: string) {
  return accreditations.find((a) => a.id === id);
}

/**
 * Regulatory authorities that have accepted study reports issued by NSRL.
 * Empty until NSRL supplies its own record — see the note at the top.
 */
export const acceptingAuthorities: string[] = [];

/** Countries whose regulatory agencies have accepted NSRL's reports. Empty — see above. */
export const acceptingCountries: string[] = [];
