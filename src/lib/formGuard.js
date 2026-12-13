// Yalnızca sunucuda (Server Action'larda) kullanılır: spam ve kötüye kullanım koruması.
import { headers } from "next/headers";
import { HONEYPOT_FIELD, ELAPSED_FIELD } from "@/lib/forms";

const MIN_FILL_MS = 3000; // Bundan hızlı doldurulan formlar bot kabul edilir
const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_MAX = 5;

// Not: Bu sayaç sunucu işleminin belleğinde tutulur. Tek instance için yeterlidir;
// birden fazla instance veya yeniden başlatmada sayaç paylaşılmaz/sıfırlanır.
const hits = new Map();

// Gönderim bot gibi görünüyorsa true döner (honeypot dolu veya çok hızlı doldurulmuş).
// Bu durumda e-posta gönderilmez ama kullanıcıya başarı gösterilir.
export function looksLikeSpam(formData) {
  if (String(formData.get(HONEYPOT_FIELD) ?? "").trim() !== "") return true;
  const elapsed = Number(formData.get(ELAPSED_FIELD));
  return !Number.isFinite(elapsed) || elapsed < MIN_FILL_MS;
}

async function getClientIp() {
  const h = await headers();
  const realIp = h.get("x-real-ip");
  if (realIp) return realIp.trim();
  // x-forwarded-for'un ilk değeri istemci tarafından taklit edilebilir;
  // son değer, isteği bize ileten proxy'nin gördüğü adrestir.
  const forwarded = h.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",").pop().trim();
  return null;
}

// Limit aşıldıysa true döner. IP belirlenemezse (proxy başlığı yoksa) herkesi
// tek kovaya toplayıp siteyi kilitlememek için sınırlama uygulanmaz.
export async function isRateLimited(scope) {
  const ip = await getClientIp();
  if (!ip) return false;

  const key = `${scope}:${ip}`;
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < RATE_WINDOW_MS);

  if (recent.length >= RATE_MAX) {
    hits.set(key, recent);
    return true;
  }

  recent.push(now);
  hits.set(key, recent);

  // Bellek şişmesin: arada bir süresi dolmuş kayıtları temizle
  if (hits.size > 1000) {
    for (const [k, times] of hits) {
      if (times.every((t) => now - t >= RATE_WINDOW_MS)) hits.delete(k);
    }
  }
  return false;
}

export function mailConfig() {
  return {
    fromAddress: process.env.RESEND_FROM || "onboarding@resend.dev",
    to: process.env.CONTACT_TO || "adanadijitalmedya@gmail.com",
  };
}
