"use client";

import { useRef } from "react";
import TitleBadge from "../ui/TitleBadge";
import { CustomButton } from "../ui/CustomButton";
import { MessageCircle, Search } from "lucide-react";
import { whatsappLink } from "@/lib/site";


const Breadcrumb = ({ badgeContent, titleContent, search, searchTerm, onSearchChange }) => {
  const container = useRef(null);


  return (
    <div ref={container} data-reveal className="relative isolate w-full font-inter py-20 px-4 max-md:py-12">
      {/* Izgara deseni saf CSS (önceden arka plan görseliydi ve sayfanın LCP'sini geciktiriyordu); kenarlara doğru kaybolur */}
      <div aria-hidden="true" className="hero-grid absolute inset-0 -z-10 [mask-image:radial-gradient(ellipse_70%_75%_at_50%_45%,black_35%,transparent_80%)]" />
      <div className="w-full flex flex-col justify-center items-center gap-1 max-md:text-sm">
        <div className="crumb-badge">
          <TitleBadge>{badgeContent}</TitleBadge>
        </div>
        <h1 className="crumb-title text-4xl font-bold text-primaryBlack max-w-2xl mx-auto text-center leading-tight max-md:text-3xl max-sm:text-2xl">{titleContent}</h1>
      </div>

      {search && (
        <div className="crumb-search pt-3 pb-1 w-full max-w-[400px] mx-auto relative bg-white rounded-full flex justify-center items-center mt-4">
          <div className="relative w-full">
            <Search className="absolute top-1/2 left-6 translate-y-[-50%] translate-x-[-50%] stroke-primaryColor" aria-hidden="true" />
            <label htmlFor="blogArama" className="sr-only">
              Blog yazılarında ara
            </label>
            <input value={searchTerm} onChange={onSearchChange} className="w-full border-2 border-primaryColor rounded-full h-12 py-3 px-4 pl-12 outline-primaryColor" type="search" name="blogArama" placeholder="Ara..." id="blogArama" />
          </div>
        </div>
      )}

      <div className="crumb-btns flex justify-center items-center gap-4 mt-8 max-sm:flex-col max-sm:gap-2">
        <CustomButton href="/#analysisForm" size="lg" variant="filledButton" iconLeft={Search} className={"max-md:text-sm py-2"}>
          Ücretsiz Analiz Al
        </CustomButton>
        <CustomButton
          href={whatsappLink("Merhaba, web sitenizden ulaşıyorum. Bilgi almak istiyorum.")}
          external
          data-track-location="breadcrumb"
          size="lg"
          variant="emptyButton"
          iconLeft={MessageCircle}
          className="bg-white max-md:text-sm py-2"
        >
          WhatsApp&apos;tan Yazın
        </CustomButton>
      </div>
    </div>
  );
};

export default Breadcrumb;
