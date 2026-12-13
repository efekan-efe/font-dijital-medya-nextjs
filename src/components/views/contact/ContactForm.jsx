"use client";

import { useRef, useState } from "react";
// Server Action
import { sendContact } from "@/actions/sendContact";
// Form yardımcıları
import { ELAPSED_FIELD, LIMITS, WHATSAPP_URL, validateContact } from "@/lib/forms";
import { FieldError, HoneypotField, KvkkConsent, focusFirstError, useFormTimer } from "@/components/ui/FormParts";
import { trackEvent } from "@/lib/analytics";
// Icons
import { Loader2, CheckCircle2 } from "lucide-react";

const inputClass =
  "text-primaryBlack px-4 py-3 border border-primaryColor/50 rounded-lg outline-primaryColor transition-all focus:ring-2 focus:ring-primaryColor/20 aria-[invalid=true]:border-red-500";

const ContactForm = () => {
  const container = useRef(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formStatus, setFormStatus] = useState(null); // null | 'success' | 'error'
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

    const clientErrors = validateContact(Object.fromEntries(formData));
    if (Object.keys(clientErrors).length > 0) {
      setErrors(clientErrors);
      setFormError("");
      focusFirstError(form, clientErrors);
      return;
    }

    setIsSubmitting(true);
    setErrors({});
    setFormError("");

    try {
      const result = await sendContact(formData);
      if (result.success) {
        setFormStatus("success");
        trackEvent("generate_lead", { form: "contact", location: "contact_page" });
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

  return (
    <div
      id="iletisim-formu"
      ref={container} data-reveal
      className="w-full min-h-[500px] flex flex-col gap-6 px-5 py-8 border border-primaryColor/50 bg-white rounded-2xl shadow-sm transition-all duration-300 scroll-mt-28"
    >
      {/* BAŞARILI GÖNDERİM DURUMU */}
      {formStatus === "success" ? (
        <div role="status" className="flex flex-col items-center justify-center h-full gap-4 text-center animate-in fade-in zoom-in py-20">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center">
            <CheckCircle2 className="w-10 h-10 text-green-600" aria-hidden="true" />
          </div>
          <h2 className="text-2xl font-bold text-gray-800">Mesajınız Alındı!</h2>
          <p className="text-gray-600 max-w-sm">Bizimle iletişime geçtiğiniz için teşekkür ederiz. Ekibimiz mesajınızı inceleyip en kısa sürede size dönüş yapacaktır.</p>
          <a
            href={`${WHATSAPP_URL}?text=${encodeURIComponent("Merhaba, web sitenizdeki iletişim formundan mesaj gönderdim.")}`}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2 bg-gradient-to-r from-primaryColor to-secondaryColor text-white font-semibold rounded-full px-6 py-3 hover:shadow-lg transition-shadow"
          >
            Daha hızlı yanıt için WhatsApp&apos;tan yazın
          </a>
          <button type="button" onClick={() => setFormStatus(null)} className="text-primaryColor font-medium hover:underline">
            Yeni bir mesaj gönder
          </button>
        </div>
      ) : (
        /* NORMAL FORM DURUMU */
        <>
          <div className="form-header">
            <h2 className="text-primaryColor font-bold text-3xl">Bize Ulaşın</h2>
            <p className="text-primaryBlack">Mesajınız bize iletildikten sonra sizlere en kısa sürede ulaşacağız.</p>
          </div>

          <div className="form-divider bg-primaryColor/25 w-full h-px"></div>

          <form onSubmit={handleSubmit} onChange={handleChange} noValidate className="relative flex flex-col gap-5">
            <HoneypotField />

            {formError && (
              <p role="alert" className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg px-4 py-3">
                {formError}
              </p>
            )}

            <div className="form-item flex flex-col gap-2">
              <label className="text-sm font-medium text-primaryColor" htmlFor="nameSurname">
                Ad Soyad
              </label>
              <input required className={inputClass} placeholder="Ad Soyad" type="text" autoComplete="name" maxLength={LIMITS.name} {...fieldProps("nameSurname")} />
              <FieldError id="nameSurname-error" message={errors.nameSurname} />
            </div>

            <div className="form-item flex flex-col gap-2">
              <label className="text-sm font-medium text-primaryColor" htmlFor="phoneNumber">
                Telefon Numarası <span className="font-normal text-gray-600">(isteğe bağlı)</span>
              </label>
              <input className={inputClass} placeholder="5XX XXX XX XX" type="tel" inputMode="tel" autoComplete="tel" maxLength={LIMITS.phone} {...fieldProps("phoneNumber")} />
              <FieldError id="phoneNumber-error" message={errors.phoneNumber} />
            </div>

            <div className="form-item flex flex-col gap-2">
              <label className="text-sm font-medium text-primaryColor" htmlFor="emailAddress">
                E-Posta Adresiniz
              </label>
              <input required className={inputClass} placeholder="ornek@gmail.com" type="email" inputMode="email" autoComplete="email" maxLength={LIMITS.email} {...fieldProps("emailAddress")} />
              <FieldError id="emailAddress-error" message={errors.emailAddress} />
            </div>

            <div className="form-item flex flex-col gap-2">
              <label className="text-sm font-medium text-primaryColor" htmlFor="message">
                Mesajınız
              </label>
              <textarea required rows={5} className={`${inputClass} resize-none`} placeholder="Mesajınızı yazınız..." maxLength={LIMITS.message} {...fieldProps("message")} />
              <FieldError id="message-error" message={errors.message} />
            </div>

            <KvkkConsent idPrefix="contact" error={errors.kvkk} className="form-item" />

            <button
              disabled={isSubmitting}
              className="form-item bg-gradient-to-r from-primaryColor to-secondaryColor text-white text-lg py-4 cursor-pointer rounded-lg hover:shadow-lg transition-shadow font-semibold flex justify-center items-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
              type="submit"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" /> Gönderiliyor...
                </>
              ) : (
                "Mesaj Gönder"
              )}
            </button>
          </form>
        </>
      )}
    </div>
  );
};

export default ContactForm;
