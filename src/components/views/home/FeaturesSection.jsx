import Image from "next/image";
import TitleBadge from "@/components/ui/TitleBadge";
import teamImage from "@/assets/aboutUs/images/hakkimizda_gorseli.webp";
import FeatureItem from "@/components/ui/FeatureItem";
import { CustomButton } from "@/components/ui/CustomButton";
import SparkleIcon from "@/components/icons/SparkleIcon";

const FeaturesSection = ({ data }) => {
  const neden_biz_kucuk_baslik = data?.neden_biz_kucuk_baslik;
  const neden_biz_buyuk_baslik = data?.neden_biz_buyuk_baslik;
  const neden_biz_aciklama = data?.neden_biz_aciklama;

  const neden_biz_madde_baslik_1 = data?.neden_biz_madde_baslik_1;
  const neden_biz_madde_baslik_2 = data?.neden_biz_madde_baslik_2;
  const neden_biz_madde_baslik_3 = data?.neden_biz_madde_baslik_3;
  const neden_biz_madde_baslik_4 = data?.neden_biz_madde_baslik_4;

  const neden_biz_madde_aciklama_1 = data?.neden_biz_madde_aciklama_1;
  const neden_biz_madde_aciklama_2 = data?.neden_biz_madde_aciklama_2;
  const neden_biz_madde_aciklama_3 = data?.neden_biz_madde_aciklama_3;
  const neden_biz_madde_aciklama_4 = data?.neden_biz_madde_aciklama_4;

  const featureItemData = [
    {
      title: neden_biz_madde_baslik_1,
      description: neden_biz_madde_aciklama_1,
    },
    {
      title: neden_biz_madde_baslik_2,
      description: neden_biz_madde_aciklama_2,
    },
    {
      title: neden_biz_madde_baslik_3,
      description: neden_biz_madde_aciklama_3,
    },
    {
      title: neden_biz_madde_baslik_4,
      description: neden_biz_madde_aciklama_4,
    },
  ];


  return (

    <section data-reveal className="max-w-7xl w-full mx-auto flex justify-center items-center gap-2 md:gap-8 font-inter px-2 py-14 max-lg:flex-col max-md:py-10 max-md:px-5">
      {/* Sol Resim Alanı */}
      <div className="feature-image flex justify-center items-center w-full max-w-xl h-full max-lg:items-start max-lg:hidden">
        <Image className="w-full h-auto" src={teamImage} alt="Bir ekip tablet üzerinde proje planını birlikte inceliyor" sizes="(min-width: 1024px) 560px, 300px" />
      </div>

      {/* Sağ İçerik Alanı */}
      <div className="w-full flex flex-col gap-2 md:gap-3">
        <div className="w-full flex flex-col gap-1">
          <div className="feature-badge">
            <TitleBadge>
              <p className="text-primaryBlack w-full font-medium text-sm md:text-base" dangerouslySetInnerHTML={{ __html: neden_biz_kucuk_baslik }}></p>
            </TitleBadge>
          </div>

          <h2 className="feature-title text-[1.75rem] leading-tight tracking-tight md:text-4xl font-bold text-primaryBlack" dangerouslySetInnerHTML={{ __html: neden_biz_buyuk_baslik }}></h2>
        </div>

        <p className="feature-desc text-[#4a4a4a] text-base" dangerouslySetInnerHTML={{ __html: neden_biz_aciklama }}></p>

        {/* Liste Elemanları */}
        <div className="flex flex-col gap-4 mt-2">
          {featureItemData.map((item, index) => (
            <div key={index} className="feature-item">
              <FeatureItem title={item.title} description={item.description} />
            </div>
          ))}
        </div>

        {/* Buton */}
        <div className="feature-btn mt-2 md:mt-4 w-full md:w-auto">
          <CustomButton href="/referanslar" className="w-fit text-base" variant="filledButton" rightComponent={<SparkleIcon className="fill-white" />} leftComponent={<SparkleIcon className="fill-white" />}>
            Bizimle Yükselenler
          </CustomButton>
        </div>
      </div>
    </section>
  );
};

export default FeaturesSection;
