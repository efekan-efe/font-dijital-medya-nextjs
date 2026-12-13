"use client";

import { useRef } from "react";
import RuleRow from "@/components/ui/RuleRow";
import TitleBadge from "@/components/ui/TitleBadge";

const WorkRules = ({ data }) => {
  const ilkelerimiz_kucuk_baslik = data?.ilkelerimiz_kucuk_baslik;
  const ilkelerimiz_buyuk_baslik = data?.ilkelerimiz_buyuk_baslik;

  const ilkelerimiz_baslik_1 = data?.ilkelerimiz_baslik_1;
  const ilkelerimiz_baslik_2 = data?.ilkelerimiz_baslik_2;
  const ilkelerimiz_baslik_3 = data?.ilkelerimiz_baslik_3;

  const ilkelerimiz_aciklama_1 = data?.ilkelerimiz_aciklama_1;
  const ilkelerimiz_aciklama_2 = data?.ilkelerimiz_aciklama_2;
  const ilkelerimiz_aciklama_3 = data?.ilkelerimiz_aciklama_3;

  const container = useRef(null);

  const workData = [
    {
      title: ilkelerimiz_baslik_1,
      description: ilkelerimiz_aciklama_1,
    },
    {
      title: ilkelerimiz_baslik_2,
      description: ilkelerimiz_aciklama_2,
    },
    {
      title: ilkelerimiz_baslik_3,
      description: ilkelerimiz_aciklama_3,
    },
  ];


  return (
    <div ref={container} data-reveal className="flex flex-col gap-12 px-2 max-w-7xl mx-auto font-inter">
      <div className="w-full flex flex-col justify-center items-center gap-2">
        <div className="rules-header">
          <TitleBadge>
            <p className="text-primaryBlack w-full font-medium" dangerouslySetInnerHTML={{ __html: ilkelerimiz_kucuk_baslik }}></p>
          </TitleBadge>
        </div>
        <h2 className="rules-header w-full text-4xl font-bold text-primaryBlack text-center max-w-xl" dangerouslySetInnerHTML={{ __html: ilkelerimiz_buyuk_baslik }}></h2>
      </div>

      <div className="flex justify-center items-start flex-wrap gap-8">
        {workData.map((work, index) => (
          <div key={index} className="rule-card-wrapper">
            <RuleRow index={index} title={work.title} description={work.description} />
          </div>
        ))}
      </div>
    </div>
  );
};

export default WorkRules;
