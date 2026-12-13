// GA4 olay gönderimi. gtag yüklenmemişse (reklam engelleyici vb.) sessizce hiçbir şey yapmaz.
export function trackEvent(name, params = {}) {
  if (typeof window === "undefined" || typeof window.gtag !== "function") return;
  window.gtag("event", name, params);
}

// Link hedefinden iletişim kanalını çıkarır: telefon, WhatsApp veya e-posta
export function contactMethodFromHref(href = "") {
  if (href.startsWith("tel:")) return "phone";
  if (href.startsWith("mailto:")) return "email";
  if (/^https?:\/\/(wa\.me|api\.whatsapp\.com|web\.whatsapp\.com)\//.test(href)) return "whatsapp";
  return null;
}
