"use client";

import { useEffect } from "react";
import "lenis/dist/lenis.css";

// Masaüstünde fare tekerleğini yumuşatan Lenis.
// - Dokunmatik cihazlarda (telefon/tablet) hiç başlatılmaz: orada zaten etkisi yok, boşuna her karede çalışırdı.
// - "Hareketi azalt" tercihinde başlatılmaz.
// - Kütüphane ilk yükleme paketine girmez; sayfa açıldıktan sonra boşta (idle) yüklenir.
// Kaydırılabilir katmanlar (modal, mobil menü) data-lenis-prevent ile hariç tutulur.
export default function SmoothScroll() {
  useEffect(() => {
    const coarsePointer = window.matchMedia("(pointer: coarse)").matches;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (coarsePointer || reduceMotion) return;

    let lenis = null;
    let cancelled = false;

    const start = () =>
      import("lenis").then(({ default: Lenis }) => {
        if (cancelled) return;
        lenis = new Lenis({
          duration: 1.1,
          easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
          anchors: { offset: -24 },
          stopInertiaOnNavigate: true,
          autoRaf: true,
        });
        window.__lenis = lenis;
      });

    const idle = window.requestIdleCallback ? window.requestIdleCallback(start, { timeout: 2500 }) : setTimeout(start, 1500);

    return () => {
      cancelled = true;
      if (window.cancelIdleCallback && window.requestIdleCallback) window.cancelIdleCallback(idle);
      else clearTimeout(idle);
      lenis?.destroy();
      if (window.__lenis === lenis) delete window.__lenis;
    };
  }, []);

  return null;
}

// "Ücretsiz Analiz Al" butonları: ana sayfadaysak forma yumuşak kaydırıp ilk alana odaklanır.
// Başka sayfadaysak (form yoksa) link normal şekilde /#analysisForm adresine gider.
export function goToAnalysisForm(event) {
  const form = document.getElementById("analysisForm");
  if (!form) return;
  event.preventDefault();
  smoothScrollTo(form, { offset: -Math.max(24, (window.innerHeight - form.offsetHeight) / 2) });
  document.getElementById("websitesi")?.focus({ preventScroll: true });
}

// Bir öğeye yumuşak kaydırma: Lenis varsa onu, yoksa tarayıcının kendi kaydırmasını kullanır.
export function smoothScrollTo(element, { offset = 0 } = {}) {
  if (!element) return;
  const lenis = typeof window !== "undefined" ? window.__lenis : null;
  if (lenis) {
    lenis.scrollTo(element, { offset });
    return;
  }
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const top = element.getBoundingClientRect().top + window.scrollY + offset;
  window.scrollTo({ top, behavior: reduceMotion ? "auto" : "smooth" });
}
