// components/showcase/TemplateCard.jsx
import Image from "next/image";
import { CheckCircle2, ExternalLink, Eye, MessageCircle } from "lucide-react";
import { CustomButton } from "@/components/ui/CustomButton";
import { whatsappLink } from "@/lib/site";

const TemplateCard = ({ image, title, description, features, link, price, onPreview }) => {
  return (
    <div className="group flex flex-col gap-4 border border-primaryColor/20 hover:border-primaryColor/80 transition-all duration-300 rounded-t-[20px] rounded-b-xl p-3 font-inter bg-white shadow-sm hover:shadow-md h-full">
      {/* GÖRSEL ALANI - Tıklanabilir Yapı */}
      <button
        type="button"
        onClick={() => onPreview(link, title)} // Tıklanınca Modalı Tetikle
        aria-label={`${title} tasarımını önizle`}
        style={{ scrollbarWidth: "none" }}
        className="block text-left relative border border-gray-100 rounded-t-[18px] w-full h-[250px] overflow-hidden group-hover:opacity-90 transition-opacity cursor-pointer"
      >
        <Image src={image || "/placeholder.jpg"} alt="" fill sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" className="object-cover object-top hover:object-bottom transition-all duration-[3s] ease-in-out" />

        {/* Fiyat veya Paket Rozeti */}
        <div className="absolute top-3 right-3 bg-primaryColor text-white text-xs font-semibold px-2 py-1 rounded-full shadow-sm z-10">{price}</div>

        {/* Hover Efekti: Göz İkonu Çıksın */}
        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center z-20">
          <div className="bg-white/20 backdrop-blur-sm text-white px-4 py-2 rounded-full flex items-center gap-2 border border-white/30 transform translate-y-4 group-hover:translate-y-0 transition-transform">
            <Eye className="w-4 h-4" aria-hidden="true" />
            <span className="text-sm font-medium">Önizle</span>
          </div>
        </div>
      </button>

      <div className="flex flex-col gap-3 flex-grow">
        <h3 className="text-primaryBlack text-lg leading-[120%] font-bold group-hover:text-primaryColor transition-colors">{title}</h3>
        <p className="text-[#555] text-sm leading-[140%]">{description}</p>

        {/* Özellikler Alanı */}
        <div className="flex flex-col gap-2 bg-gray-50 rounded-lg p-2.5 border border-gray-100 mt-auto">
          <h4 className="text-xs font-semibold text-primaryColor flex items-center gap-1">Öne Çıkan Özellikler</h4>
          <ul className="flex flex-col gap-1">
            {features.map((feature, idx) => (
              <li key={idx} className="flex items-center gap-1.5 text-xs text-gray-600">
                <CheckCircle2 className="w-3.5 h-3.5 text-green-500" />
                {feature}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="pt-2">
        {/* Buton yine direkt linke gider */}
        <div className="flex flex-col gap-2">
          <CustomButton
            href={whatsappLink(`Merhaba, "${title}" tasarımını beğendim. İşletmem için benzer bir web sitesi hakkında bilgi almak istiyorum.`)}
            external
            data-track-location="template_card"
            iconLeft={MessageCircle}
            size="lg"
            variant="filledButton"
            className="w-full py-3 px-4 text-sm text-center rounded-xl"
          >
            Bu Tasarımı İstiyorum
          </CustomButton>
          <CustomButton href={link} external iconRight={ExternalLink} size="lg" variant="emptyButton" className="w-full py-2.5 px-4 text-sm text-center rounded-xl">
            Canlı Demoyu İncele
          </CustomButton>
        </div>
      </div>
    </div>
  );
};

export default TemplateCard;
