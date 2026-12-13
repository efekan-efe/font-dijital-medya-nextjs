"use server";

import { Resend } from "resend";
import { LIMITS, KVKK_FIELD, clamp, escapeHtml, validateAnalysis } from "@/lib/forms";
import { isRateLimited, looksLikeSpam, mailConfig } from "@/lib/formGuard";

export async function sendAnalysis(formData) {
  const values = {
    websitesi: formData.get("websitesi"),
    eposta_adresi: formData.get("eposta_adresi"),
    [KVKK_FIELD]: formData.get(KVKK_FIELD),
  };

  const fieldErrors = validateAnalysis(values);
  if (Object.keys(fieldErrors).length > 0) {
    return { success: false, message: "Lütfen işaretli alanları kontrol edin.", fieldErrors };
  }

  // Bot gibi görünen gönderimlerde e-posta atma ama botu uyarma
  if (looksLikeSpam(formData)) {
    return { success: true, message: "Analiz talebiniz başarıyla alındı!" };
  }

  if (await isRateLimited("analysis")) {
    return { success: false, message: "Kısa sürede çok fazla talep gönderildi. Lütfen birkaç dakika sonra tekrar deneyin veya bize WhatsApp'tan yazın." };
  }

  const website = clamp(values.websitesi, LIMITS.website);
  const email = clamp(values.eposta_adresi, LIMITS.email);

  const { fromAddress, to } = mailConfig();
  const resend = new Resend(process.env.RESEND_API_KEY);

  try {
    const { error } = await resend.emails.send({
      from: `Analiz Talebi <${fromAddress}>`,
      to,
      replyTo: email,
      subject: "🚀 Yeni Ücretsiz Analiz Talebi!",
      html: `
        <h2>Yeni Bir Potansiyel Müşteri Var!</h2>
        <p><strong>Web Sitesi:</strong> ${escapeHtml(website)}</p>
        <p><strong>E-posta:</strong> ${escapeHtml(email)}</p>
        <p style="color:#697586;font-size:12px">Gönderen KVKK Aydınlatma Metni'ni onayladı.</p>
      `,
      text: `Web Sitesi: ${website}\nE-posta: ${email}\n\nGönderen KVKK Aydınlatma Metni'ni onayladı.`,
    });

    // Resend hata fırlatmaz, { error } döner
    if (error) {
      console.error("Analiz talebi e-postası gönderilemedi:", error);
      return { success: false, message: "Talebiniz şu an gönderilemedi. Lütfen tekrar deneyin veya bize WhatsApp'tan yazın." };
    }

    return { success: true, message: "Analiz talebiniz başarıyla alındı!" };
  } catch (error) {
    console.error("Analiz talebi e-postası gönderilemedi:", error);
    return { success: false, message: "Talebiniz şu an gönderilemedi. Lütfen tekrar deneyin veya bize WhatsApp'tan yazın." };
  }
}
