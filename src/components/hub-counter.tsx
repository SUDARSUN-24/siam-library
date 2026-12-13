"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/**
 * Visit counter for the owner's private site hub (site-hub.baan-saffron.workers.dev): one beacon
 * per page view, daily totals only. No cookies, no IP addresses, nothing typed. Runs only on the
 * live site, never on staff pages, in automated browsers (tests) or with Global Privacy Control.
 * The hub address is allowed in connect-src in src/proxy.ts.
 */
const HUB = "https://site-hub.baan-saffron.workers.dev/api/hit";
const HOST = "siam-library.vercel.app";
const SITE = "library";

export function HubCounter() {
  const pathname = usePathname();
  useEffect(() => {
    try {
      const nav = navigator as Navigator & { globalPrivacyControl?: boolean };
      if (location.hostname !== HOST || /^\/admin(\/|$)/.test(pathname)) return;
      if (nav.webdriver || nav.globalPrivacyControl || localStorage.getItem("hub-ignore")) return;
      const day = new Date(Date.now() + 252e5).toISOString().slice(0, 10);
      const seenKey = `hub-seen-${SITE}`;
      const visitKey = `hub-visit-${SITE}`;
      const seen = localStorage.getItem(seenKey);
      const first = !sessionStorage.getItem(visitKey);
      sessionStorage.setItem(visitKey, "1");
      if (seen !== day) localStorage.setItem(seenKey, day);
      nav.sendBeacon(
        HUB,
        JSON.stringify({
          s: SITE,
          p: pathname,
          r: first ? document.referrer : "",
          v: first ? 1 : 0,
          u: seen !== day ? 1 : 0,
          n: seen ? 0 : 1,
          m: matchMedia("(pointer: coarse)").matches ? 1 : 0,
        }),
      );
    } catch {
      /* never get in the way of the page */
    }
  }, [pathname]);
  return null;
}
