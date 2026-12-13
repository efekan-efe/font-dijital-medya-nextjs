"use server";

import { Resend } from "resend";
import { LIMITS, KVKK_FIELD, clamp, escapeHtml, normalizePhone, singleLine, validateContact } from "@/lib/forms";
import { isRateLimited, looksLikeSpam, mailConfig } from "@/lib/formGuard";

export async function sendContact(formData) {
  const values = {
    nameSurname: formData.get("nameSurname"),
    phoneNumber: formData.get("phoneNumber"),
    emailAddress: formData.get("emailAddress"),
    message: formData.get("message"),
    [KVKK_FIELD]: formData.get(KVKK_FIELD),
  };

  const fieldErrors = validateContact(values);
  if (Object.keys(fieldErrors).length > 0) {
    return { success: false, message: "Lütfen işaretli alanları kontrol edin.", fieldErrors };
  }

  // Bot gibi görünen gönderimlerde e-posta atma ama botu uyarma
  if (looksLikeSpam(formData)) {
    return { success: true, message: "Mesajınız başarıyla gönderildi!" };
  }

  if (await isRateLimited("contact")) {
    return { success: false, message: "Kısa sürede çok fazla mesaj gönderildi. Lütfen birkaç dakika sonra tekrar deneyin veya bize WhatsApp'tan yazın." };
  }

  const name = singleLine(values.nameSurname, LIMITS.name);
  const email = clamp(values.emailAddress, LIMITS.email);
  const phone = normalizePhone(values.phoneNumber) ?? "-";
  const message = clamp(values.message, LIMITS.message);

  const { fromAddress, to } = mailConfig();
  const resend = new Resend(process.env.RESEND_API_KEY);

  try {
    const { error } = await resend.emails.send({
      from: `Font İletişim Formu <${fromAddress}>`,
      to,
      replyTo: email,
      subject: `Yeni İletişim Mesajı: ${name}`,
      html: `
        <h3>Yeni bir iletişim formu mesajı aldınız!</h3>
        <p><strong>Ad Soyad:</strong> ${escapeHtml(name)}</p>
        <p><strong>Telefon:</strong> ${escapeHtml(phone)}</p>
        <p><strong>E-posta:</strong> ${escapeHtml(email)}</p>
        <p><strong>Mesaj:</strong></p>
        <p>${escapeHtml(message).replace(/\r?\n/g, "<br>")}</p>
        <p style="color:#697586;font-size:12px">Gönderen KVKK Aydınlatma Metni'ni onayladı.</p>
      `,
      text: `Ad Soyad: ${name}\nTelefon: ${phone}\nE-posta: ${email}\n\nMesaj:\n${message}\n\nGönderen KVKK Aydınlatma Metni'ni onayladı.`,
    });

    // Resend hata fırlatmaz, { error } döner
    if (error) {
      console.error("İletişim formu e-postası gönderilemedi:", error);
      return { success: false, message: "Mesajınız şu an gönderilemedi. Lütfen tekrar deneyin veya bize WhatsApp'tan yazın." };
    }

    return { success: true, message: "Mesajınız başarıyla gönderildi!" };
  } catch (error) {
    console.error("İletişim formu e-postası gönderilemedi:", error);
    return { success: false, message: "Mesajınız şu an gönderilemedi. Lütfen tekrar deneyin veya bize WhatsApp'tan yazın." };
  }
}
