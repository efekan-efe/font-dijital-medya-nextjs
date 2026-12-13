"use client";

import { useEffect } from "react";
import { contactMethodFromHref, trackEvent } from "@/lib/analytics";

// Sitedeki tüm telefon, WhatsApp ve e-posta linklerinin tıklanmasını GA4'e "contact_click" olayı olarak gönderir.
// Tıklamanın nereden geldiği en yakın [data-track-location] özniteliğinden okunur (hero, floating, footer…).
export default function ConversionTracking() {
  useEffect(() => {
    const onClick = (event) => {
      const link = event.target.closest?.("a[href]");
      if (!link) return;
      const method = contactMethodFromHref(link.getAttribute("href"));
      if (!method) return;
      const location = link.closest("[data-track-location]")?.getAttribute("data-track-location") || "other";
      trackEvent("contact_click", { method, location, page_path: window.location.pathname });
    };
    document.addEventListener("click", onClick, { capture: true });
    return () => document.removeEventListener("click", onClick, { capture: true });
  }, []);

  return null;
}
