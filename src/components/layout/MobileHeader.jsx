"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { Menu } from "lucide-react";
import FontLogo from "../icons/FontLogo";

// Kayan menü paneli (menü verisi, alt menüler ve ~25 ikon) ilk yükleme paketine girmez:
// hamburger butonuna ilk dokunuşta ayrı bir parça olarak yüklenir.
const MobileMenu = dynamic(() => import("./MobileMenu"), { ssr: false });
const MENU_ID = "mobil-menu";

const MobileHeader = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [menuMounted, setMenuMounted] = useState(false);
  const openButtonRef = useRef(null);
  const wasOpen = useRef(false);

  // Menü kapanınca odağı hamburger butonuna geri ver
  useEffect(() => {
    if (isOpen) {
      wasOpen.current = true;
      return;
    }
    if (wasOpen.current) {
      wasOpen.current = false;
      openButtonRef.current?.focus();
    }
  }, [isOpen]);

  const open = () => {
    setMenuMounted(true);
    setIsOpen(true);
  };
  const close = useCallback(() => setIsOpen(false), []);

  // Butona parmak/fare değdiği anda paneli indirmeye başla (tıklama tamamlandığında hazır olsun)
  const preload = () => import("./MobileMenu");

  return (
    <>
      {/* Mobil üst bar: logo + menü butonu (masaüstünde Header.jsx görünür) */}
      <div className="lg:hidden sticky top-0 w-full z-50 bg-white border-b border-gray-100 px-4 py-3 flex justify-between items-center shadow-sm">
        <Link href="/" className="max-w-[120px]" aria-label="Font Dijital Medya ana sayfa">
          <FontLogo className="w-full h-auto" />
        </Link>

        <button
          ref={openButtonRef}
          type="button"
          onClick={open}
          onPointerDown={preload}
          onFocus={preload}
          aria-label="Menüyü aç"
          aria-expanded={isOpen}
          aria-controls={MENU_ID}
          className="p-2 -mr-2 text-primaryBlack active:scale-95 transition-transform"
        >
          <Menu size={28} aria-hidden="true" />
        </button>
      </div>

      {menuMounted && <MobileMenu isOpen={isOpen} onClose={close} />}
    </>
  );
};

export default MobileHeader;
