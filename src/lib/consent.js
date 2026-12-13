// Çerez onayı: kullanıcının analitik çerez tercihi tarayıcıda saklanır.
// "granted" → Google Analytics ve Microsoft Clarity yüklenir; "denied" veya seçim yoksa hiçbiri yüklenmez.
export const CONSENT_KEY = "fdm-cookie-consent";
export const CONSENT_VERSION = 1;
export const OPEN_CONSENT_EVENT = "fdm:open-cookie-settings";

export function readConsent() {
  try {
    const raw = window.localStorage.getItem(CONSENT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed?.version !== CONSENT_VERSION) return null;
    return parsed.analytics === true ? "granted" : "denied";
  } catch {
    return null;
  }
}

export function saveConsent(value) {
  try {
    window.localStorage.setItem(CONSENT_KEY, JSON.stringify({ version: CONSENT_VERSION, analytics: value === "granted", date: new Date().toISOString() }));
  } catch {
    // Gizli sekme vb. durumlarda kaydedilemezse tercih yalnızca bu ziyaret için geçerli olur
  }
}

// Onay geri çekilince analitik çerezlerini temizle (_ga, _ga_*, _gid, _clck, _clsk)
export function clearAnalyticsCookies() {
  const names = document.cookie.split(";").map((part) => part.split("=")[0].trim());
  const host = window.location.hostname;
  const domains = ["", host, `.${host}`, `.${host.replace(/^www\./, "")}`];
  names
    .filter((name) => /^(_ga|_gid|_gat|_clck|_clsk)/.test(name))
    .forEach((name) => {
      domains.forEach((domain) => {
        document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/${domain ? `; domain=${domain}` : ""}`;
      });
    });
}

export function openCookieSettings() {
  window.dispatchEvent(new Event(OPEN_CONSENT_EVENT));
}
