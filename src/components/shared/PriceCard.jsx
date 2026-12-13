import Image from "next/image";
import ServiceTick from "@/assets/icons/service_tick.svg";
import { MessageCircle } from "lucide-react";
import { CustomButton } from "../ui/CustomButton";
import { whatsappLink } from "@/lib/site";

const PriceCard = ({ icon: Icon, colors, title, description, features, bestSeller }) => {
  return (
    <div className={`max-w-[300px] min-h-[425px] w-full h-full flex flex-col justify-between p-3 gap-4 shadow relative ${bestSeller ? "border-[3px] border-primaryColor" : "border border-primaryColor/25"}  rounded-2xl `}>
      {bestSeller && (
        <span className="absolute -top-[15px] left-1/2 translate-x-[-50%] bg-gradient-to-r from-primaryColor to-secondaryColor text-white font-medium py-1.5 px-4 text-sm rounded-lg whitespace-nowrap">En Popüler</span>
      )}
      <div style={{ background: `linear-gradient(${colors[0]}, ${colors[1]})` }} className="p-2 rounded-full w-12 h-12 min-w-12 min-h-12">
        <Icon className="w-full h-full fill-none stroke-white" aria-hidden="true" />
      </div>
      <div className="flex flex-col gap-2">
        <h3 className="text-primaryBlack text-xl font-bold leading-6">{title}</h3>
        <p className="text-primaryBlack text-sm leading-[22px]">{description}</p>
      </div>
      <div className="bg-primaryColor/25 h-px w-full"></div>
      <ul className="list-none flex flex-col gap-3">
        {features.map((feature, index) => (
          <li key={index} className="flex justify-start items-center gap-2">
            <Image className="w-[18px] h-[18px] min-w-[18px] min-h-[18px]" src={ServiceTick} alt="" />
            <p className="text-primaryBlack text-sm">{feature}</p>
          </li>
        ))}
      </ul>
      <CustomButton
        href={whatsappLink(`Merhaba, "${title}" paketi hakkında bilgi ve teklif almak istiyorum.`)}
        external
        data-track-location="price_card"
        iconLeft={MessageCircle}
        variant={bestSeller ? "filledButton" : "emptyButton"}
        size="lg"
        className="w-full mt-auto text-base"
      >
        Bu Paket İçin Teklif Al
      </CustomButton>
    </div>
  );
};

export default PriceCard;
