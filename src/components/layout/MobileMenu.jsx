"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { PHONE_URL, whatsappLink } from "@/lib/site";
import FontLogo from "../icons/FontLogo";
import {
  X,
  ChevronRight,
  ChevronLeft,
  Home,
  Briefcase,
  Award,
  BookOpen,
  Building2,
  HelpCircle,
  Phone,
  // Hizmet İkonları (Lucide Örnekleri)
  ShoppingCart,
  LayoutDashboard,
  Globe,
  PenTool,
  MonitorPlay,
  GraduationCap,
  Laptop,
  Megaphone,
  Share2,
  Search,
  Calendar,
  QrCode,
  Palette,
  LayoutGrid,
  MessageCircle,
} from "lucide-react";

// --- VERİ YAPISI ---
const menuStructure = [
  { title: "Ana Sayfa", href: "/", icon: Home },
  {
    title: "Hizmetler",
    id: "hizmetler",
    icon: Briefcase,
    hasSubmenu: true,
  },
  { title: "Çözümlerimiz", href: "/sektorel-cozumler", icon: LayoutGrid },
  { title: "Referanslar", href: "/referanslar", icon: Award },
  { title: "Dijital Rehber", href: "/blog", icon: BookOpen },
  { title: "Kurumsal", href: "/hakkimizda", icon: Building2 },
  { title: "SSS", href: "/sikca-sorulan-sorular", icon: HelpCircle },
  { title: "İletişim", href: "/iletisim", icon: Phone },
];

const servicesCategories = [
  { title: "Web Hizmetleri", id: "webServices", icon: Globe },
  { title: "Dijital Pazarlama", id: "digitalMarketing", icon: Megaphone },
  { title: "Diğer Hizmetler", id: "otherServices", icon: Calendar },
];

const servicesData = {
  webServices: [
    { title: "E-Ticaret Sitesi Kurulumu", link: "/e-ticaret-web-sitesi-kurulumu", icon: ShoppingCart },
    { title: "E-Ticaret Sitesi Yönetimi", link: "/e-ticaret-web-sitesi-yonetimi", icon: LayoutDashboard },
    { title: "Kurumsal Web Sitesi", link: "/kurumsal-web-sitesi", icon: Globe },
    { title: "Blog Web Sitesi", link: "/blog-web-sitesi", icon: PenTool },
    { title: "Haber Web Sitesi", link: "/haber-web-sitesi", icon: MonitorPlay },
    { title: "Eğitim Web Sitesi", link: "/egitim-web-sitesi", icon: GraduationCap },
    { title: "Web Tasarımı", link: "/web-sitesi-tasarimi", icon: Laptop },
  ],
  digitalMarketing: [
    { title: "Dijital Pazarlama Danışmanlığı", link: "/dijital-pazarlama-danismanligi", icon: Megaphone },
    { title: "Sosyal Medya Yönetimi", link: "/sosyal-medya-yonetimi", icon: Share2 },
    { title: "Google Reklam Yönetimi", link: "/google-reklam-yonetimi", icon: Search },
    { title: "Sosyal Medya Reklamları", link: "/sosyal-medya-reklamlari", icon: Megaphone },
    { title: "Arama Motoru Optimizasyonu", link: "/arama-motoru-optimizasyonu-seo", icon: Search },
  ],
  otherServices: [
    { title: "Randevu Sistemi", link: "/randevu-ve-rezervasyon-sistemi", icon: Calendar },
    { title: "QR Menü", link: "/qr-menu", icon: QrCode },
    { title: "Kurumsal Kimlik", link: "/kurumsal-kimlik", icon: Palette },
  ],
};

const MENU_ID = "mobil-menu";


// Mobil menünün kayan paneli. Ayrı bir parça olarak yalnızca menü ilk açıldığında yüklenir (bkz. MobileHeader).
export default function MobileMenu({ isOpen, onClose }) {
  const [history, setHistory] = useState(["main"]);
  // İlk açılışta panel kapalı konumdan kayarak gelsin diye görünürlük bir kare sonra uygulanır
  const [shown, setShown] = useState(false);
  const closeButtonRef = useRef(null);

  useEffect(() => {
    const frame = requestAnimationFrame(() => setShown(isOpen));
    return () => cancelAnimationFrame(frame);
  }, [isOpen]);

  // Açılınca kapat butonuna odaklan, Esc ile kapat, sayfa kaydırmasını kilitle
  useEffect(() => {
    if (!isOpen) return;
    closeButtonRef.current?.focus({ preventScroll: true });
    const onKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [isOpen, onClose]);

  // Kapandıktan sonra (animasyon bitince) ana menüye dön
  useEffect(() => {
    if (isOpen) return;
    const timer = setTimeout(() => setHistory(["main"]), 300);
    return () => clearTimeout(timer);
  }, [isOpen]);

  const currentView = history[history.length - 1];

  const navigateTo = (viewId) => {
    setHistory([...history, viewId]);
  };

  const goBack = () => {
    if (history.length > 1) {
      setHistory(history.slice(0, -1));
    }
  };

  // --- RENDER PARÇALARI ---
  const renderMainMenu = () => (
    <div className="flex flex-col animate-in fade-in slide-in-from-right-4 duration-300">
      <div className="flex flex-col space-y-2">
        {menuStructure.map((item, index) =>
          item.hasSubmenu ? (
            <button type="button" key={index} onClick={() => navigateTo(item.id)} className="flex items-center justify-between p-3 rounded-xl hover:bg-gray-50 active:bg-gray-100 transition-colors group w-full">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-softPink/30 text-primaryColor flex items-center justify-center group-hover:bg-primaryColor group-hover:text-white transition-colors">
                  <item.icon size={20} />
                </div>
                <span className="font-semibold text-gray-700">{item.title}</span>
              </div>
              <ChevronRight className="text-gray-400" size={20} />
            </button>
          ) : (
            <Link key={index} href={item.href} onClick={() => onClose()} className="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50 active:bg-gray-100 transition-colors group w-full">
              <div className="w-10 h-10 rounded-lg bg-gray-100 text-gray-600 flex items-center justify-center group-hover:bg-primaryColor group-hover:text-white transition-colors">
                <item.icon size={20} />
              </div>
              <span className="font-medium text-gray-700">{item.title}</span>
            </Link>
          )
        )}
      </div>

      {/* Hızlı iletişim */}
      <div className="mt-8 flex flex-col gap-3 border-t border-gray-100 pt-6">
        <p className="text-sm font-semibold text-gray-700 px-1">Projenizi konuşalım</p>
        <Link
          href="/#analysisForm"
          onClick={() => onClose()}
          className="w-full flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-primaryColor to-secondaryColor text-white font-semibold py-3.5"
        >
          <Search size={18} aria-hidden="true" />
          Ücretsiz Analiz Al
        </Link>
        <div className="grid grid-cols-2 gap-3">
          <a
            href={whatsappLink("Merhaba, web sitenizden ulaşıyorum. Bilgi almak istiyorum.")}
            target="_blank"
            rel="noopener noreferrer"
            data-track-location="mobile_menu"
            className="flex items-center justify-center gap-2 rounded-xl border-2 border-[#1f8f14] text-[#1a7a11] font-semibold py-3"
          >
            <MessageCircle size={18} aria-hidden="true" />
            WhatsApp
          </a>
          <a href={PHONE_URL} data-track-location="mobile_menu" className="flex items-center justify-center gap-2 rounded-xl border-2 border-primaryColor text-primaryColor font-semibold py-3">
            <Phone size={18} aria-hidden="true" />
            Hemen Ara
          </a>
        </div>
      </div>
    </div>
  );

  const renderServicesMenu = () => (
    <div className="flex flex-col animate-in fade-in slide-in-from-right-4 duration-300">
      <div className="flex items-center gap-2 mb-6 text-gray-500">
        <button type="button" onClick={goBack} className="flex items-center gap-1 text-sm font-medium hover:text-primaryColor transition-colors">
          <ChevronLeft size={18} />
          Geri
        </button>
      </div>
      <h2 className="text-xl font-bold text-gray-900 mb-6 px-2">Hizmetlerimiz</h2>

      <div className="flex flex-col space-y-2">
        {servicesCategories.map((category, index) => (
          <button type="button" key={index} onClick={() => navigateTo(category.id)} className="flex items-center justify-between p-4 rounded-xl bg-white border border-gray-100 shadow-sm hover:shadow-md transition-all active:scale-[0.98] w-full">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-softPink flex items-center justify-center text-primaryColor">
                <category.icon size={20} />
              </div>
              <span className="font-semibold text-gray-800">{category.title}</span>
            </div>
            <ChevronRight className="text-gray-400" size={20} />
          </button>
        ))}
      </div>
    </div>
  );

  const renderSubServices = (categoryKey, title) => (
    <div className="flex flex-col animate-in fade-in slide-in-from-right-4 duration-300">
      <div className="flex items-center gap-2 mb-6 text-gray-500">
        <button type="button" onClick={goBack} className="flex items-center gap-1 text-sm font-medium hover:text-primaryColor transition-colors">
          <ChevronLeft size={18} />
          Hizmetler
        </button>
      </div>
      <h2 className="text-xl font-bold text-gray-900 mb-6 px-2">{title}</h2>

      <div className="flex flex-col space-y-3">
        {servicesData[categoryKey]?.map((service, index) => (
          <Link key={index} href={service.link} onClick={() => onClose()} className="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50 transition-colors border border-transparent hover:border-gray-100 w-full">
            <div className="w-10 h-10 rounded-lg bg-softPink/50 text-primaryColor flex items-center justify-center shrink-0">
              <service.icon size={20} />
            </div>
            <span className="font-medium text-gray-700 text-sm">{service.title}</span>
          </Link>
        ))}
      </div>
    </div>
  );

  return (
    <div
      id={MENU_ID}
      role="dialog"
      aria-modal="true"
      aria-label="Site menüsü"
      inert={!isOpen}
      data-lenis-prevent
      className={`lg:hidden fixed inset-0 bg-white z-[60] transition-transform duration-500 ease-in-out font-inter ${shown ? "translate-x-0" : "translate-x-full"}`}
    >
      {/* Menü Header (Logo + Kapat) */}
      <div className="w-full flex justify-between items-center p-5 border-b border-gray-100">
        <Link href="/" className="max-w-[100px]" onClick={() => onClose()} aria-label="Font Dijital Medya ana sayfa">
          <FontLogo className="w-full h-auto" />
        </Link>
        <button
          ref={closeButtonRef}
          type="button"
          onClick={() => onClose()}
          aria-label="Menüyü kapat"
          className="p-2 bg-gray-50 rounded-full text-gray-500 hover:bg-gray-100 hover:text-red-500 transition-colors"
        >
          <X size={24} aria-hidden="true" />
        </button>
      </div>

      {/* İçerik Alanı */}
      <div className="h-[calc(100vh-80px)] overflow-y-auto p-5 pb-20">
        {currentView === "main" && renderMainMenu()}

        {currentView === "hizmetler" && renderServicesMenu()}

        {currentView === "webServices" && renderSubServices("webServices", "Web Hizmetleri")}
        {currentView === "digitalMarketing" && renderSubServices("digitalMarketing", "Dijital Pazarlama")}
        {currentView === "otherServices" && renderSubServices("otherServices", "Diğer Hizmetler")}
      </div>
    </div>
  );
}
