"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { ArrowLeft, Check, Phone, RotateCcw } from "lucide-react";
import whatsappIcon from "@/assets/footerIcons/footer_whatsapp.svg";
import { PHONE_DISPLAY, PHONE_URL, whatsappLink } from "@/lib/site";
import { trackEvent } from "@/lib/analytics";

const STEPS = [
  {
    key: "need",
    question: "Neye ihtiyacınız var?",
    options: ["Yeni web sitesi", "E-ticaret sitesi", "Google veya sosyal medya reklamı", "Sosyal medya yönetimi", "SEO (Google'da üst sıralar)", "Logo ve kurumsal kimlik", "Henüz emin değilim"],
  },
  {
    key: "stage",
    question: "İşletmeniz şu an ne durumda?",
    options: ["Yeni kuruluyor", "Faal ama internette pek görünmüyor", "İnternette var, daha fazla müşteri istiyor"],
  },
  {
    key: "timing",
    question: "Ne zaman başlamak istersiniz?",
    options: ["Hemen", "Bir ay içinde", "Şimdilik fiyat araştırıyorum"],
  },
];

// Ana sayfa "proje yön bulucu": 3 kısa soru, cevaplar hazır bir WhatsApp mesajına dönüşür.
// Ziyaretçi boş bir mesaj kutusuyla değil, ne yazacağı belli bir mesajla iletişime geçer.
export default function ProjectWizard() {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState({});
  const headingRef = useRef(null);
  const done = step >= STEPS.length;

  const moveFocus = () => requestAnimationFrame(() => headingRef.current?.focus());

  const choose = (key, value) => {
    const next = { ...answers, [key]: value };
    setAnswers(next);
    setStep((current) => current + 1);
    if (step === STEPS.length - 1) trackEvent("wizard_complete", { need: next.need, stage: next.stage, timing: next.timing });
    moveFocus();
  };

  const back = () => {
    setStep((current) => Math.max(0, current - 1));
    moveFocus();
  };

  const restart = () => {
    setAnswers({});
    setStep(0);
    moveFocus();
  };

  const message = [
    "Merhaba, web sitenizdeki proje formunu doldurdum.",
    `İhtiyacım: ${answers.need ?? "-"}`,
    `İşletmemin durumu: ${answers.stage ?? "-"}`,
    `Başlangıç: ${answers.timing ?? "-"}`,
    "Bilgi almak istiyorum.",
  ].join("\n");

  const current = STEPS[step];

  return (
    <section id="proje-yon-bulucu" aria-labelledby="sihirbaz-baslik" className="px-2 py-14 max-md:py-10 max-md:px-5 font-inter scroll-mt-24">
      <div className="max-w-7xl mx-auto grid grid-cols-[minmax(0,5fr)_minmax(0,7fr)] gap-12 items-center max-lg:grid-cols-1 max-lg:gap-8">
        {/* Sol: açıklama */}
        <div className="flex flex-col gap-4 max-md:gap-3">
          <h2 id="sihirbaz-baslik" className="text-4xl font-bold text-primaryBlack leading-tight max-md:text-[1.75rem] max-md:tracking-tight">
            Nereden başlayacağınızı üç soruda bulalım
          </h2>
          <p className="text-lg text-[#4a4a4a] max-w-md max-md:text-base">
            Seçimlerinize göre size hazır bir mesaj oluşturuyoruz. Tek dokunuşla WhatsApp&apos;tan gönderin, ihtiyacınıza uygun öneriyle dönelim.
          </p>
          <ul className="flex flex-col gap-2 text-primaryBlack max-md:flex-row max-md:flex-wrap max-md:gap-x-4 max-md:gap-y-1.5 max-md:text-sm">
            {["Ücretsiz ve bağlayıcı değil", "Kişisel bilgi istemiyoruz", "Yaklaşık 30 saniye sürer"].map((item) => (
              <li key={item} className="flex items-center gap-2 font-medium">
                <Check className="w-5 h-5 text-primaryColor shrink-0" aria-hidden="true" />
                {item}
              </li>
            ))}
          </ul>
        </div>

        {/* Sağ: soru kartı */}
        <div data-track-location="project_wizard" className="rounded-3xl bg-white border border-primaryColor/15 shadow-[0_24px_60px_-24px_rgba(67,44,138,0.35)] p-8 max-sm:p-5">
          {/* İlerleme */}
          <div className="flex items-center justify-between gap-4 mb-6">
            <div className="flex gap-1.5 grow max-w-56" aria-hidden="true">
              {STEPS.map((s, index) => (
                <span key={s.key} className={`h-1.5 grow rounded-full transition-colors duration-300 ${index < step || done ? "bg-primaryColor" : index === step ? "bg-primaryColor/50" : "bg-gray-200"}`} />
              ))}
            </div>
            <p className="text-sm font-medium text-gray-600" aria-live="polite">
              {done ? "Tamamlandı" : `Soru ${step + 1} / ${STEPS.length}`}
            </p>
          </div>

          {!done ? (
            <fieldset key={current.key} className="animate-in fade-in slide-in-from-right-4 duration-300">
              <legend className="sr-only">{current.question}</legend>
              <h3 ref={headingRef} tabIndex={-1} className="text-2xl font-bold text-primaryBlack mb-5 outline-none max-sm:text-xl">
                {current.question}
              </h3>
              <div className="grid grid-cols-2 gap-3 max-sm:flex max-sm:flex-wrap max-sm:gap-2">
                {current.options.map((option) => {
                  const selected = answers[current.key] === option;
                  return (
                    <button
                      key={option}
                      type="button"
                      onClick={() => choose(current.key, option)}
                      aria-pressed={selected}
                      className="text-left rounded-xl border-2 border-gray-200 px-4 py-3.5 font-medium text-primaryBlack transition-colors hover:border-primaryColor hover:bg-softPink/30 aria-[pressed=true]:border-primaryColor aria-[pressed=true]:bg-softPink/40 max-sm:rounded-full max-sm:py-2.5 max-sm:text-[0.9375rem] active:bg-softPink/40"
                    >
                      {option}
                    </button>
                  );
                })}
              </div>
              {step > 0 && (
                <button type="button" onClick={back} className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-gray-600 hover:text-primaryColor">
                  <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                  Önceki soru
                </button>
              )}
            </fieldset>
          ) : (
            <div className="animate-in fade-in slide-in-from-right-4 duration-300">
              <h3 ref={headingRef} tabIndex={-1} className="text-2xl font-bold text-primaryBlack mb-4 outline-none max-sm:text-xl">
                Mesajınız hazır
              </h3>
              <dl className="rounded-2xl bg-softPink/30 p-5 grid gap-3 mb-6">
                {STEPS.map((s) => (
                  <div key={s.key} className="flex flex-col">
                    <dt className="text-sm text-gray-600">{s.question}</dt>
                    <dd className="font-semibold text-primaryBlack">{answers[s.key]}</dd>
                  </div>
                ))}
              </dl>
              <div className="grid grid-cols-2 gap-3 max-sm:grid-cols-1">
                <a
                  href={whatsappLink(message)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 rounded-xl bg-[#15803d] hover:bg-[#166534] transition-colors text-white font-semibold px-5 py-3.5"
                >
                  <Image src={whatsappIcon} alt="" width={20} height={20} className="w-5 h-5" />
                  WhatsApp&apos;tan gönder
                </a>
                <a href={PHONE_URL} className="flex items-center justify-center gap-2 rounded-xl border-2 border-primaryColor text-primaryColor font-semibold px-5 py-3 hover:bg-softPink/30 transition-colors">
                  <Phone className="w-5 h-5" aria-hidden="true" />
                  {PHONE_DISPLAY}
                </a>
              </div>
              <button type="button" onClick={restart} className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-gray-600 hover:text-primaryColor">
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
                Baştan başla
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
