"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";

// Pages that show live numbers and lists. Editing pages are left alone so nothing moves while someone types.
const LIVE = new Set(["/admin", "/admin/newsletter", "/admin/registrations", "/admin/inbox", "/admin/testimonies", "/admin/activity"]);

/**
 * Re-loads the page's data every `seconds` while the tab is open and visible,
 * and straight away when you come back to the tab. Nothing on screen is cleared.
 */
export function AutoRefresh({ seconds = 20 }: { seconds?: number }) {
  const router = useRouter();
  const pathname = usePathname();
  const live = LIVE.has(pathname);
  useEffect(() => {
    if (!live) return;
    const tick = () => {
      if (document.visibilityState === "visible") router.refresh();
    };
    const timer = setInterval(tick, seconds * 1000);
    document.addEventListener("visibilitychange", tick);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [router, seconds, live]);
  return null;
}
