"use client"; // Animasyonlar olduğu için burası Client Component kalacak

import { useRef, useState } from "react";
import { MapPin, MessageCircle, Phone } from "lucide-react";
import Breadcrumb from "@/components/shared/Breadcrumb";
import { ADDRESS, MAPS_EMBED_URL, MAPS_URL, PHONE_DISPLAY, PHONE_URL, whatsappLink } from "@/lib/site";
import ContactForm from "@/components/views/contact/ContactForm";
import SocialMediaPanel from "@/components/views/contact/SocialMediaPanel";

const ContactPageContent = () => {
  const container = useRef(null);
  const [showMap, setShowMap] = useState(false);

  const badgeContent = (
    <p className="text-primaryBlack w-full font-medium">
      <span className="text-primaryColor px-1">Dijital Dünya’daki</span>
      Dostunuz
    </p>
  );

  const titleContent = (
    <>
      Dijital Dönüşümüzün İlk Adımı için <br />
      <span className="text-primaryColor px-1">Bize Ulaşın</span>
    </>
  );


  return (
    <div ref={container} data-reveal className="font-inter pb-10 px-2">
      <Breadcrumb badgeContent={badgeContent} titleContent={titleContent} />
      <div className="max-w-7xl mx-auto flex justify-center items-start gap-8 mt-10 max-[1130px]:flex-col">
        <div className="contact-left-col w-full flex flex-col gap-8">
          <ContactForm />
          <SocialMediaPanel />
        </div>
        <div className="contact-map-col w-full flex flex-col gap-6 min-[1131px]:sticky min-[1131px]:top-6">
          {/* Adres ve hızlı iletişim kartı */}
          <div className="rounded-2xl border border-primaryColor/50 bg-white p-6 flex flex-col gap-5">
            <div className="flex flex-col gap-1">
              <h2 className="text-primaryColor font-bold text-2xl">Ofisimiz</h2>
              <p className="text-primaryBlack">Görüşmelerimizi yüz yüze, telefonla veya online olarak planlayabiliriz.</p>
            </div>
            <ul className="flex flex-col gap-4">
              <li className="flex items-start gap-3">
                <span className="w-10 h-10 rounded-full bg-primaryColor/10 flex items-center justify-center shrink-0">
                  <MapPin className="w-5 h-5 text-primaryColor" aria-hidden="true" />
                </span>
                <div className="flex flex-col">
                  <span className="text-sm text-gray-600">Adres</span>
                  <span className="font-medium text-primaryBlack">{ADDRESS}</span>
                  <a href={MAPS_URL} target="_blank" rel="noopener noreferrer" className="text-primaryColor font-medium underline underline-offset-2 w-fit mt-1">
                    Yol tarifi al
                  </a>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <span className="w-10 h-10 rounded-full bg-primaryColor/10 flex items-center justify-center shrink-0">
                  <Phone className="w-5 h-5 text-primaryColor" aria-hidden="true" />
                </span>
                <div className="flex flex-col">
                  <span className="text-sm text-gray-600">Telefon</span>
                  <a href={PHONE_URL} className="font-medium text-primaryBlack hover:text-primaryColor">
                    {PHONE_DISPLAY}
                  </a>
                </div>
              </li>
            </ul>
            <div className="grid grid-cols-2 gap-3 max-sm:grid-cols-1" data-track-location="contact_page">
              <a href={PHONE_URL} className="flex items-center justify-center gap-2 rounded-xl border-2 border-primaryColor text-primaryColor font-semibold py-3">
                <Phone className="w-5 h-5" aria-hidden="true" />
                Hemen Ara
              </a>
              <a
                href={whatsappLink("Merhaba, web sitenizden ulaşıyorum. Bilgi almak istiyorum.")}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 rounded-xl bg-[#15803d] text-white font-semibold py-3 hover:bg-[#166534] transition-colors"
              >
                <MessageCircle className="w-5 h-5" aria-hidden="true" />
                WhatsApp&apos;tan Yazın
              </a>
            </div>
          </div>

          {/* Harita: yalnızca istenince yüklenir (sayfa açılışında Google Maps yüklemez) */}
          <div className="rounded-2xl overflow-hidden border border-primaryColor/20 shadow-lg h-96 max-sm:h-80 bg-softPink/40 relative">
            {showMap ? (
              <iframe
                title="Font Dijital Medya ofis konumu (Google Haritalar)"
                className="w-full h-full"
                src={MAPS_EMBED_URL}
                allowFullScreen
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              ></iframe>
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center gap-3 p-6 text-center">
                <MapPin className="w-10 h-10 text-primaryColor" aria-hidden="true" />
                <p className="text-primaryBlack font-medium">{ADDRESS}</p>
                <button
                  type="button"
                  onClick={() => setShowMap(true)}
                  className="rounded-full bg-gradient-to-r from-primaryColor to-secondaryColor text-white font-semibold px-6 py-3 hover:shadow-lg transition-shadow"
                >
                  Haritayı göster
                </button>
                <p className="text-xs text-gray-600 max-w-xs">Harita Google tarafından sağlanır; gösterildiğinde Google çerezleri kullanılabilir.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ContactPageContent;
