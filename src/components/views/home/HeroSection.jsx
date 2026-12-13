"use client";

import { useState } from "react";
import { getImageProps } from "next/image";
import { CustomButton } from "@/components/ui/CustomButton";
import Badge from "@/components/ui/Badge";
import hero_image_pattern from "@/assets/homepage/images/hero_image_pattern.png";
import { Search, Rocket, StarIcon, Loader2, CheckCircle2, Zap, TrendingUp, ThumbsUp, MessageCircle } from "lucide-react";
import { sendAnalysis } from "@/actions/sendAnalysis";
import { ELAPSED_FIELD, LIMITS, validateAnalysis } from "@/lib/forms";
import { whatsappLink } from "@/lib/site";
import { trackEvent } from "@/lib/analytics";
import { goToAnalysisForm } from "@/components/layout/SmoothScroll";
import { FieldError, HoneypotField, KvkkConsent, focusFirstError, useFormTimer } from "@/components/ui/FormParts";

const EMPTY_PIXEL = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";

// Hero, sayfanın ilk ekranı (LCP alanı): değer önerisi tek ve sabit, JS yüklenmeden de görünür.
// WP'deki 1. slayt alanları ana mesajı, 2-4. slaytların kısa başlıkları öne çıkan maddeleri oluşturur.
const HeroSection = ({ data }) => {
  const badgeText = data?.hero_kucuk_baslik_1;
  const title = data?.hero_buyuk_baslik_1 || "Dijitalde Büyümeniz İçin Web ve Reklam Çözümleri";
  const description = data?.hero_aciklama_1;

  const highlights = [
    { icon: TrendingUp, text: data?.hero_kucuk_baslik_2 },
    { icon: Zap, text: data?.hero_kucuk_baslik_3 },
    { icon: ThumbsUp, text: data?.hero_kucuk_baslik_4 },
  ].filter((item) => item.text && String(item.text).trim() !== "");

  const form_basligi = data?.form_basligi;
  const form_aciklamasi = data?.form_aciklamasi;
  const wpResim = data?.form_arka_plan_gorseli;
  const arkaPlanGorseli = wpResim && isNaN(wpResim) ? wpResim : hero_image_pattern;
  const { props: heroImage } = getImageProps({
    src: arkaPlanGorseli,
    alt: "",
    fill: true,
    loading: "eager",
    fetchPriority: "high",
    sizes: "(min-width: 1280px) 760px, (min-width: 1024px) 60vw, 600px",
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formStatus, setFormStatus] = useState(null);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const getElapsed = useFormTimer();

  // Kullanıcı bir alanı düzelttiğinde o alanın hatasını kaldır
  const handleChange = (event) => {
    const { name } = event.target;
    if (errors[name]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    formData.set(ELAPSED_FIELD, String(getElapsed()));

    const clientErrors = validateAnalysis(Object.fromEntries(formData));
    if (Object.keys(clientErrors).length > 0) {
      setErrors(clientErrors);
      setFormError("");
      focusFirstError(form, clientErrors);
      return;
    }

    setIsSubmitting(true);
    setFormStatus(null);
    setErrors({});
    setFormError("");

    try {
      const result = await sendAnalysis(formData);
      if (result.success) {
        setFormStatus("success");
        trackEvent("generate_lead", { form: "free_analysis", location: "hero" });
        form.reset();
      } else {
        setFormStatus("error");
        setErrors(result.fieldErrors ?? {});
        setFormError(result.message);
        if (result.fieldErrors) focusFirstError(form, result.fieldErrors);
      }
    } catch {
      setFormStatus("error");
      setFormError("Bağlantı hatası oluştu. Lütfen tekrar deneyin veya bize WhatsApp'tan yazın.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const fieldProps = (name) => ({
    name,
    id: name,
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": errors[name] ? `${name}-error` : undefined,
  });

  const heroInputClass =
    "px-3 py-2 text-gray-900 rounded-lg border border-gray-200 focus:border-primaryColor focus:ring-2 focus:ring-primaryColor/20 outline-none transition-all aria-[invalid=true]:border-red-500";

  return (
    <section className="heroSection relative w-full font-inter pt-36 pb-6 max-lg:pt-0 max-lg:pb-2">
      {/* Mobil/tablet: ızgara deseni (saf CSS; görsel indirmez, LCP'yi geciktirmez), aşağı doğru kaybolur */}
      <div aria-hidden="true" className="hero-grid lg:hidden absolute inset-x-0 top-0 h-[34rem] [mask-image:linear-gradient(to_bottom,black_35%,transparent)]" />
      <div className="relative max-w-7xl mx-auto px-2 max-lg:px-5 grid gap-12 grid-cols-5 items-center w-full max-xl:gap-5 max-lg:flex max-lg:flex-col max-lg:items-stretch max-lg:gap-8">
        {/* SOL SÜTUN - DEĞER ÖNERİSİ (mobilde sola hizalı, tek ana buton) */}
        <div className="col-span-2 w-full flex flex-col gap-y-3 items-start justify-center py-2 px-1 max-lg:pt-10 max-lg:px-0 max-lg:max-w-xl">
          {badgeText && <Badge icon={Rocket}>{badgeText}</Badge>}

          <h1
            className="mt-1 text-4xl xl:text-5xl max-w-xl leading-[1.15] font-bold tracking-tighter text-primaryBlack max-xl:text-4xl max-lg:text-[2.75rem] max-lg:leading-[1.04] max-lg:tracking-[-0.035em] max-sm:text-[2.3rem]"
            dangerouslySetInnerHTML={{ __html: title }}
          ></h1>

          {description && (
            <p
              className="text-primaryBlack text-lg leading-relaxed max-lg:text-[#4a4a4a] max-lg:text-base max-lg:[&_strong]:text-primaryBlack max-lg:[&_strong]:font-semibold"
              dangerouslySetInnerHTML={{ __html: description }}
            ></p>
          )}

          <div className="flex items-center mt-3 gap-3 flex-wrap max-md:flex-col max-md:items-stretch max-md:w-full max-md:mt-4">
            <div className="relative max-md:w-full">
              <CustomButton
                href="#analysisForm"
                onClick={goToAnalysisForm}
                size="lg"
                variant="filledButton"
                iconLeft={Search}
                className="text-base xl:text-[1.0625rem] max-md:w-full max-md:py-4 max-md:rounded-2xl max-md:shadow-[0_12px_28px_-12px_rgba(92,69,253,0.8)]"
              >
                Ücretsiz Analiz Al
              </CustomButton>
              <div className="max-md:hidden w-fit whitespace-nowrap text-xs absolute -bottom-4 left-1/2 translate-x-[-50%] bg-white border border-primaryColor text-primaryColor font-semibold rounded-full py-1 px-2 pointer-events-none">2 dakika • Ücret yok</div>
            </div>
            {/* Mobil: ikinci büyük buton yerine sade WhatsApp bağlantısı */}
            <a
              href={whatsappLink("Merhaba, web sitenizden ulaşıyorum. Hizmetleriniz hakkında bilgi almak istiyorum.")}
              target="_blank"
              rel="noopener noreferrer"
              data-track-location="hero"
              className="md:hidden flex items-center justify-center gap-2 py-2 font-semibold text-primaryBlack"
            >
              <MessageCircle className="w-5 h-5 text-[#15803d]" aria-hidden="true" />
              ya da WhatsApp&apos;tan yazın
            </a>
            <CustomButton
              href={whatsappLink("Merhaba, web sitenizden ulaşıyorum. Hizmetleriniz hakkında bilgi almak istiyorum.")}
              external
              data-track-location="hero"
              size="lg"
              variant="emptyButton"
              iconLeft={MessageCircle}
              className="max-md:hidden text-base xl:text-[1.0625rem]"
            >
              WhatsApp&apos;tan Yazın
            </CustomButton>
          </div>

          {highlights.length > 0 && (
            <ul className="mt-6 flex flex-col gap-2 max-md:hidden">
              {highlights.map(({ icon: Icon, text }) => (
                <li key={text} className="flex items-center gap-2 text-primaryBlack font-medium max-sm:text-sm">
                  <span className="w-7 h-7 rounded-full bg-primaryColor/10 flex items-center justify-center shrink-0">
                    <Icon className="w-4 h-4 text-secondaryColor" aria-hidden="true" />
                  </span>
                  {text}
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="col-span-3 h-full min-h-[30rem] max-h-[36rem] relative flex items-center justify-center lg:justify-end max-xl:max-h-[31rem] max-lg:col-span-full max-lg:w-full max-lg:max-w-[600px] max-lg:mx-auto max-sm:max-h-fit max-sm:min-h-0">
          <div className="max-sm:hidden w-full h-full ">
            {/* Telefonda (<640px) bu görsel gizli: <picture> ile hiç indirilmez, masaüstünde öncelikli yüklenir */}
            <picture>
              <source media="(max-width: 639px)" srcSet={EMPTY_PIXEL} />
              <source media="(min-width: 640px)" srcSet={heroImage.srcSet} sizes={heroImage.sizes} />
              <img {...heroImage} alt="" className="flex w-full h-full object-contain" />
            </picture>
          </div>
          <form
            id="analysisForm"
            onSubmit={handleSubmit}
            onChange={handleChange}
            noValidate
            className="absolute top-0 right-0 flex flex-col z-10 bg-white p-6 rounded-2xl shadow-xl border border-gray-100 max-w-xs w-full max-sm:max-w-none max-sm:relative max-sm:p-5 max-sm:shadow-[0_20px_50px_-24px_rgba(67,44,138,0.45)] max-sm:border-primaryColor/15 scroll-mt-24"
          >
            {formStatus === "success" ? (
              <div role="status" className="flex flex-col items-center justify-center min-h-64 text-center gap-3 animate-in fade-in zoom-in">
                <CheckCircle2 className="w-16 h-16 text-green-500" aria-hidden="true" />
                <h2 className="text-xl font-bold text-gray-800">Harika! 🎉</h2>
                <p className="text-sm text-gray-600">Analiz talebiniz alındı. En kısa sürede size dönüş yapacağız.</p>
                <a
                  href={whatsappLink("Merhaba, web sitenizden ücretsiz analiz talebi gönderdim.")}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1 bg-primaryColor hover:bg-secondaryColor transition-colors text-white text-sm font-semibold rounded-lg px-4 py-2.5"
                >
                  Daha hızlı yanıt için WhatsApp&apos;tan yazın
                </a>
              </div>
            ) : (
              <>
                <HoneypotField />
                <div className="flex justify-center items-center gap-2 mb-2 max-sm:justify-start">
                  <StarIcon className="max-sm:hidden fill-yellow-300 stroke-1 text-2xl text-yellow-400" aria-hidden="true" />
                  <h2 className="text-2xl font-bold text-gray-800 max-sm:text-xl">{form_basligi || "Ücretsiz Analiz"}</h2>
                  <StarIcon className="max-sm:hidden fill-yellow-300 stroke-1 text-2xl text-yellow-400" aria-hidden="true" />
                </div>
                {form_aciklamasi && <p className="text-sm text-gray-600 leading-5 text-center mb-4 max-sm:text-left" dangerouslySetInnerHTML={{ __html: form_aciklamasi }}></p>}
                {formError && (
                  <p role="alert" className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2 mb-3">
                    {formError}
                  </p>
                )}
                <div className="flex flex-col gap-3">
                  <div className="flex flex-col gap-1">
                    <label className="text-gray-700 text-sm font-medium" htmlFor="websitesi">
                      Web sitenizin adresi
                    </label>
                    <input required type="text" inputMode="url" autoComplete="url" maxLength={LIMITS.website} className={heroInputClass} placeholder="www.isletmeniz.com" {...fieldProps("websitesi")} />
                    <FieldError id="websitesi-error" message={errors.websitesi} />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="text-gray-700 text-sm font-medium" htmlFor="eposta_adresi">
                      E-posta adresiniz
                    </label>
                    <input required type="email" inputMode="email" autoComplete="email" maxLength={LIMITS.email} className={heroInputClass} placeholder="isim@firma.com" {...fieldProps("eposta_adresi")} />
                    <FieldError id="eposta_adresi-error" message={errors.eposta_adresi} />
                  </div>
                  <KvkkConsent idPrefix="analysis" error={errors.kvkk} textClassName="text-xs text-gray-600" />
                </div>

                <button
                  disabled={isSubmitting}
                  type="submit"
                  className="bg-primaryColor hover:bg-secondaryColor transition-colors mt-5 py-2.5 rounded-lg text-white text-center w-full font-semibold text-sm flex justify-center items-center gap-2 disabled:opacity-70"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" /> Gönderiliyor...
                    </>
                  ) : (
                    "Analizimi Başlat"
                  )}
                </button>
              </>
            )}
          </form>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
