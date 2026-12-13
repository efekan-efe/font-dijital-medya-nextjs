// Form doğrulama ve temizleme yardımcıları.
// Saf fonksiyonlar: hem client bileşenlerinde hem Server Action'larda kullanılır.

export const LIMITS = {
  name: 100,
  phone: 20,
  email: 254,
  message: 5000,
  website: 200,
};

// Formlar arasında ortak olan alan adları
export const HONEYPOT_FIELD = "company";
export const ELAPSED_FIELD = "elapsedMs";
export const KVKK_FIELD = "kvkk";

export { WHATSAPP_URL } from "@/lib/site";

export function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// Kırpar ve en fazla `max` karaktere indirir
export function clamp(value, max) {
  return String(value ?? "")
    .trim()
    .slice(0, max);
}

// Satır sonu içermemesi gereken alanlar (konu satırına giren ad gibi)
export function singleLine(value, max) {
  return clamp(String(value ?? "").replace(/[\r\n\t]+/g, " "), max);
}

export function isValidEmail(value) {
  const email = String(value ?? "").trim();
  return email.length <= LIMITS.email && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
}

// Türkiye odaklı, toleranslı telefon normalizasyonu.
// Geçersizse null döner. Örn: "0532 389 16 58" -> "+905323891658"
export function normalizePhone(value) {
  const raw = String(value ?? "").trim();
  if (!raw) return null;
  const digits = raw.replace(/\D/g, "");
  if (digits.length === 10) return `+90${digits}`;
  if (digits.length === 11 && digits.startsWith("0")) return `+9${digits}`;
  if (digits.length === 12 && digits.startsWith("90")) return `+${digits}`;
  if (raw.startsWith("+") && digits.length >= 8 && digits.length <= 15) return `+${digits}`;
  return null;
}

// "isletmeniz.com", "www.isletmeniz.com.tr", "https://çiçek.com/sayfa" gibi değerleri kabul eder
export function isValidWebsite(value) {
  const site = String(value ?? "").trim();
  return site.length <= LIMITS.website && /^(https?:\/\/)?([\p{L}\p{N}-]+\.)+[\p{L}]{2,}(\/\S*)?$/iu.test(site);
}

function isChecked(value) {
  return value === "on" || value === "true" || value === true;
}

const MESSAGES = {
  nameRequired: "Lütfen adınızı ve soyadınızı yazın.",
  nameTooLong: `Ad soyad en fazla ${LIMITS.name} karakter olabilir.`,
  emailInvalid: "Lütfen geçerli bir e-posta adresi yazın (örn. isim@firma.com).",
  phoneInvalid: "Lütfen geçerli bir telefon numarası yazın (örn. 0532 123 45 67).",
  messageRequired: "Lütfen mesajınızı yazın.",
  messageTooLong: `Mesaj en fazla ${LIMITS.message} karakter olabilir.`,
  websiteInvalid: "Lütfen geçerli bir web sitesi adresi yazın (örn. isletmeniz.com).",
  kvkkRequired: "Devam etmek için KVKK Aydınlatma Metni'ni onaylamanız gerekiyor.",
};

// İletişim formu: { nameSurname, phoneNumber, emailAddress, message, kvkk }
export function validateContact(values) {
  const errors = {};
  const name = String(values.nameSurname ?? "").trim();
  const phone = String(values.phoneNumber ?? "").trim();
  const message = String(values.message ?? "").trim();

  if (name.length < 2) errors.nameSurname = MESSAGES.nameRequired;
  else if (name.length > LIMITS.name) errors.nameSurname = MESSAGES.nameTooLong;

  if (phone && (phone.length > LIMITS.phone || !normalizePhone(phone))) errors.phoneNumber = MESSAGES.phoneInvalid;

  if (!isValidEmail(values.emailAddress)) errors.emailAddress = MESSAGES.emailInvalid;

  if (!message) errors.message = MESSAGES.messageRequired;
  else if (message.length > LIMITS.message) errors.message = MESSAGES.messageTooLong;

  if (!isChecked(values[KVKK_FIELD])) errors[KVKK_FIELD] = MESSAGES.kvkkRequired;

  return errors;
}

// Ücretsiz analiz formu: { websitesi, eposta_adresi, kvkk }
export function validateAnalysis(values) {
  const errors = {};
  if (!isValidWebsite(values.websitesi)) errors.websitesi = MESSAGES.websiteInvalid;
  if (!isValidEmail(values.eposta_adresi)) errors.eposta_adresi = MESSAGES.emailInvalid;
  if (!isChecked(values[KVKK_FIELD])) errors[KVKK_FIELD] = MESSAGES.kvkkRequired;
  return errors;
}
