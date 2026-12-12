"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { CONSENT_CHANGE_EVENT, isStaffBrowser, readConsent } from "@/lib/analytics/client";
import { isPrivatePath } from "@/lib/analytics/private-paths";
import { isMetaPixelLoaded, startMetaPixel, stopMetaPixel } from "@/lib/meta-pixel/client";
import { isMetaExcludedPath, metaPixelAllowed } from "@/lib/meta-pixel/events";

/**
 * Starts the Meta Pixel on every public page (opt-out model): straight away for a visitor who has
 * not made a cookie choice, and for one who allowed Marketing. Rejecting, or turning Marketing off
 * in Manage preferences, stops all sending at once and keeps it off on later visits.
 *
 * Customer-account and sign-in pages never start it. Like ConsentGatedTagManager, a loaded Pixel
 * can't be unloaded, so moving onto one of those pages client-side reloads the document.
 */
export function MetaPixel({ pixelIds }: { pixelIds: string[] }) {
  const pathname = usePathname();
  const idsKey = pixelIds.join(",");

  useEffect(() => {
    if (isPrivatePath(pathname)) {
      if (isMetaPixelLoaded()) window.location.reload();
      return;
    }
    const apply = () => {
      // Per-customer link pages (/r/, /i/, /track) don't start it either; it starts on the next page.
      if (!metaPixelAllowed(readConsent(), isStaffBrowser())) stopMetaPixel();
      else if (!isMetaExcludedPath(window.location.pathname)) startMetaPixel(idsKey.split(","));
    };
    apply();
    window.addEventListener(CONSENT_CHANGE_EVENT, apply);
    return () => window.removeEventListener(CONSENT_CHANGE_EVENT, apply);
  }, [idsKey, pathname]);

  return null;
}
