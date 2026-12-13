// Site genelindeki iletişim bilgileri: telefon, WhatsApp, e-posta ve adres için tek kaynak.
// Not: Açık adres ve Google İşletme Profili linki netleşince ADDRESS ve MAPS_URL güncellenmeli.

export const PHONE_E164 = "+905323891658";
export const PHONE_DISPLAY = "+90 532 389 16 58";
export const PHONE_URL = `tel:${PHONE_E164}`;

export const EMAIL = "info@fontdijitalmedya.com";
export const EMAIL_URL = `mailto:${EMAIL}`;

export const WHATSAPP_URL = "https://wa.me/905323891658";

export const ADDRESS = "Seyhan / Adana / Türkiye";
const MAPS_QUERY = "Font Dijital Medya, Seyhan, Adana";
export const MAPS_URL = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(MAPS_QUERY)}`;
export const MAPS_EMBED_URL = `https://maps.google.com/maps?q=${encodeURIComponent(MAPS_QUERY)}&output=embed`;

// Önceden doldurulmuş mesajla WhatsApp linki
export function whatsappLink(text) {
  return text ? `${WHATSAPP_URL}?text=${encodeURIComponent(text)}` : WHATSAPP_URL;
}

// WP yazar adı e-posta adresi olarak gelirse (kullanıcı adı ifşası) yerine marka adını göster
export function authorDisplayName(name) {
  const value = typeof name === "string" ? name.trim() : "";
  return value && !value.includes("@") ? value : "Font Dijital Medya";
}
