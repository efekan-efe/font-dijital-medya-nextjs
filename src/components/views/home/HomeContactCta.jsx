import Image from "next/image";
import Link from "next/link";
import { ArrowRight, FileText, Phone } from "lucide-react";
import whatsappIcon from "@/assets/footerIcons/footer_whatsapp.svg";
import { PHONE_DISPLAY, PHONE_URL, whatsappLink } from "@/lib/site";

const steps = [
  { title: "Bize ulaşın", text: "WhatsApp, telefon veya form üzerinden birkaç cümleyle ihtiyacınızı anlatın." },
  { title: "Ücretsiz ön görüşme", text: "İşletmenizi, hedeflerinizi ve mevcut dijital durumunuzu birlikte değerlendirelim." },
  { title: "Size özel teklif", text: "Kapsamı, süreyi ve bütçeyi net olarak yazılı şekilde paylaşalım." },
];

// Ana sayfanın kapanış bölümü: kullanıcıyı tek ekranda üç iletişim kanalına ve "sonra ne olacak" bilgisine yönlendirir.
export default function HomeContactCta() {
  return (
    <section aria-labelledby="iletisim-cta-baslik" className="px-2 py-14 max-md:px-3 max-md:py-8 font-inter">
      <div
        data-track-location="home_cta"
        className="focus-light max-w-7xl mx-auto rounded-3xl bg-gradient-to-br from-secondaryColor via-[#3a2a9c] to-primaryColor text-white p-12 max-lg:p-8 max-sm:px-5 max-sm:py-7 max-sm:rounded-[1.75rem] grid grid-cols-2 gap-x-12 gap-y-8 max-lg:grid-cols-1 max-lg:gap-7 shadow-2xl"
      >
        {/* Mesaj (masaüstü: sol üst) */}
        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-3">
            <h2 id="iletisim-cta-baslik" className="text-4xl font-bold leading-tight max-md:text-[1.75rem] max-md:tracking-tight">
              Projenizi konuşalım, size en uygun yolu birlikte belirleyelim
            </h2>
            <p className="text-white/85 text-lg max-sm:text-base">Web sitesi, reklam veya sosyal medya: nereden başlayacağınızdan emin değilseniz bir mesaj yeterli.</p>
          </div>
        </div>

        {/* İletişim kanalları (masaüstü: sağ sütun; mobilde mesajın hemen altında) */}
        <div className="lg:col-start-2 lg:row-start-1 lg:row-span-2 flex flex-col justify-center gap-3">
          <a
            href={whatsappLink("Merhaba, web sitenizden ulaşıyorum. Projem hakkında görüşmek istiyorum.")}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex items-center gap-4 max-sm:gap-3 max-sm:p-4 rounded-2xl bg-white text-primaryBlack p-5 shadow-lg transition-transform hover:-translate-y-0.5"
          >
            <span className="w-12 h-12 max-sm:w-10 max-sm:h-10 rounded-full bg-[#15803d] flex items-center justify-center shrink-0">
              <Image src={whatsappIcon} alt="" width={24} height={24} className="w-6 h-6" />
            </span>
            <span className="flex flex-col grow">
              <span className="font-bold text-lg max-sm:text-base">WhatsApp&apos;tan yazın</span>
              <span className="text-sm text-gray-600">En hızlı yanıt kanalımız</span>
            </span>
            <ArrowRight className="w-5 h-5 text-[#15803d] transition-transform group-hover:translate-x-1" aria-hidden="true" />
          </a>

          <a href={PHONE_URL} className="group flex items-center gap-4 max-sm:gap-3 max-sm:p-4 rounded-2xl bg-white/10 border border-white/25 p-5 transition-colors hover:bg-white/15">
            <span className="w-12 h-12 max-sm:w-10 max-sm:h-10 rounded-full bg-white/15 flex items-center justify-center shrink-0">
              <Phone className="w-6 h-6" aria-hidden="true" />
            </span>
            <span className="flex flex-col grow">
              <span className="font-bold text-lg max-sm:text-base">Hemen arayın</span>
              <span className="text-sm text-white/80">{PHONE_DISPLAY}</span>
            </span>
            <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" aria-hidden="true" />
          </a>

          <Link href="/iletisim#iletisim-formu" className="group flex items-center gap-4 max-sm:gap-3 max-sm:p-4 rounded-2xl bg-white/10 border border-white/25 p-5 transition-colors hover:bg-white/15">
            <span className="w-12 h-12 max-sm:w-10 max-sm:h-10 rounded-full bg-white/15 flex items-center justify-center shrink-0">
              <FileText className="w-6 h-6" aria-hidden="true" />
            </span>
            <span className="flex flex-col grow">
              <span className="font-bold text-lg max-sm:text-base">Teklif formu doldurun</span>
              <span className="text-sm text-white/80">Detayları yazın, size dönüş yapalım</span>
            </span>
            <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" aria-hidden="true" />
          </Link>
        </div>

        {/* Süreç adımları (masaüstü: sol alt) */}
        <ol className="lg:col-start-1 lg:row-start-2 flex flex-col gap-4 max-sm:gap-3">
          {steps.map((step, index) => (
            <li key={step.title} className="flex items-start gap-3">
              <span className="w-8 h-8 shrink-0 rounded-full bg-white text-secondaryColor font-bold flex items-center justify-center" aria-hidden="true">
                {index + 1}
              </span>
              <span className="flex flex-col">
                <span className="font-semibold">{step.title}</span>
                <span className="text-sm text-white/80">{step.text}</span>
              </span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
