"use client";

import { Children, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

// Hafif yatay kaydırıcı: tarayıcının kendi scroll-snap'i (kaydırıcı kütüphanesi yok, ~1 KB).
// Mobilde parmakla kaydırılır; itemClassName ile kart genişliği verilir (ör. basis-[86%] → sonraki kartın ucu görünür).
// Masaüstünde, kaydırılacak içerik varsa önceki/sonraki butonları görünür.
export default function SnapCarousel({ children, label, itemClassName = "", className = "" }) {
  const trackRef = useRef(null);
  const [edges, setEdges] = useState({ prev: false, next: false });

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    let frame = 0;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        setEdges({ prev: el.scrollLeft > 4, next: el.scrollLeft + el.clientWidth < el.scrollWidth - 4 });
      });
    };
    update();
    el.addEventListener("scroll", update, { passive: true });
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => {
      cancelAnimationFrame(frame);
      el.removeEventListener("scroll", update);
      ro.disconnect();
    };
  }, []);

  const scrollByItem = (direction) => {
    const el = trackRef.current;
    const item = el?.querySelector(":scope > li");
    if (!el || !item) return;
    const gap = parseFloat(getComputedStyle(el).columnGap) || 0;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({ left: direction * (item.getBoundingClientRect().width + gap), behavior: reduceMotion ? "auto" : "smooth" });
  };

  const buttonClass =
    "w-10 h-10 rounded-full flex items-center justify-center bg-primaryColor text-white transition-opacity disabled:opacity-30 disabled:cursor-not-allowed";

  return (
    <div className={`w-full ${className}`} role="region" aria-roledescription="carousel" aria-label={label}>
      <ul
        ref={trackRef}
        className="flex gap-3 md:gap-4 overflow-x-auto snap-x snap-mandatory overscroll-x-contain scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {Children.map(children, (child) => (child ? <li className={`snap-start shrink-0 flex ${itemClassName}`}>{child}</li> : null))}
      </ul>
      {(edges.prev || edges.next) && (
        <div className="max-md:hidden flex justify-center gap-3 mt-5">
          <button type="button" onClick={() => scrollByItem(-1)} disabled={!edges.prev} aria-label="Önceki" className={buttonClass}>
            <ChevronLeft className="w-5 h-5" aria-hidden="true" />
          </button>
          <button type="button" onClick={() => scrollByItem(1)} disabled={!edges.next} aria-label="Sonraki" className={buttonClass}>
            <ChevronRight className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}
