"use client";

import { useRef } from "react";
import TitleBadge from "@/components/ui/TitleBadge";
import ReferenceCard from "@/components/shared/ReferenceCard";
import { referenceData } from "../../../../data/reference-data";


const ReferenceCards = () => {
  const container = useRef(null);


  return (
    <div ref={container} data-reveal className="w-full h-full flex flex-col justify-center items-stretch gap-8 max-w-7xl mx-auto pb-5 font-inter">
      <div className="w-full flex flex-col justify-center items-center gap-1">
        <div className="ref-header">
          <TitleBadge>
            <p className="text-primaryBlack w-full font-medium">
              <span className="text-primaryColor px-1">Neden</span>
              Bizi Tercih Etmelisiniz
            </p>
          </TitleBadge>
        </div>
        <h2 className="ref-title w-full text-4xl font-bold text-primaryBlack text-center max-md:text-3xl">
          Dijitalde
          <span className="text-primaryColor mx-1">Müşteri Kazanmaya</span> Bugün Başlayın
        </h2>
      </div>

      <div className="flex justify-center items-stretch flex-wrap gap-4">
        {referenceData.map((card, index) => (
          <div key={index} className="ref-card-item flex">
            <ReferenceCard image={card.image} title={card.title} description={card.description} customerReview={card.customerReview} link={card.link} preload={index === 0} />
          </div>
        ))}
      </div>
    </div>
  );
};

export default ReferenceCards;
