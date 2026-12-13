"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { FileText, Mail, MessageCircle, Phone, X } from "lucide-react";
import whatsappIcon from "@/assets/footerIcons/footer_whatsapp.svg";
import whiteLogo from "@/assets/icons/white_font_logo.svg";
import { EMAIL, EMAIL_URL, PHONE_DISPLAY, PHONE_URL, whatsappLink } from "@/lib/site";
import { trackEvent } from "@/lib/analytics";

const PANEL_ID = "iletisim-paneli";
const SHOW_AFTER_MS = 2500;
const SHOW_AFTER_SCROLL_PX = 200;
const TEASER_AFTER_MS = 15000;
const TEASER_KEY = "fdm-widget-teaser-seen";

// Panelde konu seçilince WhatsApp bu mesajla açılır
const TOPICS = [
  { label: "Web sitesi", text: "web sitesi" },
  { label: "E-ticaret", text: "e-ticaret sitesi" },
  { label: "Reklam", text: "Google ve sosyal medya reklamları" },
  { label: "Sosyal medya", text: "sosyal medya yönetimi" },
  { label: "SEO", text: "SEO çalışması" },
  { label: "Diğer", text: null },
];

const topicMessage = (text) =>
  text ? `Merhaba, web sitenizden ulaşıyorum. ${text} hakkında bilgi almak istiyorum.` : "Merhaba, web sitenizden ulaşıyorum. Bilgi almak istiyorum.";

// Sitenin her sayfasında görünen iletişim bileşeni (üçüncü parti script yok).
// Mobil: altta yüzen 3 butonlu çubuk. Masaüstü: sağ altta konu seçmeli iletişim paneli + bir kez gösterilen kısa davet balonu.
export default function ContactWidget() {
  const pathname = usePathname();
  const onContactPage = pathname === "/iletisim";
  const [visible, setVisible] = useState(false);
  const [open, setOpen] = useState(false);
  const [teaser, setTeaser] = useState(false);
  const rootRef = useRef(null);
  const fabRef = useRef(null);
  const panelRef = useRef(null);

  // İlk ekranı hemen kapatmamak için kısa bir süre veya biraz kaydırma sonrası göster
  useEffect(() => {
    const show = () => setVisible(true);
    const timer = setTimeout(show, SHOW_AFTER_MS);
    const onScroll = () => {
      if (window.scrollY > SHOW_AFTER_SCROLL_PX) show();
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      clearTimeout(timer);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  // Davet balonu: oturum başına bir kez, yalnızca masaüstünde ve iletişim sayfası dışında
  useEffect(() => {
    if (onContactPage) return;
    let seen = false;
    try {
      seen = sessionStorage.getItem(TEASER_KEY) === "1";
    } catch {}
    if (seen || !window.matchMedia("(min-width: 1024px)").matches) return;
    const timer = setTimeout(() => setTeaser(true), TEASER_AFTER_MS);
    return () => clearTimeout(timer);
  }, [onContactPage]);

  const dismissTeaser = () => {
    setTeaser(false);
    try {
      sessionStorage.setItem(TEASER_KEY, "1");
    } catch {}
  };

  // Panel: Esc ve dışarı tıklama ile kapanır; açılınca ilk seçeneğe odaklanır
  useEffect(() => {
    if (!open) return;
    panelRef.current?.querySelector("button, a")?.focus();
    const onKeyDown = (event) => {
      if (event.key === "Escape") {
        setOpen(false);
        fabRef.current?.focus();
      }
    };
    const onPointerDown = (event) => {
      if (!rootRef.current?.contains(event.target)) setOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [open]);

  // Sayfa değişince paneli kapat
  const [prevPathname, setPrevPathname] = useState(pathname);
  if (pathname !== prevPathname) {
    setPrevPathname(pathname);
    setOpen(false);
  }

  const togglePanel = () => {
    dismissTeaser();
    setOpen((value) => {
      if (!value) trackEvent("contact_widget_open", { page_path: pathname });
      return !value;
    });
  };


  const waHref = whatsappLink(topicMessage(null));
  const hiddenClass = visible ? "translate-y-0 opacity-100" : "translate-y-[150%] opacity-0 invisible";

  return (
    <div ref={rootRef} data-track-location="floating" className="font-inter">
      {/* --- MOBİL: YÜZEN ALT ÇUBUK --- */}
      <nav
        aria-label="Hızlı iletişim"
        className={`lg:hidden fixed inset-x-3 bottom-[calc(0.5rem+env(safe-area-inset-bottom))] z-40 transition-all duration-300 ${hiddenClass}`}
      >
        <ul className="grid grid-cols-[1fr_1.35fr_1fr] h-14 rounded-2xl bg-white/95 backdrop-blur border border-gray-200 shadow-[0_10px_30px_-10px_rgba(47,47,47,0.35)] p-1 gap-1">
          <li>
            <a href={PHONE_URL} className="h-full rounded-xl flex flex-col items-center justify-center text-primaryBlack text-xs font-semibold active:bg-gray-100">
              <Phone className="w-5 h-5 text-secondaryColor" aria-hidden="true" />
              Ara
            </a>
          </li>
          <li>
            <a href={waHref} target="_blank" rel="noopener noreferrer" className="h-full rounded-xl flex items-center justify-center gap-2 bg-[#15803d] text-white text-sm font-bold active:bg-[#166534]">
              <Image src={whatsappIcon} alt="" width={20} height={20} className="w-5 h-5" />
              WhatsApp
            </a>
          </li>
          <li>
            {onContactPage ? (
              <a href={EMAIL_URL} className="h-full rounded-xl flex flex-col items-center justify-center text-primaryBlack text-xs font-semibold active:bg-gray-100">
                <Mail className="w-5 h-5 text-secondaryColor" aria-hidden="true" />
                E-posta
              </a>
            ) : (
              <Link href="/iletisim#iletisim-formu" className="h-full rounded-xl flex flex-col items-center justify-center text-primaryBlack text-xs font-semibold active:bg-gray-100">
                <FileText className="w-5 h-5 text-secondaryColor" aria-hidden="true" />
                Teklif al
              </Link>
            )}
          </li>
        </ul>
      </nav>

      {/* --- MASAÜSTÜ: PANEL + BUTON --- */}
      <div className={`hidden lg:flex fixed bottom-6 right-6 z-40 flex-col items-end gap-3 transition-all duration-300 ${hiddenClass}`}>
        {/* Davet balonu */}
        {teaser && !open && (
          <div className="relative w-72 rounded-2xl rounded-br-md bg-white border border-gray-100 shadow-xl p-4 pr-10 animate-in fade-in slide-in-from-bottom-2 duration-300">
            <button type="button" onClick={dismissTeaser} aria-label="Daveti kapat" className="absolute top-2 right-2 p-1.5 rounded-full text-gray-500 hover:bg-gray-100">
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
            <button type="button" onClick={togglePanel} className="text-left">
              <span className="block font-semibold text-primaryBlack">Merhaba 👋</span>
              <span className="block text-sm text-gray-600 mt-0.5">Projeniz hakkında bir sorunuz mu var? Buradan hemen yazabilirsiniz.</span>
            </button>
          </div>
        )}

        {/* Panel */}
        <div
          id={PANEL_ID}
          ref={panelRef}
          role="dialog"
          aria-label="Bize ulaşın"
          hidden={!open}
          className="w-[22rem] origin-bottom-right overflow-hidden rounded-3xl bg-white shadow-[0_30px_80px_-20px_rgba(67,44,138,0.45)] border border-gray-100 animate-in fade-in zoom-in-95 slide-in-from-bottom-2 duration-200"
        >
          {/* Başlık */}
          <div className="relative bg-secondaryColor text-white px-6 pt-5 pb-6 overflow-hidden">
            <div aria-hidden="true" className="absolute -right-10 -top-16 w-48 h-48 rounded-full bg-primaryColor/60 blur-2xl" />
            <div className="relative flex items-start justify-between">
              <Image src={whiteLogo} alt="" className="h-7 w-auto" />
              <button type="button" onClick={togglePanel} aria-label="Paneli kapat" className="-mr-2 -mt-1 p-2 rounded-full hover:bg-white/10">
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>
            <p className="relative mt-4 text-2xl font-bold leading-tight">Merhaba 👋</p>
            <p className="relative text-white/85 text-sm mt-1">Hangi konuda konuşalım? Seçin, WhatsApp&apos;ta mesajınız hazır gelsin.</p>
          </div>

          {/* Konu seçimi */}
          <div className="px-5 pt-5">
            <ul className="flex flex-wrap gap-2" aria-label="Konu seçin">
              {TOPICS.map((topic) => (
                <li key={topic.label}>
                  <a
                    href={whatsappLink(topicMessage(topic.text))}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => trackEvent("contact_topic_select", { topic: topic.label })}
                    className="block rounded-full border border-secondaryColor/25 bg-softPink/30 px-3.5 py-1.5 text-sm font-medium text-secondaryColor hover:bg-secondaryColor hover:text-white hover:border-secondaryColor transition-colors"
                  >
                    {topic.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Kanallar */}
          <div className="p-5 flex flex-col gap-2.5">
            <a href={waHref} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-2 rounded-2xl bg-[#15803d] hover:bg-[#166534] transition-colors text-white font-bold py-3.5">
              <Image src={whatsappIcon} alt="" width={20} height={20} className="w-5 h-5" />
              WhatsApp&apos;tan yazın
            </a>
            <div className="grid grid-cols-2 gap-2.5">
              <a href={PHONE_URL} className="flex flex-col items-start gap-0.5 rounded-2xl border border-gray-200 px-4 py-3 hover:border-secondaryColor/50 transition-colors">
                <span className="flex items-center gap-1.5 font-semibold text-primaryBlack">
                  <Phone className="w-4 h-4 text-secondaryColor" aria-hidden="true" />
                  Ara
                </span>
                <span className="text-xs text-gray-600">{PHONE_DISPLAY}</span>
              </a>
              <a href={EMAIL_URL} className="flex flex-col items-start gap-0.5 rounded-2xl border border-gray-200 px-4 py-3 hover:border-secondaryColor/50 transition-colors min-w-0">
                <span className="flex items-center gap-1.5 font-semibold text-primaryBlack">
                  <Mail className="w-4 h-4 text-secondaryColor" aria-hidden="true" />
                  E-posta
                </span>
                <span className="text-xs text-gray-600 truncate w-full">{EMAIL}</span>
              </a>
            </div>
            {!onContactPage && (
              <Link href="/iletisim#iletisim-formu" className="mt-1 text-center text-sm font-semibold text-secondaryColor hover:underline underline-offset-4">
                Detaylı teklif formunu doldurun
              </Link>
            )}
          </div>
        </div>

        {/* Açma/kapama butonu */}
        <button
          ref={fabRef}
          type="button"
          onClick={togglePanel}
          aria-expanded={open}
          aria-controls={PANEL_ID}
          className="group flex items-center gap-3 rounded-full bg-secondaryColor text-white font-semibold pl-2 pr-6 h-16 shadow-[0_18px_40px_-12px_rgba(67,44,138,0.7)] hover:bg-primaryColor transition-colors"
        >
          <span className="relative w-12 h-12 rounded-full bg-white/15 flex items-center justify-center">
            {open ? <X className="w-6 h-6" aria-hidden="true" /> : <MessageCircle className="w-6 h-6" aria-hidden="true" />}
          </span>
          <span className="flex flex-col items-start leading-tight">
            <span>{open ? "Kapat" : "Bize ulaşın"}</span>
            {!open && <span className="text-xs font-normal text-white/80">WhatsApp, telefon, e-posta</span>}
          </span>
        </button>
      </div>
    </div>
  );
}
