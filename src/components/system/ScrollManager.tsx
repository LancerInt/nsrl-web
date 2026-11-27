"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

import { useReveal } from "@/hooks/useReveal";

/**
 * Mark the element a link was aimed at. CSS `:target` would do this, but it
 * is only updated by real navigations — a client-side route change with a
 * hash leaves it pointing at nothing — so the marker is an attribute set
 * here, styled in globals.css.
 */
function markArrival() {
  let id = window.location.hash.slice(1);
  try {
    id = decodeURIComponent(id);
  } catch {
    // A malformed escape: use the raw fragment.
  }
  document.querySelectorAll("[data-arrived]").forEach((el) => el.removeAttribute("data-arrived"));
  if (id) document.getElementById(id)?.setAttribute("data-arrived", "");
}

/* Scroll positions, per URL, for Back and Forward. sessionStorage so they
   also survive a reload in the middle of a history stack. */
const KEY = "nsrl:scroll:";
const urlKey = () => KEY + window.location.pathname + window.location.search;

function savePosition() {
  try {
    sessionStorage.setItem(urlKey(), String(Math.round(window.scrollY)));
  } catch {
    // Storage unavailable (private mode, blocked): fall back to the top.
  }
}

function savedPosition(): number | null {
  try {
    const raw = sessionStorage.getItem(urlKey());
    return raw === null ? null : Number(raw);
  } catch {
    return null;
  }
}

/** Instant, never smooth: a restored position is a place, not a journey. */
function restore(top: number) {
  // Two frames: the first lets the committed page lay out, the second lets
  // any state restored from the URL (the research query) render its rows.
  return requestAnimationFrame(() =>
    requestAnimationFrame(() => window.scrollTo({ top, behavior: "instant" })),
  );
}

/**
 * Owns scroll housekeeping for the site on top of the browser's native scroll:
 * the reveal observer, return-to-top on a forward navigation, exact restore
 * on Back and Forward, and the arrival marker for hash links.
 *
 * Native scroll is a deliberate choice — a laboratory's site should scroll the
 * way the visitor's machine scrolls. Anchor offset under the fixed header is
 * handled in CSS with `scroll-margin-top`, not by intercepting clicks.
 *
 * This used to call `scrollTo(0, 0)` on *every* pathname change, history
 * traversal included, so returning from a division to the research
 * directory dropped the reader at the top of the page instead of the row
 * they had left — measured at 1625px before, 0 after.
 *
 * GSAP and ScrollTrigger were registered here and refreshed after every
 * route change, but nothing on the site created a ScrollTrigger. Removing
 * them takes the library out of every page's bundle.
 */
export function ScrollManager({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const firstRun = useRef(true);
  const traversing = useRef(false);
  useReveal();

  /*
   * Back/Forward restoration is done here rather than left to the browser.
   *
   * Left to the browser, Back landed ~265px from where the reader had been,
   * and travelled there: the browser records the outgoing position only
   * after the router has already swapped in the next page, so the value it
   * keeps has been shifted by scroll anchoring, and `scroll-behavior:
   * smooth` on <html> then animates the restore. Saving at the moment a
   * link is followed, and restoring instantly once the route commits,
   * returns the reader to exactly the row they left.
   */
  useEffect(() => {
    window.history.scrollRestoration = "manual";

    let lastClick = 0;
    let frame = 0;
    const onScroll = () => {
      // Ignore the scroll events of an in-flight navigation; the click
      // already recorded the position that matters.
      if (frame || performance.now() - lastClick < 1000) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        savePosition();
      });
    };
    const onClick = (event: MouseEvent) => {
      if ((event.target as Element | null)?.closest?.("a[href]")) {
        savePosition();
        lastClick = performance.now();
      }
    };
    const onPop = () => {
      traversing.current = true;
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("click", onClick, true);
    window.addEventListener("popstate", onPop);
    window.addEventListener("hashchange", markArrival);
    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("popstate", onPop);
      window.removeEventListener("hashchange", markArrival);
    };
  }, []);

  useEffect(() => {
    let frame = 0;

    if (firstRun.current) {
      // The initial load. A deep link with a hash is placed by the browser;
      // a reload or a Back into the site from elsewhere gets its position.
      firstRun.current = false;
      markArrival();
      const nav = performance.getEntriesByType("navigation")[0] as
        | PerformanceNavigationTiming
        | undefined;
      const top = savedPosition();
      if (!window.location.hash && top !== null && (nav?.type === "reload" || nav?.type === "back_forward")) {
        frame = restore(top);
      }
    } else if (traversing.current) {
      traversing.current = false;
      frame = restore(savedPosition() ?? 0);
    } else if (window.location.hash) {
      // Cross-page hash link: the new page has committed but not necessarily
      // settled, so measure on the next frame. `scroll-margin-top` on the
      // target keeps it clear of the fixed header.
      frame = requestAnimationFrame(() => {
        const raw = window.location.hash.slice(1);
        let id = raw;
        try {
          id = decodeURIComponent(raw);
        } catch {
          id = raw;
        }
        document.getElementById(id)?.scrollIntoView();
        markArrival();
      });
    } else {
      window.scrollTo(0, 0);
    }

    return () => {
      if (frame) cancelAnimationFrame(frame);
    };
  }, [pathname]);

  return <>{children}</>;
}
