"use client";

import { useState } from "react";
import Image from "next/image";
import { Pause, Play } from "lucide-react";
import { CustomButton } from "../ui/CustomButton";
import TitleBadge from "../ui/TitleBadge";
import SparkleIcon from "../icons/SparkleIcon";
import bildem from "@/assets/aboutUs/images/referans_slider_bildem.png";
import dentilion from "@/assets/aboutUs/images/slider_dentilion.webp";
import gano from "@/assets/aboutUs/images/slider_gano.webp";
import greengap from "@/assets/aboutUs/images/slider_greengap.webp";
import istasyapi from "@/assets/aboutUs/images/slider_istasyapi.webp";
import itavista from "@/assets/aboutUs/images/slider_itavista.webp";
import mertmode from "@/assets/aboutUs/images/slider_mertmode.webp";
import psikologasena from "@/assets/aboutUs/images/slider_psikologasena.webp";
import ziel from "@/assets/aboutUs/images/slider_ziel.webp";
import Link from "next/link";

// badge/title verilmezse diğer sayfalardaki varsayılan metinler kullanılır
const ReferenceSlider = ({ badgePrefix = "Neden", badgeText = "Bizi Tercih Etmelisiniz", title = "Dijitalde Müşteri Kazanmaya Bugün Başlayın" }) => {
  const sliderData = [
    {
      link: "https://bilisimdestekmerkezi.com/",
      image: bildem,
      alt: "Bildem Referans Görseli",
    },
    {
      link: "https://canakkaledis.net/",
      image: dentilion,
      alt: "Dentilion Referans Görseli",
    },
    {
      link: "https://ganoucretsizkayit.com/",
      image: gano,
      alt: "Gano Excel Referans Görseli",
    },
    {
      link: "https://greengap.com.tr/",
      image: greengap,
      alt: "Greengap Referans Görseli",
    },
    {
      link: "https://istasyapimarket.com/",
      image: istasyapi,
      alt: "İştaş Yapı Referans Görseli",
    },
    {
      link: "https://itavista.com/",
      image: itavista,
      alt: "İtavista Referans Görseli",
    },
    {
      link: "https://mertmodemedikalgiyim.com/",
      image: mertmode,
      alt: "MertModeMedikal Referans Görseli",
    },
    {
      link: "https://psikologasenakusmus.com/",
      image: psikologasena,
      alt: "Psikolog Asena Küsmüş Referans Görseli",
    },
    {
      link: "https://zielpmglobal.com/",
      image: ziel,
      alt: "Ziel PM Referans Görseli",
    },
  ];

  // Şerit CSS animasyonuyla akar (kaydırıcı kütüphanesi yok). Fareyle üzerine gelince / klavye odağında durur;
  // butonla tamamen durdurulabilir. "Hareketi azalt" tercihinde CSS animasyonu kapatır.
  const [isPaused, setIsPaused] = useState(false);

  return (
    <div
      style={{
        background: "linear-gradient(108deg, #000, #2E2483)",
      }}
      className="focus-light w-full text-white font-inter flex flex-col items-center gap-8 pt-8"
    >
      <div className="flex flex-col items-center gap-4">
        <div className="w-full flex flex-col justify-center items-center gap-1">
          <TitleBadge>
            <p className="text-primaryBlack w-full font-medium max-sm:text-sm">
              <span className="text-primaryColor px-1">{badgePrefix}</span>
              {badgeText}
            </p>
          </TitleBadge>
          <h2 className="w-full text-4xl font-bold text-white text-center max-md:text-3xl max-sm:text-2xl">{title}</h2>
        </div>

        <CustomButton href="/referanslar" className={"text-lg border border-white/50 max-md:text-sm"} leftComponent={<SparkleIcon className="fill-white" />} rightComponent={<SparkleIcon className="fill-white" />} variant="filledButton" size="lg">
          Tüm Referanslarımızı İnceleyin
        </CustomButton>
      </div>

      <div className="w-full relative">
        <div className="marquee overflow-hidden" aria-label="Referans projelerimiz" role="region">
          <ul className="marquee-track flex w-max" data-paused={isPaused ? "true" : undefined}>
            {[...sliderData, ...sliderData].map((slider, index) => {
              const isCopy = index >= sliderData.length; // kesintisiz döngü için ikinci kopya: ekran okuyucudan ve sekme sırasından gizli
              return (
                <li key={index} className="shrink-0 w-[570px] max-sm:w-[82vw] pr-4" aria-hidden={isCopy || undefined}>
                  <Link href={slider.link} target="_blank" rel="noopener noreferrer" tabIndex={isCopy ? -1 : undefined}>
                    <Image src={slider.image} alt={isCopy ? "" : slider.alt} sizes="(max-width: 640px) 82vw, 570px" className="w-full h-auto" />
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
        <button
          type="button"
          onClick={() => setIsPaused((value) => !value)}
          aria-pressed={isPaused}
          className="absolute bottom-3 right-3 z-10 flex items-center gap-1.5 rounded-full bg-black/60 text-white text-xs font-medium px-3 py-2 hover:bg-black/80 transition-colors"
        >
          {isPaused ? <Play className="w-3.5 h-3.5" aria-hidden="true" /> : <Pause className="w-3.5 h-3.5" aria-hidden="true" />}
          {isPaused ? "Kaydırmayı başlat" : "Kaydırmayı durdur"}
        </button>
      </div>
    </div>
  );
};

export default ReferenceSlider;
