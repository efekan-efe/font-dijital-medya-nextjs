import { MessageCircle, Phone } from "lucide-react";
import { CustomButton } from "./CustomButton";
import { PHONE_URL, whatsappLink } from "@/lib/site";

const FaqCallUs = () => {
  return (
    <div className="max-w-7xl mx-auto w-full h-full flex flex-col gap-3 p-5 border border-primaryColor rounded-t-2xl">
      <div className="flex justify-between items-center flex-wrap gap-3">
        <div className="flex flex-col text-primaryColor leading-7">
          <h3 className="text-xl font-semibold">Sorunuz mu var?</h3>
          <p className="text-primaryColor">Cevabını bulamadığınız sorularınız mı var? Lütfen yandaki butonu kullanarak bize ulaşın.</p>
        </div>

        <div className="flex flex-wrap gap-3" data-track-location="faq">
          <CustomButton href={PHONE_URL} className="w-fit" variant="emptyButton" iconLeft={Phone}>
            Hemen Arayın
          </CustomButton>
          <CustomButton href={whatsappLink("Merhaba, SSS sayfanızda cevabını bulamadığım bir sorum var.")} external className="w-fit" variant="filledButton" iconLeft={MessageCircle}>
            WhatsApp&apos;tan Sorun
          </CustomButton>
        </div>
      </div>
    </div>
  );
};

export default FaqCallUs;
