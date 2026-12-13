// Hizmetler bölümü (sunucu bileşeni). Etkileşimli tek parça "Ücretsiz Analiz Al" butonu (AnalysisFormButton).
import AppointmentSystemIcon from "@/components/icons/AppointmentSystemIcon";
import BrandIdentityIcon from "@/components/icons/BrandIdentityIcon";
import EcommerceIcon from "@/components/icons/EcommerceIcon";
import LandingpageIcon from "@/components/icons/LandingpageIcon";
import QrMenuSystemIcon from "@/components/icons/QrMenuSystemIcon";
import SearchEngineOptIcon from "@/components/icons/SearchEngineOptIcon";
import SocialMediaAdsIcon from "@/components/icons/SocialMediaAdsIcon";
import SocialMediaManagementIcon from "@/components/icons/SocialMediaManagementIcon";
import Link from "next/link";
import TitleBadge from "@/components/ui/TitleBadge";
import { CustomButton } from "@/components/ui/CustomButton";
import { whatsappLink } from "@/lib/site";
import AnalysisFormButton from "@/components/ui/AnalysisFormButton";
import { ArrowRight, ChevronRight, MessageCircle } from "lucide-react";

// showHelp: hizmet ızgarasının altındaki "emin değil misiniz?" kutusu (ana sayfada yerine proje yön bulucu var)
const OurServices = ({ data, showHelp = true }) => {
  const dijital_cozumler_kucuk_baslik = data?.dijital_cozumler_kucuk_baslik;
  const dijital_cozumler_buyuk_baslik = data?.dijital_cozumler_buyuk_baslik;

  const hizmet_baslik_1 = data?.hizmet_baslik_1;
  const hizmet_baslik_2 = data?.hizmet_baslik_2;
  const hizmet_baslik_3 = data?.hizmet_baslik_3;
  const hizmet_baslik_4 = data?.hizmet_baslik_4;
  const hizmet_baslik_5 = data?.hizmet_baslik_5;
  const hizmet_baslik_6 = data?.hizmet_baslik_6;
  const hizmet_baslik_7 = data?.hizmet_baslik_7;
  const hizmet_baslik_8 = data?.hizmet_baslik_8;

  const hizmet_aciklama_1 = data?.hizmet_aciklama_1;
  const hizmet_aciklama_2 = data?.hizmet_aciklama_2;
  const hizmet_aciklama_3 = data?.hizmet_aciklama_3;
  const hizmet_aciklama_4 = data?.hizmet_aciklama_4;
  const hizmet_aciklama_5 = data?.hizmet_aciklama_5;
  const hizmet_aciklama_6 = data?.hizmet_aciklama_6;
  const hizmet_aciklama_7 = data?.hizmet_aciklama_7;
  const hizmet_aciklama_8 = data?.hizmet_aciklama_8;

  const serviceData = [
    {
      icon: EcommerceIcon,
      title: hizmet_baslik_1,
      description: hizmet_aciklama_1,
      link: "/e-ticaret-web-sitesi-kurulumu",
    },
    {
      icon: LandingpageIcon,
      title: hizmet_baslik_2,
      description: hizmet_aciklama_2,
      link: "/kurumsal-web-sitesi",
    },
    {
      icon: SocialMediaManagementIcon,
      title: hizmet_baslik_3,
      description: hizmet_aciklama_3,
      link: "/sosyal-medya-yonetimi",
    },
    {
      icon: SocialMediaAdsIcon,
      title: hizmet_baslik_4,
      description: hizmet_aciklama_4,
      link: "/sosyal-medya-reklamlari",
    },
    {
      icon: SearchEngineOptIcon,
      title: hizmet_baslik_5,
      description: hizmet_aciklama_5,
      link: "/arama-motoru-optimizasyonu-seo",
    },
    {
      icon: AppointmentSystemIcon,
      title: hizmet_baslik_6,
      description: hizmet_aciklama_6,
      link: "/randevu-ve-rezervasyon-sistemi",
    },
    {
      icon: QrMenuSystemIcon,
      title: hizmet_baslik_7,
      description: hizmet_aciklama_7,
      link: "/qr-menu",
    },
    {
      icon: BrandIdentityIcon,
      title: hizmet_baslik_8,
      description: hizmet_aciklama_8,
      link: "/kurumsal-kimlik",
    },
  ];


  return (
    <section data-reveal className="w-full flex flex-col gap-10 px-2 py-14 font-inter relative max-md:py-10 max-md:px-5 max-md:gap-6 bg-softPink/25">
      {/* Başlık Alanı */}
      <div className="services-header w-full flex flex-col justify-center items-center gap-1 max-md:items-start">
        <TitleBadge>
          <p className="text-primaryBlack w-full font-medium pl-1.5">{dijital_cozumler_kucuk_baslik}</p>
        </TitleBadge>
        <h2 className="text-3xl md:text-4xl font-bold text-primaryBlack max-md:text-left max-md:text-[1.75rem] max-md:leading-tight max-md:tracking-tight" dangerouslySetInnerHTML={{ __html: dijital_cozumler_buyuk_baslik }}></h2>
      </div>

      {/* Tek liste: mobil/tablette tek kart içinde satırlar, masaüstünde (lg) 4 sütunlu kartlar. Her öğe tek bir link. */}
      <ul className="w-full max-w-2xl mx-auto rounded-3xl bg-white border border-primaryColor/10 divide-y divide-gray-100 overflow-hidden shadow-[0_16px_40px_-28px_rgba(67,44,138,0.5)] lg:max-w-7xl lg:grid lg:grid-cols-4 lg:gap-x-8 lg:gap-y-10 lg:bg-transparent lg:border-0 lg:divide-y-0 lg:overflow-visible lg:shadow-none lg:rounded-none">
        {serviceData.map(({ icon: Icon, title, description, link }) => (
          <li key={link}>
            <Link
              href={link}
              className="group flex items-center gap-4 px-4 py-4 active:bg-softPink/30 lg:h-full lg:flex-col lg:items-start lg:rounded-2xl lg:bg-white lg:border lg:border-primaryColor/10 lg:p-6 lg:shadow-sm lg:transition-all lg:duration-300 lg:hover:-translate-y-1 lg:hover:shadow-xl lg:hover:border-primaryColor/30"
            >
              <span className="w-11 h-11 rounded-xl bg-softPink flex items-center justify-center shrink-0 lg:w-14 lg:h-14 lg:rounded-2xl lg:transition-colors lg:group-hover:bg-primaryColor">
                <Icon className="text-secondaryColor w-6 h-6 fill-none lg:w-7 lg:h-7 lg:transition-colors lg:group-hover:text-white" aria-hidden="true" />
              </span>
              <span className="flex flex-col min-w-0 grow gap-0.5 lg:gap-2">
                <span className="font-semibold text-primaryBlack leading-snug lg:text-lg lg:font-bold">{title}</span>
                <span className="text-sm text-[#5f5f5f] leading-snug line-clamp-2 lg:line-clamp-none lg:leading-relaxed">{description}</span>
              </span>
              <ChevronRight className="w-5 h-5 text-primaryColor shrink-0 lg:hidden" aria-hidden="true" />
              <span className="hidden lg:inline-flex mt-auto items-center gap-1.5 text-primaryColor text-sm font-semibold">
                Detayları İncele
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
              </span>
            </Link>
          </li>
        ))}
      </ul>

      {/* Kararsız ziyaretçi için ara CTA */}
      {showHelp && (
      <div
        data-track-location="services_help"
        className="services-help w-full max-w-7xl mx-auto flex items-center justify-between gap-6 rounded-2xl bg-white border border-primaryColor/15 px-8 py-6 shadow-sm max-md:flex-col max-md:text-center max-md:px-5"
      >
        <div className="flex flex-col gap-1">
          <p className="text-xl font-bold text-primaryBlack max-sm:text-lg">Hangi hizmetin size uygun olduğundan emin değil misiniz?</p>
          <p className="text-[#5f5f5f]">İşletmenizi kısaca anlatın, ihtiyacınıza göre ücretsiz öneri sunalım.</p>
        </div>
        <div className="flex items-center gap-3 shrink-0 flex-wrap justify-center">
          <AnalysisFormButton className="text-base" />
          <CustomButton
            href={whatsappLink("Merhaba, hangi hizmetin bana uygun olduğu konusunda bilgi almak istiyorum.")}
            external
            variant="emptyButton"
            size="md"
            iconLeft={MessageCircle}
            className="text-base"
          >
            WhatsApp&apos;tan Sorun
          </CustomButton>
        </div>
      </div>
      )}
    </section>
  );
};

export default OurServices;
