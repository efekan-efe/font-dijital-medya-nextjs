import ReviewCard from "@/components/ui/ReviewCard";
import SnapCarousel from "@/components/ui/SnapCarousel";
import TitleBadge from "@/components/ui/TitleBadge";
import { dummyReviews } from "../../../../data/dummy-reviews";

import { CustomButton } from "@/components/ui/CustomButton";
import SparkleIcon from "@/components/icons/SparkleIcon";
import { ExternalLink } from "lucide-react";

// Ana sayfada gösterilen yorum sayısı (34 kartın hepsi DOM ve görsel yükünü artırıyordu; tamamı Google linkinde)
const HOME_REVIEW_COUNT = 9;

// Google İşletme Profili yorumları sayfası
const GOOGLE_REVIEWS_URL = "https://www.google.com/search?sa=X&sca_esv=552fb68e3d08662a&tbm=lcl&sxsrf=AE3TifPo8VdCvRpR_oGV91lrQDssXi84Lw:1760513944946&q=Font+Dijital+Medya+Reviews&rflfq=1&num=20&stick=H4sIAAAAAAAAAONgkxIxNDCzMDEzNjKyNDWyMDI3MzY2MdrAyPiKUcotP69EwSUzK7MkMUfBNzWlMlEhKLUsM7W8eBErHkkAG4qsyFUAAAA&rldimm=10684632295282763342&hl=en-TR&ved=2ahUKEwiU8L3C2aWQAxXVRPEDHcKtHysQ9fQKegQIWRAF&cshid=1760513956874236&biw=1920&bih=945&dpr=1#lkt=LocalPoiReviews";

const GoogleReviews = ({ data }) => {
  const google_yorumlari_kucuk_baslik = data?.google_yorumlari_kucuk_baslik;
  const google_yorumlari_buyuk_baslik = data?.google_yorumlari_buyuk_baslik;

  return (
    <section data-reveal className="w-full flex flex-col gap-7 px-2 pt-8 pb-14 font-inter relative max-md:px-5 max-md:pt-8 max-md:pb-10 max-md:gap-5">
      {/* Başlık Alanı */}
      <div className="reviews-header w-full flex flex-col justify-center items-center gap-1 max-md:items-start">
        <TitleBadge>
          <p className="text-primaryBlack w-full font-medium" dangerouslySetInnerHTML={{ __html: google_yorumlari_kucuk_baslik }}></p>
        </TitleBadge>
        <h2 className="text-4xl font-bold text-primaryBlack max-md:text-left max-md:text-[1.75rem] max-md:leading-tight max-md:tracking-tight" dangerouslySetInnerHTML={{ __html: google_yorumlari_buyuk_baslik }}></h2>
      </div>

      {/* Slider Alanı - Animasyon için sarmalayıcı div ekledik */}
      <SnapCarousel
        label="Google yorumları"
        className="reviews-slider max-w-7xl mx-auto"
        itemClassName="basis-[86%] sm:basis-[calc((100%-1rem)/2)] lg:basis-[calc((100%-2rem)/3)] [&>*]:w-full"
      >
        {dummyReviews.slice(0, HOME_REVIEW_COUNT).map((review) => (
          <ReviewCard key={review.id} name={review.author.name} image={review.author.avatar} rating={review.rating} date={review.date} comment={review.comment} />
        ))}
      </SnapCarousel>

      {/* Buton Alanı */}
      <a
        href={GOOGLE_REVIEWS_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="md:hidden inline-flex items-center gap-1.5 font-semibold text-primaryColor"
      >
        Google&apos;daki tüm yorumları görün
        <ExternalLink className="w-4 h-4" aria-hidden="true" />
      </a>
      <div className="reviews-btn mx-auto max-md:hidden">
        <CustomButton
          href={GOOGLE_REVIEWS_URL}
          external
          className="mt-4"
          variant="filledButton"
          rightComponent={<SparkleIcon className="fill-white" />}
          leftComponent={<SparkleIcon className="fill-white" />}
        >
          Tüm Google Yorumlarını Görün
        </CustomButton>
      </div>
    </section>
  );
};

export default GoogleReviews;
