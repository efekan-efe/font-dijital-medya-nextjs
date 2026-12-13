"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { CustomButton } from "@/components/ui/CustomButton";
import { ChevronDown, Search } from "lucide-react";
import FontLogo from "../icons/FontLogo";
import dynamic from "next/dynamic";
import { goToAnalysisForm } from "./SmoothScroll";

// Hizmetler menüsünün içeriği (15 hizmet + ikonlar) ayrı parça: yalnızca menü ilk açılırken yüklenir
const ServiceHeader = dynamic(() => import("./ServicesHeader"));
const preloadServicesMenu = () => import("./ServicesHeader");

const navLinks = [
  { href: "/hizmetler", label: "Hizmetler", hasDropdown: true },
  { href: "/sektorel-cozumler", label: "Çözümlerimiz" },
  { href: "/referanslar", label: "Referanslar" },
  { href: "/blog", label: "Dijital Rehber" },
  { href: "/hakkimizda", label: "Kurumsal" },
  { href: "/sikca-sorulan-sorular", label: "SSS" },
  { href: "/iletisim", label: "İletişim" },
];

const DROPDOWN_ID = "hizmetler-menusu";

const Header = () => {
  const pathname = usePathname();
  const [isServicesOpen, setIsServicesOpen] = useState(false);
  // Menü içeriği (15 hizmet + ikonlar) ilk açılışta oluşturulur: her sayfanın HTML'ine ve mobil cihazlara boşuna gitmez
  const [menuMounted, setMenuMounted] = useState(false);
  const dropdownRef = useRef(null);
  const toggleRef = useRef(null);
  const timeoutRef = useRef(null);
  const focusFirstOnOpen = useRef(false);

  // Açılış/kapanış animasyonu CSS ile (aşağıdaki sınıflar). Klavye ile açıldıysa ilk hizmet linkine odaklan.
  useEffect(() => {
    if (!isServicesOpen || !focusFirstOnOpen.current) return;
    focusFirstOnOpen.current = false;
    const frame = requestAnimationFrame(() => dropdownRef.current?.querySelector("a")?.focus());
    return () => cancelAnimationFrame(frame);
  }, [isServicesOpen]);

  const close = useCallback((returnFocus = false) => {
    setIsServicesOpen(false);
    if (returnFocus) toggleRef.current?.focus();
  }, []);

  // Esc ile kapat
  useEffect(() => {
    if (!isServicesOpen) return;
    const onKeyDown = (event) => {
      if (event.key === "Escape") close(true);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [isServicesOpen, close]);

  // Sayfa değişince menüyü kapat (render sırasında state ayarlama; effect gerektirmez)
  const [prevPathname, setPrevPathname] = useState(pathname);
  if (pathname !== prevPathname) {
    setPrevPathname(pathname);
    setIsServicesOpen(false);
  }

  const handleMouseEnter = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    setMenuMounted(true);
    setIsServicesOpen(true);
  };

  const handleMouseLeave = () => {
    timeoutRef.current = setTimeout(() => setIsServicesOpen(false), 100);
  };

  const handleDropdownMouseEnter = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
  };

  const handleToggleClick = () => {
    if (!isServicesOpen) focusFirstOnOpen.current = true;
    setMenuMounted(true);
    setIsServicesOpen((open) => !open);
  };

  // Odak menü ve toggle dışına çıkınca kapat
  const handleDropdownBlur = (event) => {
    const next = event.relatedTarget;
    if (next && (dropdownRef.current?.contains(next) || toggleRef.current?.contains(next))) return;
    close(false);
  };

  const isActive = (href) => pathname === href || pathname?.startsWith(`${href}/`);

  return (
    <>
      <header className="bg-white border-b border-gray-200 font-inter max-lg:hidden relative z-50">
        <nav aria-label="Ana menü" onPointerEnter={preloadServicesMenu} onFocus={preloadServicesMenu} className="max-w-7xl mx-auto px-4 flex justify-between items-center py-4">
          <Link href="/" className="w-full max-w-[150px]" aria-label="Font Dijital Medya ana sayfa">
            <FontLogo className="w-full h-auto" />
          </Link>

          <ul className="flex items-center gap-x-8">
            {navLinks.map((link) =>
              link.hasDropdown ? (
                <li key={link.href} className="relative flex items-center gap-1" onMouseEnter={handleMouseEnter} onMouseLeave={handleMouseLeave}>
                  <Link
                    href={link.href}
                    aria-current={isActive(link.href) ? "page" : undefined}
                    className="text-black font-medium hover:text-primaryColor transition-colors aria-[current=page]:text-primaryColor"
                  >
                    {link.label}
                  </Link>
                  <button
                    ref={toggleRef}
                    type="button"
                    onClick={handleToggleClick}
                    aria-expanded={isServicesOpen}
                    aria-controls={DROPDOWN_ID}
                    aria-label="Hizmetler alt menüsünü aç"
                    className="p-1 -mr-1 rounded text-black hover:text-primaryColor transition-colors"
                  >
                    <ChevronDown className={`w-4 h-4 transition-transform ${isServicesOpen ? "rotate-180" : ""}`} aria-hidden="true" />
                  </button>
                </li>
              ) : (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    aria-current={isActive(link.href) ? "page" : undefined}
                    className="text-black font-medium hover:text-primaryColor transition-colors aria-[current=page]:text-primaryColor"
                  >
                    {link.label}
                  </Link>
                </li>
              )
            )}
          </ul>

          <div className="hidden md:flex">
            <CustomButton href="/#analysisForm" onClick={goToAnalysisForm} id="ucretsizanalizbtn" variant="header" size="md" iconLeft={Search}>
              Ücretsiz Analiz Al
            </CustomButton>
          </div>
        </nav>
      </header>

      {/* Dropdown Menu */}
      <div
        id={DROPDOWN_ID}
        ref={dropdownRef}
        className={`absolute left-0 right-0 top-full bg-white border-b border-gray-200 shadow-2xl z-40 ease-out ${
          // Açılırken görünürlük anında değişir (odak hemen menüye taşınabilsin), kapanırken solma bitince gizlenir
          isServicesOpen
            ? "visible opacity-100 translate-y-0 [transition:opacity_300ms,transform_300ms]"
            : "invisible opacity-0 -translate-y-3 pointer-events-none [transition:opacity_300ms,transform_300ms,visibility_0s_300ms]"
        }`}
        onMouseEnter={handleDropdownMouseEnter}
        onMouseLeave={() => setIsServicesOpen(false)}
        onBlur={handleDropdownBlur}
        onClick={(event) => {
          if (event.target.closest("a")) setIsServicesOpen(false);
        }}
      >
        {menuMounted && <ServiceHeader isDropdown={true} />}
      </div>
    </>
  );
};

export default Header;
