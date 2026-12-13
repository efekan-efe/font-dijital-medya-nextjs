// components/showcase/LivePreviewModal.jsx
"use client";

import { X, ExternalLink, Loader2, MessageCircle } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { whatsappLink } from "@/lib/site";

const TITLE_ID = "canli-onizleme-baslik";

const LivePreviewModal = ({ url, title, onClose }) => {
  const [isLoading, setIsLoading] = useState(true);
  const closeButtonRef = useRef(null);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  // Açılınca: kaydırmayı kilitle, kapat butonuna odaklan, Esc ile kapat.
  // Kapanınca: odağı modalı açan öğeye geri ver.
  useEffect(() => {
    const previouslyFocused = document.activeElement;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    const onKeyDown = (event) => {
      if (event.key === "Escape") onCloseRef.current();
    };
    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = "";
      document.removeEventListener("keydown", onKeyDown);
      if (previouslyFocused instanceof HTMLElement) previouslyFocused.focus();
    };
  }, []);

  return (
    <div role="dialog" aria-modal="true" aria-labelledby={TITLE_ID} data-lenis-prevent className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="bg-white w-full h-[90vh] max-w-6xl rounded-2xl flex flex-col overflow-hidden shadow-2xl relative">
        {/* Modal Üst Bar (Header) */}
        <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-gray-100 bg-white">
          <h2 id={TITLE_ID} className="font-semibold text-gray-800 flex items-center gap-2 min-w-0">
            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse shrink-0" aria-hidden="true"></span>
            <span className="truncate">{title} - Canlı Önizleme</span>
          </h2>

          <div className="flex items-center gap-2 shrink-0">
            <a
              href={whatsappLink(`Merhaba, "${title}" tasarımını beğendim. İşletmem için benzer bir web sitesi hakkında bilgi almak istiyorum.`)}
              target="_blank"
              rel="noopener noreferrer"
              data-track-location="preview_modal"
              className="flex items-center gap-1.5 text-xs font-semibold text-white bg-gradient-to-r from-primaryColor to-secondaryColor px-3 py-2 rounded-lg"
            >
              <MessageCircle className="w-4 h-4" aria-hidden="true" />
              Bu Tasarımı İstiyorum
            </a>

            {/* Tam Ekranda Aç Butonu */}
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:flex items-center gap-1 text-xs font-medium text-primaryColor hover:bg-primaryColor/10 px-3 py-2 rounded-lg transition-colors"
            >
              Yeni Sekmede Aç <ExternalLink className="w-3 h-3" aria-hidden="true" />
            </a>

            {/* Kapat Butonu */}
            <button
              ref={closeButtonRef}
              type="button"
              onClick={onClose}
              aria-label="Önizlemeyi kapat"
              className="p-2 hover:bg-red-50 text-gray-500 hover:text-red-500 rounded-full transition-colors"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Iframe Alanı */}
        <div className="relative flex-grow w-full bg-gray-50">
          {isLoading && (
            <div className="absolute inset-0 flex flex-col items-center justify-center text-gray-600 gap-2" role="status">
              <Loader2 className="w-8 h-8 animate-spin text-primaryColor" aria-hidden="true" />
              <span className="text-sm font-medium">Site Yükleniyor...</span>
            </div>
          )}
          <iframe
            src={url}
            className="w-full h-full border-none"
            onLoad={() => setIsLoading(false)}
            title={`${title} canlı önizleme`}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            sandbox="allow-same-origin allow-scripts allow-forms allow-popups" // Güvenlik ayarları
          />
        </div>
      </div>

      {/* Dışarı tıklayınca kapatmak için overlay click handler */}
      <div className="absolute inset-0 -z-10" onClick={onClose} aria-hidden="true"></div>
    </div>
  );
};

export default LivePreviewModal;
