import { Check } from "lucide-react";

// "Neden Biz" maddesi. Maddeler bir sıra/adım olmadığı için numara yerine onay işareti kullanılır.
const FeatureItem = ({ title, description }) => {
  return (
    <div className="flex items-start gap-3 font-inter">
      <span className="mt-0.5 w-7 h-7 shrink-0 rounded-lg bg-primaryColor flex items-center justify-center" aria-hidden="true">
        <Check className="w-4 h-4 text-white" strokeWidth={3} />
      </span>
      <div className="flex flex-col gap-0.5">
        <h3 className="text-primaryBlack font-bold text-lg leading-snug max-md:text-base">{title}</h3>
        <p className="text-[#12141d]/70 leading-relaxed max-md:text-[0.9375rem]">{description}</p>
      </div>
    </div>
  );
};

export default FeatureItem;
