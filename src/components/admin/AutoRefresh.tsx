"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

/**
 * Re-loads the page's data every `seconds` while the tab is open and visible,
 * and straight away when you come back to the tab. Nothing on screen is cleared.
 */
export function AutoRefresh({ seconds = 20 }: { seconds?: number }) {
  const router = useRouter();
  useEffect(() => {
    const tick = () => {
      if (document.visibilityState === "visible") router.refresh();
    };
    const timer = setInterval(tick, seconds * 1000);
    document.addEventListener("visibilitychange", tick);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [router, seconds]);
  return null;
}
