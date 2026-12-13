"use client";

import { openCookieSettings } from "@/lib/consent";

// Footer'daki "Çerez tercihleri" linki: onay çubuğunu yeniden açar
export default function CookieSettingsButton({ className }) {
  return (
    <button type="button" onClick={openCookieSettings} className={className}>
      Çerez tercihleri
    </button>
  );
}
