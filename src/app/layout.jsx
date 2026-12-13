import Header from "@/components/layout/Header";
import UpperHeader from "@/components/layout/UpperHeader";
import Footer from "@/components/layout/Footer";
import "./globals.css";
import localFont from "next/font/local";
import MobileHeader from "@/components/layout/MobileHeader";
import LazyContactWidget from "@/components/contact-widget/LazyContactWidget";
import RevealObserver from "@/components/layout/RevealObserver";
import IconSprite from "@/components/icons/IconSprite";
import SmoothScroll from "@/components/layout/SmoothScroll";
import ConversionTracking from "@/components/layout/ConversionTracking";
import CookieConsent from "@/components/consent/CookieConsent";
import { CONSENT_KEY, CONSENT_VERSION } from "@/lib/consent";

// İlk boyamadan önce çalışır: ziyaretçi daha önce çerez tercihi yaptıysa <html data-consent="set"> ekler,
// böylece sunucuda basılan çerez çubuğu hiç görünmez (JS yüklenmesini beklemeden).
const consentBootScript = `try{var c=JSON.parse(localStorage.getItem("${CONSENT_KEY}")||"null");if(c&&c.version===${CONSENT_VERSION})document.documentElement.setAttribute("data-consent","set")}catch(e){}`;

// Inter, yalnızca Türkçe karakterler + 400–700 ağırlıklarıyla tek dosya (~43 KB; Google'ın latin + latin-ext
// dosyaları toplam ~133 KB'tı). Yeniden üretmek/ağırlık eklemek için: node scripts/fetch-font-subset.mjs
const inter = localFont({
  src: "./fonts/inter-tr-400-700.woff2",
  weight: "400 700",
  style: "normal",
  display: "swap",
  variable: "--font-inter",
  fallback: ["system-ui", "Arial", "sans-serif"],
});

export const metadata = {
  metadataBase: new URL("https://www.fontdijitalmedya.com"),

  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },

  verification: {
    google: "B3uHCX_poeHLPrlFj_T8rfh6ollSe50qRA_Kxu5GQK0",
  },

  title: {
    default: "Font Dijital Medya",
    template: "%s | Font Dijital Medya",
  },
  description: "Dijitalin Yeni Fontu - Profesyonel Web Tasarım ve Dijital Pazarlama Ajansı",

  openGraph: {
    type: "website",
    locale: "tr_TR",
    url: "https://fontdijitalmedya.com",
    siteName: "Font Dijital Medya",
    // ▼▼▼ MANUEL TANIMLAMA KISMI ▼▼▼
    images: [
      {
        url: "/opengraph-image.jpg", // public klasöründeki dosya yolu
        width: 1200,
        height: 630,
        alt: "Font Dijital Medya",
      },
    ],
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="tr" className={`${inter.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: consentBootScript }} />
      </head>
      <body className="overflow-x-hidden">
        <a
          href="#icerik"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:bg-white focus:text-primaryBlack focus:px-4 focus:py-2 focus:rounded-lg focus:shadow-lg"
        >
          İçeriğe geç
        </a>
        <IconSprite />
        <RevealObserver />
        <SmoothScroll />
        <ConversionTracking />
        {/* --- DESKTOP HEADER GRUBU --- */}
        {/* max-lg:hidden ekledik. Böylece mobilde bu alan tamamen yok olur, çakışma yapmaz. */}
        <div className="absolute top-0 w-full z-50">
          <UpperHeader />
          <span className="max-lg:hidden">
            <Header />
          </span>
        </div>

        {/* --- MOBİL HEADER --- */}
        {/* Sahneye aldık! Kendi içinde lg:hidden olduğu için desktopta görünmez. */}
        <MobileHeader />

        {/* Main içeriği */}
        <main id="icerik" tabIndex={-1} className="outline-none">
          {children}
        </main>

        {/* Footer */}
        <div data-track-location="footer">
          <Footer />
        </div>

        {/* Mobil alt çubuk + masaüstü "Bize Ulaşın" menüsü */}
        <LazyContactWidget />

        {/* Çerez onayı: GA4 ve Clarity yalnızca onaydan sonra yüklenir */}
        <CookieConsent />
      </body>
    </html>
  );
}
