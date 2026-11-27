"use client";

import { usePathname } from "next/navigation";

/**
 * Pages that end with their own ask, and so must not get the site-wide one
 * as well: the homepage closes with a contextual enquiry, and the contact
 * page *is* the destination the closing band points at.
 */
const OWN_ASK = new Set(["/", "/contact"]);

export function ClosingCtaGate({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  return OWN_ASK.has(pathname) ? null : <>{children}</>;
}
