"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Script from "next/script";
import { Cookie } from "lucide-react";
import { OPEN_CONSENT_EVENT, clearAnalyticsCookies, readConsent, saveConsent } from "@/lib/consent";

const GA_ID = "G-D38PTJ791Z";
const CLARITY_ID = "qdbvhfa5hq";

// Çerez onay çubuğu + analitik scriptlerin onaya bağlı yüklenmesi.
// Onay verilmeden GA4 ve Clarity hiç yüklenmez; "Reddet" ve "Kabul et" eşit ağırlıkta sunulur.
// Footer'daki "Çerez tercihleri" butonu OPEN_CONSENT_EVENT ile bu çubuğu yeniden açar.
export default function CookieConsent() {
  const [consent, setConsent] = useState(null); // null | "granted" | "denied"
  // Çubuk sunucuda HTML'e basılır (ilk boyamada görünür; JS'i beklemez). Daha önce seçim yapan ziyaretçide
  // layout'taki satır içi script <html data-consent="set"> ekler ve CSS çubuğu ilk boyamadan önce gizler.
  const [open, setOpen] = useState(true);
  const acceptRef = useRef(null);
  const reopenedRef = useRef(false);

  useEffect(() => {
    const stored = readConsent();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- localStorage yalnızca tarayıcıda okunabilir
    setConsent(stored);
    if (stored) setOpen(false);

    const onOpen = () => {
      reopenedRef.current = true;
      document.documentElement.removeAttribute("data-consent");
      setOpen(true);
    };
    window.addEventListener(OPEN_CONSENT_EVENT, onOpen);
    return () => window.removeEventListener(OPEN_CONSENT_EVENT, onOpen);
  }, []);

  // Footer'dan yeniden açıldığında odağı çubuğa taşı
  useEffect(() => {
    if (open && reopenedRef.current) {
      reopenedRef.current = false;
      acceptRef.current?.focus();
    }
  }, [open]);

  const choose = (value) => {
    saveConsent(value);
    setConsent(value);
    document.documentElement.setAttribute("data-consent", "set");
    setOpen(false);
    if (value === "denied") {
      if (typeof window.gtag === "function") window.gtag("consent", "update", { analytics_storage: "denied" });
      if (typeof window.clarity === "function") window.clarity("consent", false);
      clearAnalyticsCookies();
    }
  };

  return (
    <>
      {consent === "granted" && (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="afterInteractive" />
          <Script id="google-analytics" strategy="afterInteractive">
            {`
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              window.gtag = gtag;
              gtag('consent', 'default', { analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });
              gtag('js', new Date());
              gtag('config', '${GA_ID}');
            `}
          </Script>
          <Script id="microsoft-clarity" strategy="afterInteractive">
            {`
              (function(c,l,a,r,i,t,y){
                  c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
                  t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
                  y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
              })(window, document, "clarity", "script", "${CLARITY_ID}");
            `}
          </Script>
        </>
      )}

      {open && (
        <section
          aria-labelledby="cerez-baslik"
          className="cookie-banner fixed z-[70] left-4 bottom-4 w-[calc(100%-2rem)] max-w-sm rounded-2xl bg-white border border-gray-200 shadow-2xl p-5 max-lg:p-4 font-inter max-lg:left-3 max-lg:w-[calc(100%-1.5rem)] max-lg:max-w-none max-lg:bottom-[calc(4.5rem+env(safe-area-inset-bottom))]"
        >
          <div className="flex items-start gap-3">
            <span className="w-9 h-9 rounded-full bg-softPink flex items-center justify-center shrink-0" aria-hidden="true">
              <Cookie className="w-5 h-5 text-secondaryColor" />
            </span>
            <div className="flex flex-col gap-1">
              <h2 id="cerez-baslik" className="font-bold text-primaryBlack">
                Çerez tercihiniz
              </h2>
              <p className="text-sm text-gray-600 leading-relaxed">
                Siteyi geliştirmek için analitik çerezler (Google Analytics, Clarity) kullanıyoruz. Onay vermezseniz hiçbiri yüklenmez.{" "}
                <Link href="/cerez-cookie-politikasi" className="text-secondaryColor font-medium underline underline-offset-2">
                  Çerez Politikası
                </Link>
              </p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2 mt-4 max-lg:mt-3">
            <button
              type="button"
              onClick={() => choose("denied")}
              className="rounded-xl border-2 border-gray-300 text-primaryBlack font-semibold text-sm py-2.5 hover:border-gray-400 transition-colors"
            >
              Reddet
            </button>
            <button
              ref={acceptRef}
              type="button"
              onClick={() => choose("granted")}
              className="rounded-xl border-2 border-secondaryColor bg-secondaryColor text-white font-semibold text-sm py-2.5 hover:bg-primaryColor hover:border-primaryColor transition-colors"
            >
              Kabul et
            </button>
          </div>
        </section>
      )}
    </>
  );
}
