/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "standalone",
  poweredByHeader: false,
  // Sunucu, müşterilerin WordPress siteleriyle paylaşılıyor: build sırasında sayfa üretimi tek çekirdekte
  // yapılsın (biraz daha uzun sürer ama tüm çekirdekleri doldurup diğer siteleri yavaşlatmaz).
  experimental: {
    cpus: 1,
  },
  images: {
    // Yalnızca WebP: AVIF kodlaması sunucuda birkaç kat daha fazla CPU harcıyor (paylaşımlı sunucu)
    formats: ["image/webp"],
    // Bir kez optimize edilen görsel 31 gün önbellekte kalsın, sunucu aynı görseli tekrar tekrar işlemesin
    minimumCacheTTL: 2678400,
    // 2048/3840 px varyantları bu tasarımda gerekmiyor; en pahalı kodlamalar onlar
    deviceSizes: [640, 750, 828, 1080, 1200, 1920],
    // --- SVG AYARLARI (YENİ) ---
    dangerouslyAllowSVG: true,
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
    remotePatterns: [
      // 1. Canlı WordPress Siteniz (Ana Kaynak)
      {
        protocol: "https",
        hostname: "fontdijitalmedya.com",
        port: "", // Port boş bırakılır (standart 443/80)
        pathname: "/wp-content/uploads/**", // WordPress'in standart görsel yolu
      },
      // 2. 'www' ile başlayan versiyon (Garanti olsun diye ekliyoruz)
      {
        protocol: "https",
        hostname: "www.fontdijitalmedya.com",
        port: "",
        pathname: "/wp-content/uploads/**",
      },
      // 3. 'www' ile başlayan versiyon (Garanti olsun diye ekliyoruz)
      {
        protocol: "https",
        hostname: "portal.fontdijitalmedya.com",
        port: "",
        pathname: "/wp-content/uploads/**",
      },
      // 4. Localhost (Geliştirme sırasında yerel resimler için)
      {
        protocol: "http",
        hostname: "localhost",
        // Port ve pathname sildik ki her portta çalışabilsin
      },
      {
        protocol: "https",
        hostname: "portal.fontdijitalmedya.com", // Senin WP adresin
        pathname: "/wp-content/uploads/**",
      },
      // 5. Placeholder görselleri için izin
      {
        protocol: "https",
        hostname: "placehold.co",
        port: "",
        pathname: "/**", // Tüm yollara izin ver
      },
    ],
  },
};

export default nextConfig;
