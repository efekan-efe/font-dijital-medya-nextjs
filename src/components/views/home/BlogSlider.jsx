import Link from "next/link";
import { ChevronRight } from "lucide-react";
import BlogCard from "@/components/shared/BlogCard";
import TitleBadge from "@/components/ui/TitleBadge";
import SnapCarousel from "@/components/ui/SnapCarousel";

// Ana sayfa blog bölümü (sunucu bileşeni). Tek liste: telefonda sonraki kartın ucu görünen kaydırıcı,
// tablette iki, masaüstünde üç kart yan yana. Yazılar bir kez basılır (önceden mobil + masaüstü için iki kez basılıyordu).
export default function BlogSlider({ posts, data }) {
  const blog_kucuk_baslik = data?.blog_kucuk_baslik;
  const blog_buyuk_baslik = data?.blog_buyuk_baslik;

  return (
    <section data-reveal className="max-w-7xl mx-auto flex flex-col gap-8 px-2 py-14 font-inter w-full max-md:py-10 max-md:px-5 max-md:gap-5">
      <div className="w-full flex flex-col justify-center items-center gap-1 shrink-0 max-md:items-start">
        <TitleBadge>
          <p className="text-primaryBlack w-full font-medium" dangerouslySetInnerHTML={{ __html: blog_kucuk_baslik }}></p>
        </TitleBadge>

        <h2
          className="text-3xl md:text-4xl font-bold text-primaryBlack text-center max-md:text-left max-md:text-[1.75rem] max-md:leading-tight max-md:tracking-tight"
          dangerouslySetInnerHTML={{ __html: blog_buyuk_baslik }}
        ></h2>
      </div>

      <div className="w-full">
        <SnapCarousel
          label="Son blog yazıları"
          itemClassName="basis-[86%] sm:basis-[calc((100%-1rem)/2)] lg:basis-[calc((100%-2rem)/3)] [&>a]:max-w-none"
        >
          {posts.map((post) => (
            <BlogCard key={post.id} {...post} />
          ))}
        </SnapCarousel>
        <Link href="/blog" className="mt-4 inline-flex items-center gap-1 font-semibold text-primaryColor lg:mt-6">
          Tüm yazıları görün
          <ChevronRight className="w-4 h-4" aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}
