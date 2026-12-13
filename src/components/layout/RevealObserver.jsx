"use client";

import { useEffect } from "react";

const SELECTOR = "[data-reveal]";

// Sayfa genelindeki tek giriş animasyonu: data-reveal özniteliği olan öğeler ekrana girerken
// hafifçe belirir. GSAP yerine ~1 KB'lık IntersectionObserver + CSS (bkz. globals.css "REVEAL").
// - Sayfa açıldığında zaten ekranda olan öğeler hiç gizlenmez (ilk ekran/LCP etkilenmez).
// - Sayfa geçişinde eklenen yeni öğeler MutationObserver ile yakalanır.
// - "Hareketi azalt" tercihinde CSS animasyonu kapatır, öğeler doğrudan görünür.
// Not: "hangi öğe kayıtlı" bilgisi DOM'a yazılmaz, her efekt çalışmasına özel tutulur. Aksi halde
// geliştirme modunda (React Strict Mode efektleri iki kez çalıştırır) ikinci çalışma öğeleri atlıyor
// ve bölümler hiç görünmüyordu.
export default function RevealObserver() {
  useEffect(() => {
    if (!("IntersectionObserver" in window)) return;

    const bound = new WeakSet();
    const reveal = (el) => el.classList.add("is-revealed");

    // threshold 0: öğenin herhangi bir kısmı ekranın alt %10'luk şeridinin üstüne girince görünür.
    // (Oran tabanlı eşik, mobilde ekrandan çok uzun bölümlerde hiç tetiklenmeyebiliyordu.)
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          reveal(entry.target);
          io.unobserve(entry.target);
        });
      },
      { rootMargin: "0px 0px -10% 0px", threshold: 0 },
    );

    const register = (el) => {
      if (bound.has(el) || el.classList.contains("is-revealed")) return;
      bound.add(el);
      // Şu an ekranda (veya üstünde) olan öğe animasyonsuz görünür kalsın
      if (el.getBoundingClientRect().top < window.innerHeight) {
        reveal(el);
        return;
      }
      io.observe(el);
    };

    document.querySelectorAll(SELECTOR).forEach(register);
    document.documentElement.classList.add("reveal-ready");

    const mo = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        mutation.addedNodes.forEach((node) => {
          if (node.nodeType !== 1) return;
          if (node.matches(SELECTOR)) register(node);
          node.querySelectorAll?.(SELECTOR).forEach(register);
        });
      });
    });
    mo.observe(document.body, { childList: true, subtree: true });

    return () => {
      io.disconnect();
      mo.disconnect();
      // Gözlemci kalkarken hâlâ gizli öğe kalmasın (ör. bileşen yeniden bağlanırken)
      document.documentElement.classList.remove("reveal-ready");
    };
  }, []);

  return null;
}
