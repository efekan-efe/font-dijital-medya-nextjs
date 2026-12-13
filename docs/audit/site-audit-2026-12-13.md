# Font Dijital Medya — Site Denetimi (SEO · GEO · Performans · UX/CRO · Erişilebilirlik · Güvenlik)

- **Tarih:** 2026-12-13
- **Kapsam:** `font-dijital-medya-nextjs` deposu (son commit 2025ea2 – 24 Şub 2026), canlı site `www.fontdijitalmedya.com` / `fontdijitalmedya.com`, headless WP `portal.fontdijitalmedya.com`
- **Yöntem:** Kaynak kod incelemesi, canlı sayfaların HTML çıktısının `curl` ile indirilip analizi, sitemap'teki 79 URL'nin durum kodu taraması, `npm outdated` / `npm audit`, renk kontrast hesaplaması (WCAG formülü).
- **Bu aşamada yapılmayanlar:** Kaynak dosya değişikliği, paket kurulumu, commit. Lighthouse/PSI çalıştırılamadı (aşağıya bakın).

> **Ölçüm notu:** PageSpeed Insights API günlük kota hatası (HTTP 429) verdi. Lokal Lighthouse ve production build, `node_modules` olmadığı için paket kurulumu gerektiriyordu ve bu aşamada yasak olduğundan **çalıştırılmadı**. Core Web Vitals değerleri bu nedenle **doğrulanmadı**; performans bulguları koddan ve canlı sitede ölçülen aktarım boyutlarından çıkarıldı.

---

## 1. Yönetici özeti

1. **Güvenlik açığı olan Next.js sürümü:** lockfile'da `next@16.1.6`; `npm audit` 1 kritik + 4 yüksek seviyeli açık gösteriyor. Bunlardan biri Server Actions için CSRF bypass; site formları tam olarak Server Actions ile çalışıyor. Çözüm: 16.5.1'e güncelleme.
2. **Aynı içerik üç farklı adreste indexlenebilir durumda:** `fontdijitalmedya.com` ve `www.` sürümleri ikisi de 200 dönüyor, birbirine yönlendirmiyor. Canonical'lar iki host arasında karışık. Ayrıca WordPress (`portal.`) robots'ta açık, kendi canonical'ı ve kendi sitemap'iyle tamamen indexlenebilir.
3. **Blog yazarı her yazıda “adanadijitalmedya@gmail.com” olarak görünüyor:** Bu adres aynı zamanda WP giriş kullanıcı adına işaret eden yazar slug'ı. Hem E-E-A-T'yi hem güvenliği zayıflatıyor.
4. **Blog listesi yalnızca tarayıcıda yükleniyor:** Sunucudan gelen HTML'de “Yükleniyor…” yazıyor ve tek bir yazı linki yok. Botlar 50 yazıya iç linkten ulaşamıyor. JSON-LD (Organization/LocalBusiness/FAQ/Article) sitenin hiçbir yerinde yok.
5. **Dönüşüm altyapısı eksik:** İletişim sayfasındaki harita bir placeholder olduğu için 1220 px boş kutu gösteriyor. Formlarda KVKK onayı ve spam koruması yok; gelen e-postada HTML enjeksiyonu mümkün. GA4/Clarity çerez onayı olmadan yükleniyor ve hiçbir dönüşüm olayı (telefon, WhatsApp, form) ölçülmüyor.

---

## 2. Mimari özet

| Konu | Tespit | Kanıt |
|---|---|---|
| Framework | Next.js **16.1.6** (package.json `^16.0.10`, lock 16.1.6), React 19.2.3, Turbopack | `package.json:16-19`, `package-lock.json` |
| Router | **App Router** (`src/app`), route group `(main)`, catch-all `[slug]` | `src/app/(main)/[slug]/page.jsx` |
| Dil | JavaScript/JSX, TypeScript yok | `jsconfig.json` |
| Render | Statik sayfalar: fetch `revalidate: 60` ile ISR. `[slug]`: `revalidate: 0`, yani her istekte dinamik SSR. Blog listesi: client-side fetch (`cache: "no-store"`) | `src/app/page.jsx:12`, `[slug]/page.jsx:26-27`, `BlogPageContent.jsx:70` |
| Veri | WP **REST API** (`/wp-json/wp/v2/pages|posts|media`), WPGraphQL yok. URL'ler 20+ yerde hardcoded, env değişkeni yok | `grep wp-json src` |
| İçerik alanları | ACF (`data.acf.*`), çoğu HTML string; `dangerouslySetInnerHTML` ile basılıyor | `ServiceTemplate.jsx`, `HeroSection.jsx:149-152` |
| SEO verisi | Yoast `yoast_head_json` her sayfada elle `generateMetadata`'ya map'leniyor. Bu blok 12 dosyada kopyalanmış | `src/app/(main)/*/page.jsx` |
| Sitemap/robots | `src/app/sitemap.js` (WP posts+pages, per_page=100), `src/app/robots.js` | |
| Formlar | 2 Server Action, Resend ile Gmail'e e-posta (`onboarding@resend.dev` göndericisi) | `src/actions/*.js` |
| Env | `RESEND_API_KEY` (tek değişken) | `sendContact.js:6` |
| Deploy | `output: "standalone"`. Canlı yanıt başlıkları `platform: hostinger`, `Server: hcdn` → **Hostinger (Node.js)**. WP de Hostinger'da (LiteSpeed, PHP 8.3) | `next.config.mjs:3`, `curl -I` |
| Üçüncü parti | GA4 (`G-D38PTJ791Z`), Microsoft Clarity, `afterInteractive` | `src/app/layout.jsx:89-108` |
| UI | Tailwind v4 (CSS-only config), shadcn (new-york), GSAP+ScrollTrigger, Splide, lucide-react | `globals.css:96-101` |
| Client component sayısı | 27 dosya `"use client"` | `grep -rl '"use client"' src` |

---

## 3. Bulgular tablosu

**Öncelik:** P0 = hemen (güvenlik/indexleme riski) · P1 = bu sprint · P2 = sonraki sprint · P3 = fırsat buldukça.
**Efor:** S < 1 gün · M 1–3 gün · L > 3 gün.

### 3.1 Teknik SEO

| ID | Bulgu | Kanıt | Etki | Efor | Öncelik |
|---|---|---|---|---|---|
| S1 | Apex ve `www` ikisi de 200 dönüyor, host birleştirme yönlendirmesi yok. Canonical'lar karışık: `[slug]` www, `blog`/`iletisim`/`referanslar`/`sss` apex. `metadataBase` layout'ta www, ana sayfada apex. Sitemap ve robots apex. | `curl` → `https://fontdijitalmedya.com/` 200, `https://www.fontdijitalmedya.com/` 200; `layout.jsx:18`; `page.jsx:40,44`; `[slug]/page.jsx:79,96`; `sitemap.js:3`; `robots.js:10`; canlı `post.html` canonical www, sitemap apex | Yüksek | S | **P0** |
| S2 | `portal.fontdijitalmedya.com` tamamen indexlenebilir: robots `Disallow:` boş, sayfa canonical'ı kendisi, Yoast `sitemap_index.xml` yayında. Next sitesinin tüm içeriğinin kopyası. | `curl portal…/robots.txt`; ana sayfada `<link rel="canonical" href="https://portal.fontdijitalmedya.com/">`; `sitemap_index.xml` 200 (post/page/category/author) | Yüksek | S | **P0** |
| S3 | Canonical eksik: ana sayfa, hakkımızda, hizmetler, kvkk, sektörel çözümler, gizlilik, çerez, mesafeli satış | canlı HTML'de `rel="canonical"` yok; kaynakta `alternates` yok (`hakkimizda/page.jsx`, `hizmetler/page.jsx`, `kvkk/page.jsx`, `sektorel-cozumler/page.jsx:4-7` …) | Orta | S | P1 |
| S4 | Title'da marka iki kez geçiyor: Yoast title'ı zaten “- Font Dijital Medya” içeriyor, layout template de “%s \| Font Dijital Medya” ekliyor. Ana sayfa title'ı “Anasayfa - Font Dijital Medya”. | canlı: `Hizmetler - Font Dijital Medya \| Font Dijital Medya`; `layout.jsx:37-40` | Orta | S | P1 |
| S5 | Meta açıklamalar düşük kaliteli, otomatik üretilmiş gibi: “Dijital dönüşümün **hakkımızda** her geçen gün…”, “Blog , dijital…” | canlı `hakkimizda.html`, `blog.html` `<meta name="description">` | Orta | S (içerik) | P2 |
| S6 | `/blog` listesi client-side: SSR HTML'de “Yükleniyor…” var, blog yazısı linki **0**. Botlar yazılara yalnızca sitemap'ten ulaşabiliyor. Tarayıcı 100 yazıyı **tam içerikle** + her ACF görseli için ayrı istek çekiyor. | canlı `blog.html` (27 iç link, hepsi menü/hizmet); `BlogPageContent.jsx:66-110` | Yüksek | M | P1 |
| S7 | Başlık hiyerarşisi bozuk: ana sayfada H1 hero'da değil, “İşinizi Büyüten Dijital Çözümler” bölümünde. Hero başlığı 4 slaytlı loop carousel içinde H2 (klonlarla 10 H2). `ReferenceSlider` CTA başlığı H1: hizmetler 3 H1, hizmet detay 4 H1, hakkımızda 2 H1. | `HeroSection.jsx:147`; `OurServices.jsx:158`; `ReferenceSlider.jsx:85`; `ServiceInfo.jsx:47`; canlı H1 sayımları | Orta | S | P1 |
| S8 | Sitemap: `/blog` iki kez var, `/sektorel-cozumler` yok, `per_page=100` (posts 50, pages 28: limite yaklaşınca sessizce kesilir), statik rotalarda `lastModified: new Date()` | canlı `sitemap.xml` (79 URL, `/blog` x2); `sitemap.js:8,20,57-60`; `X-WP-Total: 50 / 28` | Düşük | S | P2 |
| S9 | Kanibalizasyon şüphesi: aynı niyete çok sayıda sayfa var. Sosyal medya yönetimi: 5+ URL (`sosyal-medya-yonetimi`, `sosyal-medya-yonetim-hizmeti`, `adanada-sosyal-medya-yonetim`, `sosyal-medya-danismanligi-ve-yonetimi`, `adanada-sosyal-medya-danismanligi-ve-yonetimi`). Google reklam: 4. E-ticaret: 6. | canlı `sitemap.xml` | Orta | L (içerik) | P2 — sıralama verisiyle **doğrulanmadı** |
| S10 | Ana sayfada `og:image` yok: Yoast görseli boşsa kod `images: []` dönüyor ve layout'taki varsayılan `/opengraph-image.jpg`'yi eziyor | canlı `home.html` (og:image yok); `page.jsx:48-55` | Düşük | S | P2 |
| S11 | Footer hizmet linkleri sonda `/` ile yazılmış, her tık 308 yönlendirmesi | `data/footer-data.js:12-16`; `curl …/kurumsal-web-sitesi/` → 308 | Düşük | S | P3 |
| S12 | `[slug]` için `revalidate: 0`: her hizmet ve yazı isteği WP'ye 2 paralel istek atıyor, cache yok (TTFB/WP yükü). 404 URL'ler de WP'ye gidiyor. | `[slug]/page.jsx:26-27` | Orta | S | P1 |
| S13 | Hizmet görseli “ID → URL yaması” yanlış host'a (`fontdijitalmedya.com/wp-json`) istek atıyor, her zaman 404. Şu an alan boş olduğu için görünür bir etkisi yok. | `[slug]/page.jsx:154`; `curl` → 404 | Düşük | S | P3 |

### 3.2 GEO (yapay zekâ arama motorları)

| ID | Bulgu | Kanıt | Etki | Efor | Öncelik |
|---|---|---|---|---|---|
| G1 | Sitede **hiç JSON-LD yok**. Yoast'ın schema'sı yalnızca RSC payload içinde string olarak duruyor ve `portal.` URL'lerine işaret ediyor. Organization, LocalBusiness, Service, FAQPage, BreadcrumbList, Article yok. | canlı 9 sayfada `<script type="application/ld+json">` = 0; `svc.html` içinde `yoast-schema-graph` yalnızca `self.__next_f.push` içinde | Yüksek | M | P1 |
| G2 | Blog yazarı “adanadijitalmedya@gmail.com” olarak basılıyor. Yazar/ekip sayfası, Person bilgisi, uzmanlık sinyali yok. | canlı `dijital-pazarlama-nedir`: `Yazar: <span…>adanadijitalmedya@gmail.com`; `BlogContent.jsx:22`; `[slug]/page.jsx:128` | Yüksek | S | **P0** |
| G3 | NAP tutarsız/eksik: üst bar “Adana, Türkiye”, footer “Seyhan / Adana / Türkiye” (`href="#"`). Açık adres, posta kodu, çalışma saatleri, Google İşletme Profili linki yok. Harita placeholder. | `UpperHeader.jsx:29-31`; `footer-data.js:39`; `ContactPageContent.jsx:69` | Orta | S | P1 |
| G4 | `robots.txt` AI tarayıcıları için tanımsız (GPTBot, ClaudeBot, PerplexityBot, Google-Extended). `/llms.txt` 404. | canlı robots.txt; `curl /llms.txt` → 404 | Orta | S | P2 |
| G5 | SSS cevapları tek cümle ve genel (“Doğru stratejilerle görünürlüğünüzü artırırsınız”). Veri `data/dummy-faq.js` içinde hardcoded, WP'den gelmiyor, FAQPage schema yok. Alıntılanabilirlik düşük. | `data/dummy-faq.js:1-30`; `FaqPageContent.jsx:12` | Orta | M | P2 |
| G6 | “Google Yorumları” `dummy-reviews.js` içinde hardcoded (34 kayıt, 2023 tarihli), Google profiline link veya doğrulama yok. Referanslarda somut sonuç/rakam yok (vaka çalışması yok). | `GoogleReviews.jsx:7`; `data/dummy-reviews.js:40-55`; `data/reference-data.js` | Orta | M–L | P2 |

### 3.3 Performans

| ID | Bulgu | Kanıt | Etki | Efor | Öncelik |
|---|---|---|---|---|---|
| P1 | LCP adayı hero görseli `loading="lazy"`, `priority` yok, `sizes="100vw"` (gerçekte ekranın yaklaşık %60'ı). Hero metin/form GSAP `.from({opacity:0})` ile JS yüklenene kadar gizleniyor: LCP gecikmesi ve görsel sıçrama. | canlı `<img alt="Arkaplan Efekti" loading="lazy" … sizes="100vw">`; `HeroSection.jsx:74-96,174` | Yüksek | S | P1 — CWV **doğrulanmadı** |
| P2 | `ServiceTemplate` `"use client"` ve tüm WP sayfa nesnesini (`yoast_head` HTML'i, `_embedded`, author dahil) prop olarak alıyor. Hizmet sayfası HTML'i 195 KB; `yoast_head` 4 kez serialize ediliyor. Ana sayfa HTML'i 396 KB (47 KB gzip). | `ServiceTemplate.jsx:2,16`; canlı `svc.html` boyutu | Orta | M | P1 |
| P3 | Ana sayfa JS: 14 chunk, yaklaşık **283 KB gzip** (GSAP+ScrollTrigger, Splide, React). Her bölüm ayrı ayrı ScrollTrigger kuruyor. | canlı ölçüm (`_next/static/*.js` toplamı) | Orta | M | P2 |
| P4 | Kaynak görseller çok büyük PNG'ler (`serviceBlockImg_3.png` 1.87 MB, `hero_image_pattern.png` 1.49 MB). next/image optimize ediyor ama build ve görsel cache maliyeti yüksek. | `find src/assets -size +300k` | Düşük | S | P3 |
| P5 | GA4 ve Clarity tüm sayfalarda onaysız yükleniyor (performans + yasal, bkz. M2) | `layout.jsx:89-108` | Düşük | S | (M2 ile) |
| P6 | Saha verisi (CrUX) ve Lighthouse skorları alınamadı | PSI 429; build yapılmadı | — | — | **Doğrulanmadı** |

### 3.4 UX/UI ve dönüşüm

| ID | Bulgu | Kanıt | Etki | Efor | Öncelik |
|---|---|---|---|---|---|
| U1 | İlk ekrandaki değer önerisi 5 sn'de bir dönen 4 slaytlı autoplay carousel'de. Mesaj dağılıyor, kullanıcı ilk bakışta “ne, kime, nerede” sorusunun cevabını alamıyor. | `HeroSection.jsx:36-65,121-131` | Orta | M | P2 |
| U2 | CTA tutarsızlığı: hero'daki “Ücretsiz Analiz” WhatsApp'a gidiyor, oysa analiz formu hemen yanında. Header'daki “Ücretsiz Analiz” forma (`/#analysisForm`) gidiyor. “Hemen Görüş” de WhatsApp'a gidiyor (iki buton aynı hedefe). | `HeroSection.jsx:156,162`; `Header.jsx:108` | Orta | S | P1 |
| U3 | İletişim sayfasında Google Maps `src="https://www.google.com/maps/embed?..."` placeholder: masaüstünde 1220 px yüksekliğinde **boş/bozuk kutu** | `ContactPageContent.jsx:67-73`; canlı `iletisim.html` iframe | Yüksek | S | **P0** |
| U4 | Formlar: hata `alert()` ile gösteriliyor, alan bazlı doğrulama yok, KVKK onayı ve aydınlatma linki yok. Başarı ekranında WhatsApp/telefon gibi sonraki adım yok. | `ContactForm.jsx:58-61,89-158`; `HeroSection.jsx:113-116` | Orta | S | P1 |
| U5 | Masaüstü “Hizmetler” menüsü yalnızca hover ile açılıyor (dokunmatik/klavye ile açılmıyor) | `Header.jsx:94-98,118` | Orta | S | P1 (A4 ile) |
| U6 | Sitede kalma süresini artıracak yapılar zayıf: vaka çalışması ve portfolyo detay sayfası yok, blog yazılarında sadece “benzer yazılar”, interaktif araç yok | yapı incelemesi | Orta | L | P2 |
| U7 | Marka kuralları kodla uyuşmuyor: brief'teki ana renk `#5e17eb` ve Poppins; kodda `--color-primaryColor: #5c45fd`, font **Inter**, manifest `theme_color #5c45fd` | `globals.css:97`; `layout.jsx:11-15`; `manifest.js:23` | Orta | M | P2 — **Bana sorular #1** |

### 3.5 İletişim widget'ı

| ID | Bulgu | Kanıt | Etki | Efor | Öncelik |
|---|---|---|---|---|---|
| W1 | Mevcut durum yalnızca sol altta sabit bir WhatsApp görseli. Görsel `portal.` WP'den yükleniyor (WP'ye bağımlı, 128 px), telefon/e-posta/form kısayolu yok, tıklama ölçülmüyor, mobilde `bottom-14` ile içerik üstüne biniyor, odak stili yok. | `layout.jsx:67-70` | Yüksek | M | P1 |

### 3.6 Erişilebilirlik (WCAG 2.1 AA)

| ID | Bulgu | Kanıt | Etki | Efor | Öncelik |
|---|---|---|---|---|---|
| A1 | `text-primaryColor` (#5c45fd) üzerinde `bg-softPink` (#dbd4f5) kontrastı **3.96:1** (< 4.5:1). 4 yerde kullanılıyor. Diğer ana kombinasyonlar geçiyor: beyaz/#5c45fd 5.64, beyaz/#5e17eb 7.51, beyaz/#432c8a 10.68. | kontrast hesabı; `grep "bg-softPink.*text-primaryColor"` → 4 | Orta | S | P1 |
| A2 | Odak stilleri neredeyse yok (`focus-visible` 3 kez). `prefers-reduced-motion` desteği **0**, buna karşın yoğun GSAP ve otomatik dönen carousel'ler var (WCAG 2.2.2 durdurma/duraklatma). | `grep` sayımları; `HeroSection.jsx:125` `autoplay: true` | Orta | M | P1 |
| A3 | Erişilebilir adlar eksik: footer sosyal ikonlarının hepsinin alt metni “sosyal medya ikonları”. Mobil menü aç/kapat butonlarında `aria-label`/`aria-expanded` yok. Harita iframe'inde `title` yok. | `Footer.jsx:41`; `MobileHeader.jsx:203,215`; `ContactPageContent.jsx:67` | Orta | S | P1 |
| A4 | Geçersiz iç içe etkileşim: `<Link><button>` (header CTA). Hover'a bağlı dropdown. | `Header.jsx:108-112`; `CustomButton.jsx:42` | Orta | S | P1 |

### 3.7 Ölçüm ve yasal uyum

| ID | Bulgu | Kanıt | Etki | Efor | Öncelik |
|---|---|---|---|---|---|
| M1 | GA4'te **hiç özel olay yok**: telefon, WhatsApp, e-posta tıklaması ve form gönderimi ölçülmüyor (yalnızca `gtag('config')`) | `grep "gtag(" src` → yalnızca `layout.jsx` | Yüksek | S | P1 |
| M2 | Çerez onay mekanizması yok. GA4 ve Clarity ilk yüklemede onaysız çalışıyor (KVKK Çerez Rehberi'ne göre analitik çerezler açık rıza gerektirir; hukuki görüş değildir) | canlı `home.html` (consent yok); `layout.jsx:89-108` | Yüksek | M | P1 |
| M3 | Formlarda aydınlatma metni linki ve onay kutusu yok. Veriler Resend'in test göndericisi `onboarding@resend.dev` ile kişisel bir Gmail'e gidiyor: domain doğrulanmamış, teslim edilebilirlik riski var, yurt dışına aktarım aydınlatmada belirtilmeli. | `sendContact.js:22-23`; `sendAnalysis.js:19-22` | Orta | S | P1 |

### 3.8 Bakım ve güvenlik

| ID | Bulgu | Kanıt | Etki | Efor | Öncelik |
|---|---|---|---|---|---|
| X1 | `next@16.1.6`: `npm audit` 9 açık (1 kritik, 4 yüksek). Next.js açıkları arasında *null origin ile Server Actions CSRF bypass*, Image Optimization DoS, RSC cache poisoning var. Ayrıca sharp, postcss ve resend→svix→uuid açıkları. `npm audit fix` ile Next 16.5.1'e geçilebilir. | `npm audit --omit=dev`; lockfile | Yüksek | S | **P0** |
| X2 | Form e-postalarında **HTML enjeksiyonu**: kullanıcı girdisi escape edilmeden `html:` içine konuyor. Honeypot, rate-limit ve sunucu tarafı e-posta/uzunluk doğrulaması yok, Resend kotası kötüye kullanılabilir. | `sendContact.js:25-31`; `sendAnalysis.js:24-28` | Yüksek | S | **P0** |
| X3 | WP saldırı yüzeyi: `?author=1` isteği `/author/adanadijitalmedyagmail-com/` adresine yönleniyor (kullanıcı adı ifşası). `wp-login.php` 200. REST'te `ai1wm/v1` (All-in-One WP Migration) namespace'i açık. `/wp/v2/users` 403 (iyi). | `curl` çıktıları | Orta | S | P1 — yedek dosyası erişimi **doğrulanmadı** |
| X4 | Güvenlik başlıkları eksik: HSTS, `X-Frame-Options`/`frame-ancestors`, `Referrer-Policy`, `Permissions-Policy`, `X-Content-Type-Options` yok. `x-powered-by: Next.js` açık. | `curl -I https://www.fontdijitalmedya.com/` | Orta | S | P1 |
| X5 | Ölü kod/hijyen: `ServiceBlocks.jsx`, `ProcessSection.jsx`, `data/dummy-posts.js` hiçbir yerden import edilmiyor. `BlogPageContent.jsx:203-205` production'da `console.log` atıyor. Manifest `/icon.png` ve `/apple-icon.png` 404. `CustomButton`'a yanlış prop (`sizes="lg"`). Varsayılan `public/*.svg` dosyaları duruyor. README create-next-app şablonu. | grep referans sayımı; `curl` 404; `ReferenceSlider.jsx:88`, `ServiceInfo.jsx:63` | Düşük | S | P3 |
| X6 | WP URL'leri 20+ yerde hardcoded, SEO metadata bloğu 12 dosyada kopya. Host düzeltmesi (S1) ve tutarlılık için ortak `lib/site.js` + `lib/wp.js` + `lib/seo.js` gerekli. | `grep -rn "portal.fontdijitalmedya.com" src` | Orta | M | P1 (S1/S3/S4'ün ön koşulu) |
| X7 | `lucide-react` 0.545 → 1.x major sürüm geride (acil değil, breaking change olabilir) | `npm outdated` | Düşük | S | P3 |

---

## 4. Yol haritası (bağımlılık sırasına göre)

### Hızlı kazanımlar (her biri < 1 gün)
1. **K1** Next.js ve bağımlılık güvenlik güncellemesi (X1). Her şeyin tabanı, ilk bu yapılmalı.
2. **K2** Form güvenliği ve KVKK onayı (X2, M3, U4'ün bir kısmı). K1'den sonra.
3. **K4** WordPress tarafı: `portal.` noindex, yazar adı, giriş sertleştirme (S2, G2, X3). Kod dışı, WP panelinden; K3 ile paralel yürüyebilir.
4. **K3** Tek host, ortak site config, canonical ve title düzeltmesi (S1, S3, S4, S8, S10, S11, X6). **Bana sorular #2** cevabına bağlı.
5. **K5** İletişim sayfası harita ve NAP tutarlılığı (U3, G3). **Bana sorular #3** (açık adres) cevabına bağlı.
6. **K6** Güvenlik başlıkları (X4).
7. **K7** Dönüşüm olayı altyapısı (M1). K9 ve K8 buna bağlı.

### Orta vadeli (1–3 gün)
8. **K8** Çerez onayı + Google Consent Mode v2 (M2, P5). K7'den sonra.
9. **K9** Kendi iletişim widget'ımız (W1). K7'den sonra (olay ölçümü).
10. **K10** JSON-LD yapılandırılmış veri (G1, G3). K3 (canonical host) ve K5'ten (NAP) sonra.
11. **K11** Blog listesinin SSR/ISR'a taşınması ve `[slug]` cache'i (S6, S12, S13, X5'teki console.log).
12. **K12** Hero, başlık hiyerarşisi, LCP ve CTA tutarlılığı (S7, P1, U1, U2).
13. **K13** Erişilebilirlik düzeltmeleri (A1–A4, U5).
14. **K14** AI tarayıcı politikası ve `llms.txt` (G4). **Bana sorular #5**'e bağlı.
15. **K15** RSC payload diyeti ve client component azaltma (P2, P3).

### Büyük işler (> 3 gün)
16. **K16** İçerik ve GEO: SSS'nin WP'ye taşınması + FAQPage, vaka çalışmaları/portfolyo detay sayfaları, gerçek yorum kaynağı, kanibalizasyon konsolidasyonu (G5, G6, S9, U6, S5). K10 ve K11'den sonra.
17. **K17** Marka uyumu (renk/font) (U7). **Bana sorular #1** cevabından sonra.
18. **K18** Temizlik ve hijyen (X5, P4, X7). Herhangi bir zamanda, tercihen en son.

---

## 5. Skill envanteri

Bu ortamda tespit edilenler (2026-12-13):

| Kaynak | Skill / plugin | Bu projede kullanım |
|---|---|---|
| Proje `.claude/skills` | **Yok** (`.claude` klasörü yok) | — |
| Yüklü plugin (`~/.claude/plugins/installed_plugins.json`) | `frontend-design@claude-code-plugins` 1.1.1 → skill `frontend-design:frontend-design` | Hero, widget, vaka çalışması sayfası gibi yeni UI'lar |
| Oturumda mevcut plugin skill'leri (`design:*`; `installed_plugins.json`'da görünmüyor, ortam veya organizasyon tarafından sağlanıyor olabilir) | `design:accessibility-review`, `design:design-critique`, `design:ux-copy`, `design:design-system`, `design:design-handoff`, `design:user-research`, `design:research-synthesis` | A11y denetimi, CTA/form metinleri, renk token tutarlılığı |
| Claude Code yerleşik | `code-review`, `simplify`, `security-review`, `run`, `claude-in-chrome`, `dataviz`, `update-config`, `fewer-permission-prompts`, `loop`, `schedule`, `claude-api`, `init` | Güvenlik incelemesi, uygulamayı çalıştırıp görsel doğrulama, PR öncesi inceleme |
| Kişisel senkronize (`~/.claude/skills/synced/…`) | `built-in-browser`, `chrome-browser`, `computer-use`, `deep-research`, `docs`, `docx`, `google-workspace`, `import-memory`, `morning`, `pdf`, `pptx`, `skill-creator`, `xlsx` | `chrome-browser`: canlı sitede Lighthouse/manuel test. `deep-research`: rakip/GEO araştırması. `skill-creator`: aşağıdaki proje skill'ini yazmak için |

**Eksik olan:** Teknik SEO, GEO ve yapılandırılmış veri ya da Next.js+WP'ye özel bir skill **yüklü değil**. Öneri: `skill-creator` ile aşağıdaki proje skill'ini `.claude/skills/seo-geo-nextjs-wp/SKILL.md` olarak oluşturmak.

```markdown
---
name: seo-geo-nextjs-wp
description: Font Dijital Medya Next.js + headless WordPress sitesinde metadata, canonical, JSON-LD, sitemap/robots, llms.txt veya içerik alıntılanabilirliği ile ilgili her değişiklikte kullan. Sayfa eklerken, generateMetadata yazarken veya SEO/GEO denetimi yaparken tetiklenir.
---

# SEO/GEO kuralları (bu repo)

## Tek doğruluk kaynakları
- Site sabitleri: `src/lib/site.js` (SITE_URL, NAP, sosyal profiller). Host'u asla elle yazma.
- WP erişimi: `src/lib/wp.js` (`WP_API_URL` env). `fetch` URL'lerini dosyalara gömme.
- Metadata: `src/lib/seo.js` → `buildMetadata({ wpPage, path, fallback })`. Yoast `yoast_head_json`'u map'ler, canonical'ı `SITE_URL + path` yapar, title'daki tekrar eden markayı temizler.
- JSON-LD: `src/components/seo/JsonLd.jsx` + `src/lib/schema.js` üreticileri (organization, localBusiness, service, faqPage, breadcrumb, article).

## Kontrol listesi (her yeni/değişen sayfa)
1. `generateMetadata` → `buildMetadata` kullanıyor mu? canonical mutlak ve SITE_URL host'unda mı?
2. Sayfada tek bir H1 var mı? Hero başlığı H1 mi?
3. Uygun JSON-LD eklendi mi? Görünür içerikle birebir uyumlu mu (FAQ cevapları sayfada görünmeli)?
4. Sitemap'e giriyor mu? (`src/app/sitemap.js` statik rota listesi)
5. Görsel `alt` anlamlı mı, LCP görseli `priority` mi?
6. GEO: sayfanın ilk paragrafı "kim/ne/nerede/kime" sorusunu 1-2 cümlede yanıtlıyor mu? Somut rakam/kanıt var mı?

## Doğrulama
- `npm run build && npm run start`, sonra `curl -s localhost:3000/<path> | grep -E 'canonical|ld\+json|<h1'`
- Schema: https://validator.schema.org (manuel) ve Google Rich Results Test (manuel)
```

---

## 6. Uygulama kartları

> Her prompt kendi başına çalışır. Ortak bağlam: *Repo kökü `font-dijital-medya-nextjs`. Next.js 16 App Router, JS/JSX, Tailwind v4, içerik headless WP REST'ten (`portal.fontdijitalmedya.com`). Ayrıntılı bulgular: `docs/audit/site-audit-2026-12-13.md`. Repo kuralları için `CLAUDE.md`'yi oku.*
> **Yeni bağımlılık politikası (tüm kartlar):** Açıkça izin verilmedikçe yeni npm paketi ekleme. Gerekiyorsa önce gerekçesini ve boyut etkisini yazıp onay iste.

---

### K1 — Next.js ve bağımlılık güvenlik güncellemesi
- **Beklenen etki:** Kritik/yüksek açıkların kapanması (Server Actions CSRF bypass dahil). Formların güvenli çalışması.
- **Skill:** `security-review` (değişiklik sonrası), `code-review`.
- **Mod:** Doğrudan uygulama (dar kapsamlı).

```text
Bağlam: Bu repo Font Dijital Medya'nın Next.js 16 (App Router, JSX) sitesi. CLAUDE.md ve docs/audit/site-audit-2026-12-13.md (bulgu X1) dosyalarını oku. package-lock.json'da next@16.1.6 var. `npm audit --omit=dev` 9 açık gösteriyor (1 kritik, 4 yüksek): next, sharp, postcss, nanoid, source-map-js, uuid (resend→svix üzerinden), baseline-browser-mapping.

Hedef: Uygulama davranışını değiştirmeden tüm production açıklarını kapatmak.

Kapsam: package.json, package-lock.json. Gerekirse yalnızca derleme hatasını düzeltmek için ilgili kaynak dosya.

Kısıtlar:
- Major sürüm atlama yok (lucide-react 1.x'e GEÇME). next, eslint-config-next ve react/react-dom en son 16.x / 19.x patch-minor'a.
- Yeni paket ekleme.
- `npm audit fix --force` KULLANMA.

Adımlar:
1. `npm ci` ile mevcut kilidi kur, `npm run build` ile başlangıç durumunu kaydet (başarılı/başarısız + uyarılar).
2. `npm install next@^16.5 eslint-config-next@^16.5 react@^19 react-dom@^19 resend@^6` ve ardından `npm audit fix` (force olmadan).
3. `npm audit --omit=dev` çıktısını tekrar al.
4. `npm run lint` ve `npm run build` çalıştır. Hata varsa minimum değişiklikle düzelt.
5. `npm run start`, ardından /, /blog, /iletisim, /web-tasarim ve bir blog yazısı (/dijital-pazarlama-nedir) için `curl -s -o /dev/null -w "%{http_code}"` ile 200 kontrolü yap.

Kabul kriterleri:
- `npm audit --omit=dev` kritik ve yüksek açık göstermiyor (kalan varsa nedenini raporla).
- Build ve lint geçiyor, 5 URL 200 dönüyor.
- Değişiklik özeti: hangi paket hangi sürümden hangi sürüme geçti.

Doğrulama: build/lint çıktısı, audit öncesi/sonrası tablosu. Commit atma; değişiklikleri bana özetle.
```
- **Riskler / geri alma:** Next minor'larında küçük davranış farkları olabilir (cache, image). Geri almak için `git checkout package.json package-lock.json && npm ci` yeterli. Hostinger'da deploy öncesi staging'de deneyin.

---

### K2 — Form güvenliği, spam koruması ve KVKK onayı
- **Beklenen etki:** E-posta HTML enjeksiyonunun ve spam'in engellenmesi, yasal uyum, daha az form sürtünmesi.
- **Skill:** `security-review`, `design:ux-copy` (hata/başarı ve onay metinleri).
- **Mod:** Önce Plan modu (iki form + iki action + UX değişikliği).

```text
Bağlam: Font Dijital Medya Next.js 16 sitesi (CLAUDE.md'yi oku). İki Server Action var: src/actions/sendContact.js ve src/actions/sendAnalysis.js. Resend ile e-posta gönderiyorlar. Kullanıcı girdisi escape edilmeden `html:` şablonuna konuyor (sendContact.js:25-31, sendAnalysis.js:24-28). Formlar: src/components/views/contact/ContactForm.jsx ve src/components/views/home/HeroSection.jsx (id="analysisForm"). Hatalar alert() ile gösteriliyor. KVKK onayı yok. Bulgular: docs/audit/site-audit-2026-12-13.md → X2, M3, U4.

Hedef: Güvenli, spam'e dayanıklı, KVKK onaylı ve kullanıcı dostu iki form.

Kapsam: src/actions/sendContact.js, src/actions/sendAnalysis.js, yeni src/lib/forms.js (ortak doğrulama/escape), ContactForm.jsx, HeroSection.jsx (yalnızca form kısmı).

Kısıtlar:
- Yeni npm paketi yok (escape ve doğrulama için küçük yardımcı fonksiyon yaz; zod EKLEME).
- Görsel tasarım dili korunacak (Tailwind sınıfları, primaryColor). GSAP animasyonlarına dokunma.
- Alıcı adresi ve gönderici şimdilik aynı kalsın, ama `RESEND_FROM` ve `CONTACT_TO` env değişkenlerinden okunsun ve mevcut değerler fallback olsun.

Adımlar:
1. src/lib/forms.js: `escapeHtml`, `isValidEmail`, `normalizePhone` (TR formatı), `clamp(str, max)` yardımcıları.
2. Her iki action'da: tüm alanları trim + uzunluk sınırı (ad 100, telefon 20, e-posta 254, mesaj 5000, web sitesi 200), sunucu tarafı e-posta doğrulaması, HTML'e yalnızca escape edilmiş değer, `text:` sürümü de ekle, `replyTo` = kullanıcının e-postası.
3. Honeypot: formlara görünmez `company` alanı (aria-hidden, tabIndex -1, autocomplete off). Dolu gelirse sessizce başarı dön, e-posta gönderme. Ek olarak gizli `startedAt` zaman damgası: 3 sn'den hızlı gönderim spam sayılır.
4. Basit in-memory rate limit (IP başına 10 dk'da 5 gönderim, `headers()`'tan x-forwarded-for). Not: tek instance için yeterli olduğunu yorumda belirt.
5. KVKK: her iki forma zorunlu onay kutusu: "[KVKK Aydınlatma Metni](/kvkk)'ni okudum, iletişim amacıyla kişisel verilerimin işlenmesini kabul ediyorum." Sunucu tarafında da kontrol et.
6. alert() kaldır: alan altı hata mesajları (aria-describedby, aria-invalid) ve form üstünde role="alert" genel hata. Başarı ekranına "Daha hızlı yanıt için WhatsApp'tan yazın" butonu ekle (https://wa.me/905323891658).
7. Telefon alanına `inputMode="tel"` ve `autoComplete="tel"`, diğerlerine uygun autocomplete değerleri.

Kabul kriterleri:
- `<script>` veya `<img onerror>` içeren mesaj e-postada düz metin olarak görünüyor (escape edilmiş).
- Honeypot dolu gönderim e-posta üretmiyor ama kullanıcıya başarı gösteriyor.
- KVKK kutusu işaretlenmeden form gönderilemiyor (istemci ve sunucu).
- Klavye ile tüm alanlar ve onay kutusu kullanılabiliyor, hata mesajları ekran okuyucuya okunuyor.

Doğrulama: npm run lint && npm run build. Lokal `npm run dev` + RESEND_API_KEY ile 3 test: normal gönderim, XSS payload'u, honeypot. `security-review` skill'ini değişikliklere karşı çalıştır. Commit atma.
```
- **Riskler / geri alma:** In-memory rate limit, Hostinger birden fazla instance çalıştırıyorsa tutarsız olur (yine de zararsız). Tüm değişiklikler 4–5 dosyada, `git restore` ile geri alınabilir.

---

### K3 — Tek host, ortak site config, canonical ve title düzeltmesi
- **Beklenen etki:** Duplicate content sinyallerinin birleşmesi, tüm sayfalarda doğru canonical, temiz title'lar. Sonraki SEO/GEO işlerinin altyapısı.
- **Skill:** Uygun SEO skill'i yok → önce Bölüm 5'teki `seo-geo-nextjs-wp` skill'ini `skill-creator` ile oluşturmak önerilir. Ardından `code-review`.
- **Mod:** **Plan modu** (12+ dosya, yönlendirme kararı).

```text
Bağlam: Font Dijital Medya Next.js 16 App Router sitesi (CLAUDE.md'yi oku). Hem https://fontdijitalmedya.com hem https://www.fontdijitalmedya.com 200 dönüyor, aralarında yönlendirme yok. Canonical'lar karışık: [slug]/page.jsx www kullanıyor, blog/iletisim/referanslar/sikca-sorulan-sorular apex kullanıyor; layout.jsx metadataBase www, src/app/page.jsx apex. Ana sayfa, hakkımızda, hizmetler, kvkk, gizlilik, çerez, mesafeli satış ve sektörel çözümler sayfalarında canonical yok. Title'larda marka iki kez geçiyor ("X - Font Dijital Medya | Font Dijital Medya"). Yoast SEO metadata map'leme bloğu 12 dosyada kopyalanmış. WP URL'leri 20+ yerde hardcoded. Bulgular: docs/audit/site-audit-2026-12-13.md → S1, S3, S4, S8, S10, S11, X6.

KARAR (değiştir): Kanonik host = https://www.fontdijitalmedya.com  ← kullanıcı farklı söylediyse onu kullan.

Hedef: Tek kanonik host; her sayfada mutlak canonical; tek merkezden metadata üretimi; temiz title'lar; doğru sitemap ve robots.

Kapsam:
- Yeni: src/lib/site.js (SITE_URL, SITE_NAME, NAP, SOCIALS), src/lib/wp.js (WP_API_URL = process.env.WP_API_URL ?? "https://portal.fontdijitalmedya.com/wp-json/wp/v2", `wpFetch(path, { revalidate })`, `getPageBySlug`, `getPostBySlug`), src/lib/seo.js (`buildMetadata({ wp, path, fallback })`).
- Değişecek: src/app/layout.jsx, src/app/page.jsx, src/app/(main)/*/page.jsx (12 dosya), src/app/sitemap.js, src/app/robots.js, next.config.mjs (redirects), data/footer-data.js (sondaki / işaretleri).

Kısıtlar:
- Görsel çıktı ve sayfa içerikleri DEĞİŞMEYECEK; yalnızca <head>, veri erişim katmanı ve yönlendirme.
- Yeni paket yok.
- Yoast verisi yoksa mevcut fallback metinleri korunacak.

Adımlar:
1. src/lib/site.js ve src/lib/wp.js oluştur. Tüm `fetch("https://portal.fontdijitalmedya.com/wp-json/...")` çağrılarını wpFetch'e taşı (revalidate değerlerini koru, [slug] hariç: o K11'de ele alınacak).
2. src/lib/seo.js: buildMetadata → title: Yoast title'ındaki " - Font Dijital Medya" ve " | Font Dijital Medya" eklerini temizle (layout template zaten ekliyor). Ana sayfa için `title: { absolute: "Font Dijital Medya | Adana Web Tasarım ve Dijital Pazarlama Ajansı" }` gibi bir absolute title (metni WP'den gelirse onu kullan). description, openGraph (url = SITE_URL+path; og:image boşsa /opengraph-image.jpg'ye düş), twitter, `alternates.canonical = SITE_URL + path`, robots.
3. Tüm sayfaların generateMetadata'sını buildMetadata ile değiştir. sektorel-cozumler'e canonical ekle. layout.jsx ve page.jsx'te metadataBase = SITE_URL.
4. Host yönlendirmesi: next.config.mjs `redirects()` içinde `has: [{ type: "host", value: "fontdijitalmedya.com" }]` → `https://www.fontdijitalmedya.com/:path*`, permanent: true. (Not: Hostinger panelinde de www yönlendirmesi yapılabilir; ikisi çakışırsa döngü olmamalı, test et.)
5. sitemap.js: baseUrl = SITE_URL; WP'den gelen "blog" ve "anasayfa" slug'larını hariç tut (statik /blog zaten var); /sektorel-cozumler'i statik rotalara ekle; posts ve pages için sayfalama (X-WP-TotalPages header'ına göre döngü, per_page=100); statik rotalarda lastModified'ı kaldır.
6. robots.js: sitemap = `${SITE_URL}/sitemap.xml`, `host` alanı ekle. (AI bot kuralları K14'te.)
7. footer-data.js: hizmet linklerinin sonundaki "/" kaldırılacak.

Kabul kriterleri:
- `curl -sI https://fontdijitalmedya.com/hizmetler` (deploy sonrası) → 308/301 www'ya.
- Lokal build'de her sayfanın HTML'inde tam olarak bir `<link rel="canonical" href="https://www.fontdijitalmedya.com/...">` var (/, /hizmetler, /hakkimizda, /blog, /iletisim, /referanslar, /sikca-sorulan-sorular, /sektorel-cozumler, /kvkk, /web-tasarim, /dijital-pazarlama-nedir).
- Hiçbir title'da "Font Dijital Medya" iki kez geçmiyor.
- sitemap.xml'de /blog tek, /sektorel-cozumler var, tüm URL'ler www.
- `grep -rn "portal.fontdijitalmedya.com/wp-json" src` yalnızca src/lib/wp.js'te sonuç veriyor.

Doğrulama: npm run lint && npm run build && npm run start; yukarıdaki URL'ler için `curl -s localhost:3000/<path> | grep -o '<link rel="canonical"[^>]*>\|<title>[^<]*'`. Sitemap'i curl ile kontrol et. Commit atma.
```
- **Riskler / geri alma:** Yanlış host seçimi trafik kaybına yol açabilir. Search Console'da hangi host'un daha çok gösterim aldığına bakıp karar verin (**Bana sorular #2**). Yönlendirme döngüsü riski: Hostinger panel yönlendirmesiyle çakışmasın. Geri alma: `next.config.mjs` redirects bloğunu silmek yönlendirmeyi kaldırır.

---

### K4 — WordPress tarafı: `portal.` noindex, yazar adı, giriş sertleştirme
- **Beklenen etki:** Duplicate content riskinin kapanması, E-E-A-T, saldırı yüzeyinin küçülmesi.
- **Skill:** Kod işi değil (WP admin paneli). Claude'un WP admin erişimi yok, kontrol listesi olarak uygulanmalı. Doğrulama için `chrome-browser` (canlıda manuel kontrol) kullanılabilir.
- **Mod:** Manuel kontrol listesi + Claude ile doğrulama.

```text
Bağlam: Font Dijital Medya'nın headless WordPress'i https://portal.fontdijitalmedya.com (Hostinger, LiteSpeed, Yoast SEO v28). Next.js ön yüzü https://www.fontdijitalmedya.com. Sorunlar (docs/audit/site-audit-2026-12-13.md → S2, G2, X3):
- portal robots.txt `Disallow:` boş; sayfalar self-canonical; Yoast sitemap_index.xml yayında → tüm içerik iki domainde indexlenebilir.
- Blog yazarı Next sitesinde "adanadijitalmedya@gmail.com" görünüyor; ?author=1 → /author/adanadijitalmedyagmail-com/ (kullanıcı adı ifşası).
- wp-login.php erişilebilir; REST'te ai1wm (All-in-One WP Migration) namespace'i açık.

Hedef: WP yalnızca API olarak hizmet versin, indexlenmesin; yazar kimliği profesyonel olsun; giriş sertleşsin.

Bu iş WP panelinde yapılacak. Senden istediğim:
1) Aşağıdaki kontrol listesini adım adım bana uygulatacak şekilde Türkçe ve net yaz (menü yolları dahil).
2) Ben "tamam" dedikten sonra aşağıdaki doğrulama komutlarını çalıştırıp sonucu raporla.

Kontrol listesi içeriği (bunları detaylandır):
a. Yoast → Ayarlar: arama görünürlüğünü kapatmak yerine, portal'ın tüm frontend'ini noindex yapmak. Seçenek 1: Hostinger/LiteSpeed .htaccess ile `/wp-json`, `/wp-content`, `/wp-admin` DIŞINDAKİ tüm yollara `X-Robots-Tag: noindex, nofollow` başlığı (örnek .htaccess bloğu yaz). Seçenek 2: Ayarlar → Okuma → "Arama motorlarını engelle". DİKKAT: bu Yoast'ın REST'teki yoast_head_json robots alanını da noindex yapar. Next tarafı bu alanı kullanmıyor (robots sabit), bunu kodda doğrula: `grep -rn "seo.robots" src`.
b. Yoast XML sitemap'i kapat (Next kendi sitemap'ini üretiyor).
c. Portal ana sayfasını ve WP frontend'ini ön yüze 301 yönlendirmek için opsiyonel .htaccess kuralı (REST/medya hariç).
d. Kullanıcılar → Profil: "Herkese açık görünen ad" = gerçek bir kişi adı veya "Font Dijital Medya Editörü"; mümkünse yeni bir yazar kullanıcısı (e-posta olmayan kullanıcı adı) oluşturup yazıları ona ata. Admin kullanıcı adı e-posta ise yeni admin hesabı oluştur, eskisini sil (içeriği aktar).
e. Yazar arşivlerini kapat (Yoast → Ayarlar → Gelişmiş → Yazar arşivleri) → ?author=1 ifşası kapanır.
f. Giriş sertleştirme: 2FA (Wordfence veya benzeri), wp-login.php'ye rate-limit (LiteSpeed/Hostinger), XML-RPC'yi tamamen kapat.
g. All-in-One WP Migration: kullanılmıyorsa eklentiyi kaldır. Kullanılıyorsa wp-content/ai1wm-backups dizinindeki eski yedekleri sil ve dizin erişimini kontrol et.
h. Kullanılmayan eklenti ve temaları sil, WP çekirdeğini ve eklentileri güncelle.

Doğrulama komutları (sonra çalıştır):
curl -sI https://portal.fontdijitalmedya.com/ | grep -i x-robots
curl -s https://portal.fontdijitalmedya.com/robots.txt
curl -s -o /dev/null -w "%{http_code}\n" https://portal.fontdijitalmedya.com/sitemap_index.xml
curl -s -o /dev/null -w "%{http_code} %{redirect_url}\n" "https://portal.fontdijitalmedya.com/?author=1"
curl -s "https://portal.fontdijitalmedya.com/wp-json/wp/v2/posts?per_page=1&_embed&_fields=_embedded" | grep -o '"name":"[^"]*"' | head -3
curl -s -o /dev/null -w "%{http_code}\n" https://www.fontdijitalmedya.com/web-tasarim   (Next sitesi hâlâ 200 olmalı)

Kabul kriterleri: portal HTML yanıtlarında noindex var; REST API çalışıyor; Next sitesindeki tüm sayfalar 200; yazar adı e-posta değil.
```
- **Riskler / geri alma:** Ayarlar → Okuma ile tüm siteyi engellemek yanlışlıkla Next tarafına yansırsa felaket olur. Bu yüzden önce `seo.robots` kullanılmadığını doğrulayın. `.htaccess` değişikliğini öncesinde yedekleyin. Search Console'da `portal.` property'si varsa kaldırma isteği gönderilebilir.

---

### K5 — İletişim sayfası harita ve NAP tutarlılığı
- **Beklenen etki:** Kırık kutunun kalkması, yerel SEO/GEO için tutarlı NAP, güven.
- **Skill:** `frontend-design:frontend-design` (harita yerine hafif kart tasarımı), `design:ux-copy`.
- **Mod:** Doğrudan uygulama.

```text
Bağlam: Font Dijital Medya Next.js 16 sitesi (CLAUDE.md'yi oku). src/components/views/contact/ContactPageContent.jsx:67-73 Google Maps iframe'inin src'si placeholder ("https://www.google.com/maps/embed?...") ve 1220px yüksekliğinde boş kutu olarak görünüyor; title yok. NAP tutarsız: src/components/layout/UpperHeader.jsx:29-31 "Adana, Türkiye", data/footer-data.js:39 "Seyhan / Adana / Türkiye" (href="#"). Bulgular: docs/audit/site-audit-2026-12-13.md → U3, G3.

Resmi NAP (kullanıcı onayladı, DEĞİŞTİR):
- Ad: Font Dijital Medya
- Adres: [AÇIK ADRES, Seyhan/Adana, posta kodu]
- Telefon: +90 532 389 16 58
- E-posta: info@fontdijitalmedya.com
- Çalışma saatleri: [ör. Pzt–Cum 09:00–18:00]
- Google İşletme Profili URL'si: [URL]
- Google Maps embed URL'si: [maps/embed?pb=... URL]

Hedef: Sitenin her yerinde aynı NAP; çalışan, performanslı harita.

Kapsam: src/lib/site.js (yoksa oluştur: NAP sabiti), UpperHeader.jsx, data/footer-data.js, ContactPageContent.jsx, SocialMediaPanel.jsx (gerekirse).

Kısıtlar: Yeni paket yok. Görsel dil korunacak. Haritayı sayfa yüklenirken yükleme: "facade" uygula (statik kart + "Haritayı göster" butonu → tıklayınca iframe). Alternatif olarak loading="lazy" yeterliyse onu kullan ve nedenini açıkla.

Adımlar:
1. NAP'ı src/lib/site.js'e koy; UpperHeader ve footer bunu kullansın. Footer adres linki = Google İşletme Profili URL'si (target=_blank rel=noopener).
2. ContactPageContent: harita sütunu → adres kartı (adres, saatler, "Yol tarifi al" linki, telefon/WhatsApp butonları) + altında facade'lı iframe (title="Font Dijital Medya ofis konumu", makul yükseklik: masaüstü ~480px, mobil ~320px).
3. iletisim sayfasında NAP metni görünür HTML olarak bulunsun (JSON-LD K10'da eklenecek).

Kabul kriterleri: /iletisim'de boş kutu yok; harita butona basınca yükleniyor; NAP üç yerde birebir aynı; iframe'in title'ı var.

Doğrulama: npm run lint && npm run build; `run` skill'i ile /iletisim'i aç, masaüstü ve 375px ekran görüntüsü al. Commit atma.
```
- **Riskler / geri alma:** Yok denecek kadar az. Adres yanlış girilirse yerel SEO zarar görür; Google İşletme Profili'ndeki adresle birebir aynı olmalı.

---

### K6 — Güvenlik başlıkları
- **Beklenen etki:** Clickjacking, MIME sniffing ve referrer sızıntısına karşı koruma; Best Practices skoru.
- **Skill:** `security-review`.
- **Mod:** Doğrudan uygulama.

```text
Bağlam: Font Dijital Medya Next.js 16 sitesi, Hostinger'da `output: "standalone"` ile çalışıyor (CLAUDE.md'yi oku). Canlı yanıtta yalnızca `content-security-policy: upgrade-insecure-requests` var; HSTS, X-Frame-Options, Referrer-Policy, Permissions-Policy, X-Content-Type-Options yok; `x-powered-by: Next.js` açık. Bulgu: docs/audit/site-audit-2026-12-13.md → X4.

Hedef: next.config.mjs üzerinden güvenli varsayılan başlıklar.

Kapsam: yalnızca next.config.mjs.

Kısıtlar:
- Tam CSP (script-src) BU KARTTA YOK: GA4, Clarity, Google Maps, wa.me, LivePreviewModal iframe'leri bozulabilir. Sadece `frame-ancestors 'self'` ve `upgrade-insecure-requests` içeren minimal CSP.
- Mevcut images.contentSecurityPolicy (SVG için) korunacak.

Adımlar:
1. `poweredByHeader: false`.
2. `async headers()` → source "/:path*": Strict-Transport-Security "max-age=31536000; includeSubDomains" (preload EKLEME), X-Content-Type-Options nosniff, Referrer-Policy strict-origin-when-cross-origin, Permissions-Policy "camera=(), microphone=(), geolocation=(), interest-cohort=()", X-Frame-Options SAMEORIGIN, Content-Security-Policy "frame-ancestors 'self'; upgrade-insecure-requests".
3. Hostinger CDN'in (hcdn) başlıkları geçirip geçirmediğini deploy sonrası kontrol etmek için komut yaz.

Kabul kriterleri: `npm run build && npm run start` sonrası `curl -sI localhost:3000/` tüm başlıkları gösteriyor, x-powered-by yok. Ana sayfa, /iletisim (harita) ve /sektorel-cozumler (önizleme modalı) tarayıcıda hatasız çalışıyor.

Doğrulama: curl çıktısı; `run` skill'i ile konsolda CSP hatası olmadığını kontrol et. Commit atma.
```
- **Riskler / geri alma:** HSTS bir kez gönderilince tarayıcılar 1 yıl HTTPS'te ısrar eder (site zaten HTTPS, risk düşük). Geri alma: `headers()` bloğunu silmek.

---

### K7 — Dönüşüm olayı altyapısı (GA4)
- **Beklenen etki:** Telefon, WhatsApp, e-posta ve form dönüşümlerinin ölçülebilmesi. CRO kararları için veri.
- **Skill:** Uygun ölçüm skill'i yok. `code-review` ile inceleme. Doğrulama için `chrome-browser` (GA4 DebugView).
- **Mod:** Doğrudan uygulama.

```text
Bağlam: Font Dijital Medya Next.js 16 sitesi (CLAUDE.md'yi oku). GA4 (G-D38PTJ791Z) ve Microsoft Clarity src/app/layout.jsx:89-108'de next/script ile yükleniyor. Hiçbir özel olay yok. tel:, mailto:, wa.me linkleri header, footer, hero, layout'taki WhatsApp butonu ve iletişim panelinde dağınık. Bulgu: docs/audit/site-audit-2026-12-13.md → M1.

Hedef: Tek bir yardımcı ile tüm iletişim tıklamaları ve form gönderimleri GA4 olayı olarak ölçülsün.

Kapsam: yeni src/lib/analytics.js, yeni src/components/analytics/ContactClickTracker.jsx (client), src/app/layout.jsx, ContactForm.jsx, HeroSection.jsx (yalnızca submit başarı noktası).

Kısıtlar: Yeni paket yok (@next/third-parties EKLEME). Ölçüm, onay durumuna saygı göstermeli: K8'de Consent Mode eklenecek, `trackEvent` yalnızca `window.gtag` varsa çağırsın.

Adımlar:
1. src/lib/analytics.js: `trackEvent(name, params)`. `window.gtag` yoksa sessizce çık; dev ortamında console.debug.
2. ContactClickTracker: document seviyesinde tek bir click listener (event delegation). `a[href^="tel:"]` → `contact_click {method:"phone"}`, `mailto:` → `{method:"email"}`, `wa.me` veya `api.whatsapp.com` → `{method:"whatsapp"}`. Ek parametreler: `link_location` (en yakın `[data-track-location]` atası, yoksa "unknown") ve `page_path`. layout.jsx'e ekle.
3. header, footer, hero, floating WhatsApp ve iletişim paneli kapsayıcılarına `data-track-location="header|footer|hero|floating|contact_page"` ekle.
4. Form başarılarında: iletişim formu `generate_lead {form:"contact"}`, analiz formu `generate_lead {form:"free_analysis"}`. Hata durumunda `form_error {form, reason}`.
5. docs/audit/ altına kısa bir `analytics-events.md` yaz: olay adları, parametreler, GA4'te "Anahtar etkinlik" olarak işaretlenmesi gerekenler (generate_lead, contact_click).

Kabul kriterleri: Tarayıcıda bir tel/wa/mailto linkine tıklayınca `window.dataLayer`'a doğru olay düşüyor; form başarısında generate_lead düşüyor; build ve lint geçiyor.

Doğrulama: npm run build; `run` veya `chrome-browser` skill'i ile sayfayı açıp tıklamalardan sonra `window.dataLayer`'ı konsolda incele. Commit atma.
```
- **Riskler / geri alma:** Olay adları GA4 rezerve adlarıyla çakışmamalı (`generate_lead` önerilen olaydır, sorun yok). Geri alma: tracker bileşenini layout'tan çıkarmak.

---

### K8 — Çerez onayı + Google Consent Mode v2
- **Beklenen etki:** KVKK çerez uyumu; GA4'ün onaysız durumda da modellenmiş veri toplaması.
- **Skill:** `frontend-design:frontend-design` (banner), `design:ux-copy` (metin), `design:accessibility-review`.
- **Mod:** **Plan modu** (yasal metin ve tasarım kararları).

```text
Bağlam: Font Dijital Medya Next.js 16 sitesi (CLAUDE.md'yi oku). GA4 ve Microsoft Clarity src/app/layout.jsx:89-108'de onaysız yükleniyor. Çerez politikası sayfası var: /cerez-cookie-politikasi. K7 tamamlandıysa src/lib/analytics.js mevcuttur. Bulgu: docs/audit/site-audit-2026-12-13.md → M2.

Hedef: Hafif, kendi yazdığımız çerez onay banner'ı ve onaya göre analitik yükleme.

Kapsam: yeni src/components/consent/ConsentBanner.jsx (client), yeni src/lib/consent.js, src/app/layout.jsx, Footer.jsx ("Çerez tercihleri" linki).

Kısıtlar:
- Üçüncü parti CMP paketi/scripti yok. Toplam ek JS < 5 KB gzip.
- Marka: ana renk Tailwind `primaryColor` token'ı (marka kararı K17'ye kadar mevcut token kullanılacak).
- "Reddet" en az "Kabul et" kadar görünür ve kolay olmalı (eşit ağırlıkta iki buton + "Tercihler").

Adımlar:
1. layout.jsx: gtag.js'den ÖNCE inline script ile Consent Mode v2 varsayılanları: ad_storage, ad_user_data, ad_personalization, analytics_storage = "denied"; `wait_for_update: 500`. localStorage'da kayıtlı onay varsa hemen `gtag('consent','update',...)`.
2. Clarity script'i yalnızca analytics onayı verildiğinde enjekte edilsin (Clarity'nin consent API'si varsa `clarity('consent')` kullan).
3. ConsentBanner: ilk ziyarette alt kısımda; kategoriler: Zorunlu (kilitli), Analitik, Pazarlama. Kayıt: localStorage `fdm_consent_v1` {analytics, marketing, ts}. Footer'daki "Çerez tercihleri" butonu banner'ı tekrar açar.
4. Erişilebilirlik: role="dialog" aria-labelledby, odak yönetimi (açılınca ilk butona), Esc yok (onay zorunlu değil, banner kapatılamaz ama içerik kullanılabilir), klavye ile tüm butonlar.
5. Mobilde banner, K9 widget'ı ile çakışmamalı (z-index ve alt boşluk).

Kabul kriterleri: İlk yüklemede `_ga` çerezi YOK ve Clarity isteği YOK; "Kabul et" sonrası ikisi de çalışıyor; "Reddet" sonrası yok; tercih değiştirilebiliyor.

Doğrulama: npm run build && npm run start; `chrome-browser` ile Application → Cookies ve Network sekmelerinde senaryoları kontrol et; `design:accessibility-review` ile banner'ı değerlendir. Commit atma. Not: Hukuki metinler için kullanıcıya avukat onayı gerektiğini hatırlat.
```
- **Riskler / geri alma:** Onaysız GA4 verisi düşer, raporlarda kullanıcı sayısı azalmış görünür (beklenen bir durum). Geri alma: layout'taki consent script'ini ve banner'ı çıkarmak.

---

### K9 — Kendi iletişim widget'ımız
- **Beklenen etki:** Her sayfada tek dokunuşla iletişim. Mobilde dönüşüm artışı beklenir (rakamı **doğrulanmadı**, A/B ile ölçülmeli).
- **Skill:** `frontend-design:frontend-design`, `design:ux-copy`, `design:accessibility-review`.
- **Mod:** **Plan modu** (davranış/tasarım kararları), ardından uygulama.

```text
Bağlam: Font Dijital Medya Next.js 16 sitesi (CLAUDE.md'yi oku). Şu an src/app/layout.jsx:67-70'te sol altta, görseli portal.fontdijitalmedya.com'dan yüklenen sabit bir WhatsApp butonu var. Ölçüm yok, mobilde içeriğin üstüne biniyor. İş hedefi: ziyaretçiyi telefon, WhatsApp, e-posta veya forma yönlendirmek. Bulgu: docs/audit/site-audit-2026-12-13.md → W1. K7 (src/lib/analytics.js + ContactClickTracker) tamamlandıysa olaylar otomatik ölçülür.

Hedef: Üçüncü parti script içermeyen, hafif, erişilebilir bir iletişim widget'ı.

Kapsam: yeni src/components/contact-widget/ContactWidget.jsx (client, küçük), ikonlar mevcut lucide-react'ten veya src/components/icons'tan, src/app/layout.jsx (eski WhatsApp linkini kaldır), src/lib/site.js (telefon/WA/e-posta sabitleri; yoksa oluştur).

Kısıtlar:
- Yeni paket yok, GSAP KULLANMA (CSS transition yeterli). Ek JS < 4 KB gzip.
- WhatsApp ikonu lokal SVG olacak (WP'den görsel çekilmeyecek).
- Marka rengi: Tailwind primaryColor token'ı. Beyaz metin kontrastı ≥ 4.5:1.

Davranış:
- MOBİL (< lg): ekranın altında sabit, 3 eşit butonlu çubuk: "Ara" (tel:), "WhatsApp" (wa.me, önceden doldurulmuş mesaj: "Merhaba, web sitenizden ulaşıyorum. [sayfa başlığı] hakkında bilgi almak istiyorum."), "Teklif Al" (/iletisim#form). Yükseklik 56px, `env(safe-area-inset-bottom)` padding, body'ye aynı yükseklikte alt padding (footer içeriği kapanmasın). Ana sayfanın scroll-snap yapısı bozulmamalı (globals.css'teki .homepageMain kurallarını kontrol et).
- MASAÜSTÜ (≥ lg): sağ altta FAB. Tıklayınca yukarı açılan menü: WhatsApp, Telefon (numara görünür), E-posta, "Form ile yaz". Kayıt dışı alana tıklama veya Esc ile kapanır.
- Yalnızca kullanıcı 300px kaydırdıktan sonra veya 4 sn sonra görünür (ilk ekranı kapatmasın, CLS üretmesin: position fixed + opacity/transform).
- /iletisim sayfasında "Teklif Al" butonu gizlenir.
- `data-track-location="floating"` kapsayıcıda.

Erişilebilirlik: FAB `aria-expanded`/`aria-controls`, menü öğeleri gerçek `<a>`, her öğede görünür metin, focus-visible halkası, dokunma hedefleri ≥ 44×44px, `prefers-reduced-motion`'da animasyon yok.

Kabul kriterleri: Mobilde alt çubuk, masaüstünde FAB; klavye ile tamamen kullanılabilir; tıklamalar dataLayer'a düşüyor (K7 varsa); Lighthouse CLS etkisi 0; eski WhatsApp görseli kaldırıldı.

Doğrulama: npm run lint && npm run build; `run` skill'i ile 375px ve 1440px ekran görüntüleri; klavye ile Tab gezinmesi; `design:accessibility-review`. Commit atma.
```
- **Riskler / geri alma:** Mobil alt çubuk K8 banner'ı ve footer ile çakışabilir: z-index ve padding'leri test edin. Geri alma: layout'tan bileşeni çıkarıp eski linki geri koymak.

---

### K10 — JSON-LD yapılandırılmış veri
- **Beklenen etki:** Varlık netliği (kim/ne/nerede), zengin sonuç uygunluğu, AI motorlarında doğru alıntı.
- **Skill:** Uygun skill yok → `seo-geo-nextjs-wp` (Bölüm 5, oluşturulmalı). `code-review`.
- **Mod:** **Plan modu**.

```text
Bağlam: Font Dijital Medya (Adana merkezli dijital ajans) Next.js 16 App Router sitesi (CLAUDE.md'yi oku). Sitede hiç `<script type="application/ld+json">` yok. Yoast schema'sı yalnızca RSC payload'da string olarak duruyor ve portal.fontdijitalmedya.com URL'lerine işaret ediyor. K3 (src/lib/site.js, SITE_URL) ve K5 (NAP) tamamlanmış olmalı; yoksa önce onları yap veya src/lib/site.js'i oluştur. Bulgu: docs/audit/site-audit-2026-12-13.md → G1, G3.

Hedef: Görünür içerikle birebir uyumlu, tek @graph yapısında JSON-LD.

Kapsam: yeni src/lib/schema.js (üretici fonksiyonlar), yeni src/components/seo/JsonLd.jsx (server component; `<script type="application/ld+json">` + `JSON.stringify` + `<` karakterini `<` ile escape), src/app/layout.jsx, src/app/page.jsx, src/app/(main)/[slug]/page.jsx, src/app/(main)/iletisim/page.jsx, src/app/(main)/sikca-sorulan-sorular/page.jsx, src/app/(main)/hizmetler/page.jsx.

Kısıtlar: Yeni paket yok (schema-dts EKLEME). Sayfada görünmeyen bilgiyi schema'ya koyma (özellikle yorum/puan: AggregateRating EKLEME, çünkü yorumlar şu an hardcoded, bkz. G6). Yoast'ın portal URL'li schema'sını KULLANMA.

Adımlar:
1. layout.jsx (tüm sayfalar): `Organization` + `WebSite` (@id: SITE_URL#organization / #website; name, url, logo, sameAs: Instagram, Facebook, LinkedIn, YouTube, TikTok; contactPoint: telefon, e-posta, areaServed TR, availableLanguage tr).
2. Ana sayfa ve iletişim: `ProfessionalService` (LocalBusiness alt tipi): @id SITE_URL#localbusiness, NAP src/lib/site.js'ten, geo (enlem/boylam varsa), openingHoursSpecification, areaServed ["Adana","Türkiye"], `parentOrganization` → #organization.
3. Hizmet sayfaları ([slug] → type page): `Service` (name = başlık, description = Yoast açıklaması, provider → #organization, areaServed, url = canonical) + `BreadcrumbList` (Anasayfa > Hizmetler > X).
4. Blog yazıları ([slug] → type post): `BlogPosting` (headline, datePublished, dateModified, image, author: Organization veya Person (e-posta ASLA), publisher → #organization, mainEntityOfPage) + `BreadcrumbList` (Anasayfa > Blog > X).
5. SSS: `FAQPage`. Sorular sayfada görünür olanlarla birebir aynı veri kaynağından (data/dummy-faq.js, K16'da WP'ye taşınacak).
6. Hizmetler ve referanslar: `BreadcrumbList`.

Kabul kriterleri: Her hedef sayfanın HTML'inde tek bir geçerli JSON-LD bloğu var; tüm URL'ler SITE_URL host'unda; e-posta tabanlı yazar yok; schema.org validator'da hata yok.

Doğrulama: npm run build && npm run start; `curl -s localhost:3000/<path> | grep -o '<script type="application/ld+json">.*</script>' | head -c 2000` ile /, /iletisim, /sikca-sorulan-sorular, /web-tasarim, /dijital-pazarlama-nedir sayfalarını kontrol et; çıktıları https://validator.schema.org'da manuel test etmem için listele. Commit atma.
```
- **Riskler / geri alma:** Görünür içerikle uyumsuz schema manuel işlem (spam) riski taşır. Bu yüzden yorum puanı eklenmiyor. Geri alma: `JsonLd` kullanımını kaldırmak.

---

### K11 — Blog listesinin SSR/ISR'a taşınması ve `[slug]` cache'i
- **Beklenen etki:** 50 yazının iç linkten taranabilir olması, ilk boyamada içerik, daha az WP yükü ve daha hızlı TTFB.
- **Skill:** `code-review`, `simplify`.
- **Mod:** **Plan modu**.

```text
Bağlam: Font Dijital Medya Next.js 16 sitesi (CLAUDE.md'yi oku). /blog (src/app/(main)/blog/page.jsx → src/components/views/blog/BlogPageContent.jsx) tamamen client-side: useEffect içinde `posts?_embed&per_page=100&_fields=...content...` çekiyor (cache: no-store), sayısal ACF görselleri için her yazıya ayrı media isteği atıyor ve SSR HTML'de yalnızca "Yükleniyor..." var (0 yazı linki). Satır 203-205'te production console.log var. src/app/(main)/[slug]/page.jsx her istekte `revalidate: 0` ile WP'ye 2 istek atıyor; satır 154'teki media yaması yanlış host'a (fontdijitalmedya.com) gidiyor. Bulgular: docs/audit/site-audit-2026-12-13.md → S6, S12, S13.

Hedef: Blog listesi sunucuda render edilsin ve sayfalama/kategori URL ile çalışsın; [slug] ISR ile cache'lensin.

Kapsam: src/app/(main)/blog/page.jsx, BlogPageContent.jsx (server + küçük client parçalarına bölünecek), src/app/(main)/[slug]/page.jsx, src/lib/wp.js (K3'te oluştu; yoksa oluştur).

Kısıtlar:
- Görsel tasarım (kartlar, kategori listesi, arama kutusu, sayfalama) aynı kalacak.
- Yeni paket yok.
- Liste isteğinde `content` alanı ÇEKİLMEYECEK; okuma süresi için WP'den gelen alan yoksa excerpt üzerinden yaklaşık hesap ya da tamamen kaldırma (hangisi olduğunu belirt).

Adımlar:
1. blog/page.jsx server component: `searchParams` → `sayfa`, `kategori`, `q`. WP'den `per_page=12&page=N&categories=ID&search=q&_embed=wp:featuredmedia,wp:term` ile çek, `X-WP-Total`/`X-WP-TotalPages` başlıklarını oku, `revalidate: 300`.
2. ACF görsel ID'lerini sunucuda çöz: ID listesini topla, tek istekte `media?include=1,2,3&_fields=id,source_url,alt_text`.
3. Kategori listesini WP `categories?hide_empty=true` ile dinamik al (hardcoded `allCategories` kaldırılsın, ikonlar slug'a göre map'lensin; "Uncategorized" gizlensin).
4. Arama ve kategori seçimi: küçük bir client bileşeni URL'yi `router.push` ile günceller. Sayfalama gerçek `<Link href="/blog?sayfa=2">` linkleri olsun (taranabilir). `sayfa>1` için canonical kendi URL'si olabilir, `q` parametresi varsa `robots: noindex`.
5. console.log'ları kaldır.
6. [slug]: `revalidate: 0` yerine `revalidate: 300`; `generateStaticParams` ile mevcut tüm post+page slug'larını build'de üret (`dynamicParams = true` kalsın); media yamasının host'unu wp.js'e çevir.
7. (Opsiyonel, öner ama uygulama) WP'de yazı kaydedilince `revalidatePath` tetikleyen gizli token'lı bir route handler (`/api/revalidate`) tasarımı.

Kabul kriterleri: `curl -s localhost:3000/blog` çıktısında en az 12 yazı linki var, "Yükleniyor" yok; `/blog?sayfa=2` farklı yazılar listeliyor; kategori filtresi URL ile çalışıyor; [slug] sayfaları build'de statik üretiliyor (build çıktısında ● işaretiyle); konsolda log yok.

Doğrulama: npm run lint && npm run build (build çıktısındaki route tablosunu raporla) && npm run start; curl kontrolleri; `run` skill'i ile /blog'u görsel olarak karşılaştır. Commit atma.
```
- **Riskler / geri alma:** ISR, WP'de yapılan değişikliklerin 5 dakikaya kadar gecikmesine yol açar; gerekirse 7. adım uygulanır. `generateStaticParams` build süresini uzatır (78 sayfa, kabul edilebilir). Geri alma: dosyaları `git restore` ile geri almak.

---

### K12 — Hero, başlık hiyerarşisi, LCP ve CTA tutarlılığı
- **Beklenen etki:** Net değer önerisi, doğru H1, daha hızlı LCP, tutarlı CTA akışı.
- **Skill:** `frontend-design:frontend-design`, `design:ux-copy`, `design:design-critique`.
- **Mod:** **Plan modu** (metin ve tasarım kararı kullanıcıyla netleşmeli).

```text
Bağlam: Font Dijital Medya Next.js 16 sitesi (CLAUDE.md'yi oku). Sorunlar (docs/audit/site-audit-2026-12-13.md → S7, P1, U1, U2):
- src/components/views/home/HeroSection.jsx: değer önerisi 4 slaytlı autoplay Splide carousel'de (satır 36-65, 121-131); başlık H2 (147); hero metni ve formu GSAP `.from({opacity:0})` ile JS gelene kadar gizli (74-96); arka plan görseli lazy ve priority'siz, sizes="100vw" (174); "Ücretsiz Analiz" ve "Hemen Görüş" butonlarının ikisi de WhatsApp'a gidiyor (156, 162), oysa analiz formu hemen yanında.
- Ana sayfanın H1'i src/components/views/home/OurServices.jsx:158'de.
- src/components/shared/ReferenceSlider.jsx:85 CTA başlığı H1 → hizmet sayfalarında 3-4 H1 oluşuyor.
- ACF alanları: hero_kucuk_baslik_1..4, hero_buyuk_baslik_1..4, hero_aciklama_1..4 (WP'den geliyor).

Hedef: İlk ekranda tek, net, statik değer önerisi (H1), hızlı LCP, mantıklı CTA'lar.

Kapsam: HeroSection.jsx, OurServices.jsx, ReferenceSlider.jsx, gerekirse ServiceInfo.jsx ve Breadcrumb.jsx (yalnızca heading seviyeleri).

Kısıtlar:
- Yeni paket yok. ACF alan adları değişmeyecek: H1 için hero_buyuk_baslik_1 ve hero_aciklama_1 kullanılacak; 2-4 numaralı alanlar destekleyici "kanıt" satırına dönüşebilir (öner).
- Marka renkleri Tailwind token'larından.
- Ana sayfanın 100vh scroll-snap yapısı (globals.css .homepageMain) bozulmayacak.

Adımlar:
1. Hero sol sütun: carousel'i kaldır → statik blok: badge + H1 (hero_buyuk_baslik_1) + açıklama + 2 CTA + 3 maddelik güven satırı (ör. "Adana merkezli • 100+ proje • 5.0 Google puanı": rakamlar için kullanıcıdan onay iste, uydurma). Hero_2..4 içeriklerini bu satırda veya altında kullanmayı öner.
2. CTA'lar: birincil "Ücretsiz Analiz Al" → sayfa içi forma kaydırma ve ilk input'a odaklanma (#analysisForm). İkincil "WhatsApp'tan Yaz" → wa.me (önceden doldurulmuş mesaj). Header'daki CTA ile metinleri tutarlı olsun.
3. LCP: hero arka plan görseline `priority` (Next 16'da `preload` prop'u varsa onu tercih et ve doğrula), doğru `sizes` (örn. "(min-width:1024px) 60vw, 100vw"); mobilde gizliyse (max-sm:hidden) mobil LCP'yi etkilemediğini not et.
4. GSAP: hero H1, açıklama, CTA ve form için giriş animasyonunu kaldır veya yalnızca transform kullan (opacity 0'dan başlatma). Tüm GSAP animasyonlarını `prefers-reduced-motion: reduce` durumunda devre dışı bırak (gsap.matchMedia).
5. OurServices.jsx:158 H1 → H2. ReferenceSlider.jsx:85 H1 → H2. Her sayfada tek H1 kalsın (Breadcrumb veya ServiceInfo; hizmet detayında hangisinin H1 olacağına karar ver: ServiceInfo başlığı H1, Breadcrumb başlığı H2 veya görsel başlık).

Kabul kriterleri: Ana sayfa, /hizmetler, /hakkimizda, /web-tasarim ve bir blog yazısında `<h1` sayısı tam 1; hero metni JS kapalıyken görünüyor; hero görselinde loading="lazy" yok; "Ücretsiz Analiz" forma götürüyor.

Doğrulama: npm run build && npm run start; `curl -s localhost:3000/<path> | grep -o '<h1' | wc -l`; `run` skill'i ile önce/sonra ekran görüntüsü (375px, 1440px); mümkünse `chrome-browser` ile Lighthouse mobil LCP önce/sonra. Commit atma.
```
- **Riskler / geri alma:** Carousel'in kaldırılması WP'deki 2-4 numaralı içeriklerin görünürlüğünü azaltır; içerik ekibiyle konuşun. Geri alma: dosya bazında `git restore`.

---

### K13 — Erişilebilirlik düzeltmeleri
- **Beklenen etki:** WCAG 2.1 AA'ya yaklaşma, klavye ve ekran okuyucu kullanıcılarının siteyi kullanabilmesi.
- **Skill:** `design:accessibility-review` (önce denetim, sonra doğrulama).
- **Mod:** Önce `design:accessibility-review` ile denetim, ardından doğrudan uygulama.

```text
Bağlam: Font Dijital Medya Next.js 16 sitesi (CLAUDE.md'yi oku). Bulgular (docs/audit/site-audit-2026-12-13.md → A1–A4, U5):
- text-primaryColor (#5c45fd) on bg-softPink (#dbd4f5) = 3.96:1 (<4.5); 4 yerde (`grep -rn "bg-softPink" src` ile bul).
- focus-visible stilleri neredeyse yok; formlarda outline-none; prefers-reduced-motion desteği yok; autoplay carousel'ler (HeroSection, GoogleReviews, ReferenceSlider, BlogSlider) durdurulamıyor.
- Footer.jsx:41 tüm sosyal ikonların alt'ı aynı; MobileHeader.jsx:203,215 menü aç/kapat butonlarında aria-label/aria-expanded yok; ContactPageContent.jsx iframe'inde title yok.
- Header.jsx:108-112 `<Link><CustomButton/></Link>` → <a> içinde <button>; Hizmetler dropdown'u yalnızca hover ile açılıyor (94-98, 118).

Hedef: Bu bulguların tamamının düzeltilmesi; görsel dilin korunması.

Kapsam: src/app/globals.css (global focus-visible ve reduced-motion), ilgili bileşenler. Yeni paket yok.

Adımlar:
1. Önce `design:accessibility-review` skill'iyle ana sayfa, /iletisim ve /web-tasarim'i denetle ve ek bulguları listele.
2. globals.css: `:focus-visible { outline: 2px solid var(--color-primaryColor); outline-offset: 2px; }` (koyu zeminlerde beyaz varyant). `@media (prefers-reduced-motion: reduce)` ile animasyon/transition süreleri ve scroll-behavior.
3. Kontrast: softPink üzerindeki primaryColor metinleri secondaryColor'a (#432c8a, softPink üzerinde ≥ 7:1, hesapla ve doğrula) veya daha koyu bir tona çevir.
4. Carousel'ler: Splide `autoplay` için görünür bir duraklat/oynat butonu (Splide'ın autoplay toggle API'si) ya da reduced-motion'da autoplay kapalı. En az biri her carousel için.
5. Erişilebilir adlar: sosyal linklere `aria-label="Instagram'da Font Dijital Medya"` vb. (görsel alt="" ile dekoratif); mobil menü butonlarına aria-label, aria-expanded, aria-controls; menü açıkken odak tuzağı ve Esc ile kapanma; iframe title.
6. Header: CustomButton'u `href` prop'u ile kullan (tek <a>). Dropdown: "Hizmetler" yanına `aria-expanded`'lı bir toggle butonu; klavye ile açılsın, Esc ile kapansın, odak dışarı çıkınca kapansın.
7. Dokunma hedefleri ≥ 44×44px (üst bar sosyal ikonları w-8 h-8 = 32px → büyüt veya padding ekle).

Kabul kriterleri: Klavye ile header → dropdown → içerik → form → footer gezilebiliyor, odak her zaman görünür; axe/Lighthouse a11y'da kontrast ve isim hatası yok; reduced-motion'da animasyon yok.

Doğrulama: npm run lint && npm run build; `run` skill'i ile Tab gezinmesinin ekran görüntüleri; `design:accessibility-review` ile tekrar denetim. Commit atma.
```
- **Riskler / geri alma:** Global focus stili bazı bileşenlerde görsel olarak yeni gelebilir. Geri alma: globals.css bloğunu kaldırmak.

---

### K14 — AI tarayıcı politikası ve `llms.txt`
- **Beklenen etki:** AI arama motorlarının siteyi tarama ve alıntılama tercihinin bilinçli yönetilmesi, varlık özeti.
- **Skill:** Yok → `seo-geo-nextjs-wp` (oluşturulmalı).
- **Mod:** Doğrudan uygulama (karar alındıktan sonra).

```text
Bağlam: Font Dijital Medya Next.js 16 sitesi (CLAUDE.md'yi oku). src/app/robots.js yalnızca `*` kuralı içeriyor; /llms.txt 404. Bulgu: docs/audit/site-audit-2026-12-13.md → G4.

KARAR (kullanıcı onayladı, DEĞİŞTİR): AI arama ve atıf botlarına İZİN VER (OAI-SearchBot, ChatGPT-User, PerplexityBot, Perplexity-User, Claude-SearchBot, Claude-User, Applebot). Model eğitimi botları için: [İZİN VER | ENGELLE] (GPTBot, ClaudeBot, Google-Extended, Applebot-Extended, CCBot, meta-externalagent).

Hedef: robots.txt'de açık AI politikası ve kök dizinde /llms.txt.

Kapsam: src/app/robots.js, yeni src/app/llms.txt/route.js (veya public/llms.txt; dinamik tercih: WP'den hizmet listesi).

Kısıtlar: Yeni paket yok. llms.txt içeriği uydurma rakam içermeyecek; yalnızca src/lib/site.js ve WP'den gelen gerçek veriler.

Adımlar:
1. robots.js: `rules` dizisi. `*` için allow "/", disallow ["/private/", "/api/"]; karara göre bot bazlı kurallar; sitemap ve host SITE_URL'den.
2. llms.txt (llmstxt.org formatı): `# Font Dijital Medya`, `> ` ile 1-2 cümlelik özet (Adana merkezli dijital ajans; web tasarım, SEO, sosyal medya, Google Ads), "## Hizmetler" (WP pages'ten hizmet URL'leri, başlık ve tek satır açıklama), "## Kurumsal" (/hakkimizda, /referanslar, /iletisim), "## Rehberler" (en güncel 20 blog yazısı), "## İletişim" (NAP). route.js `revalidate = 3600`, `Content-Type: text/plain; charset=utf-8`.

Kabul kriterleri: `curl localhost:3000/robots.txt` beklenen kuralları gösteriyor; `curl localhost:3000/llms.txt` 200 ve geçerli markdown; tüm URL'ler SITE_URL host'unda.

Doğrulama: npm run build && npm run start; curl çıktılarını raporla. Commit atma.
```
- **Riskler / geri alma:** llms.txt'nin etkisi henüz standartlaşmadı (zararsız ama garantisi yok). Eğitim botlarını engellemek AI asistanlarındaki marka bilgisinin güncelliğini azaltabilir; bu bir iş kararı.

---

### K15 — RSC payload diyeti ve client component azaltma
- **Beklenen etki:** Daha küçük HTML/JS, daha iyi INP/LCP. Bonus: WP iç verisinin (yazar e-postası, yoast_head) istemciye gönderilmemesi.
- **Skill:** `simplify`, `code-review`.
- **Mod:** **Plan modu**.

```text
Bağlam: Font Dijital Medya Next.js 16 sitesi (CLAUDE.md'yi oku). 27 dosya "use client". src/components/templates/ServiceTemplate.jsx "use client" ve tüm WP page nesnesini (`data`: yoast_head HTML'i, _embedded, author vb.) prop olarak alıyor: hizmet sayfası HTML'i ~195 KB ve içinde yazar e-postası 13 kez geçiyor. Ana sayfa HTML'i 396 KB (47 KB gzip), JS ~283 KB gzip (14 chunk; GSAP+ScrollTrigger, Splide). Bulgular: docs/audit/site-audit-2026-12-13.md → P2, P3.

Hedef: İstemciye yalnızca gereken veri gitsin; statik bölümler server component olsun; ölçülebilir boyut düşüşü.

Kapsam: ServiceTemplate.jsx ve alt bileşenleri, src/app/(main)/[slug]/page.jsx, home bölümleri (HeroSection, OurServices, FeaturesSection, GoogleReviews, BlogSlider), ReferenceSlider.jsx, InfoSection/WorkRules.

Kısıtlar: Görsel çıktı ve animasyonlar korunacak (GSAP davranışı aynı kalmalı; yalnızca nerede çalıştığı değişebilir). Yeni paket yok.

Adımlar:
1. Ölçüm: önce `npm run build` çıktısındaki route boyutlarını ve /, /web-tasarim HTML boyutlarını kaydet.
2. ServiceTemplate: "use client" kaldır; [slug]/page.jsx'te `data`'yı ihtiyaç duyulan alanlara indir (title, acf alanları, görsel url/alt). İnteraktif parçalar (slider, animasyon) yalnızca küçük client yaprak bileşenlerinde.
3. "Animasyon için client olan" bölümler: içeriği server'da render et, animasyonu `<Animate selector=... />` benzeri küçük bir client wrapper ile uygula (children'ı server'dan geçir).
4. GSAP ve ScrollTrigger'ı tek yerde kaydet (registerPlugin her bileşende tekrar ediliyor). Splide CSS'i yalnızca kullanılan sayfalarda yüklensin.
5. Ölçüm tekrarı: önce/sonra tablosu (HTML boyutu, First Load JS).

Kabul kriterleri: /web-tasarim HTML'inde "yoast_head" ve "@gmail.com" geçmiyor; ServiceTemplate server component; /web-tasarim HTML boyutu en az %40 küçülmüş; görsel regresyon yok.

Doğrulama: npm run build (route tablosu) && npm run start; `curl -s localhost:3000/web-tasarim | wc -c` ve `grep -c yoast_head`; `run` skill'i ile önce/sonra ekran görüntüleri. Commit atma.
```
- **Riskler / geri alma:** Server/client sınırının yanlış çizilmesi hydration hatası üretebilir; her bileşeni ayrı commit'lemek önerilir. Geri alma: bileşen bazında `git restore`.

---

### K16 — İçerik ve GEO: SSS, vaka çalışmaları, yorumlar, kanibalizasyon
- **Beklenen etki:** Alıntılanabilir içerik, güven, sitede daha uzun kalma, sıralama sinyallerinin birleşmesi.
- **Skill:** `deep-research` (rakip ve GEO araştırması), `frontend-design:frontend-design` (vaka çalışması şablonu), `design:ux-copy`, `docs` (içerik planı dokümanı). SEO içerik skill'i yok → `seo-geo-nextjs-wp`.
- **Mod:** **Plan modu**. Önce içerik planı, sonra kod; parçalara bölünmeli.

```text
Bağlam: Font Dijital Medya (Adana merkezli dijital ajans) Next.js 16 + headless WP sitesi (CLAUDE.md'yi oku). Bulgular (docs/audit/site-audit-2026-12-13.md → G5, G6, S9, U6, S5):
- SSS: data/dummy-faq.js içinde hardcoded, tek cümlelik cevaplar.
- "Google yorumları": data/dummy-reviews.js içinde hardcoded (34 kayıt, 2023 tarihli), Google profiline link yok.
- Referanslar (data/reference-data.js, 17 kayıt): ekran görüntüsü + açıklama var; detay sayfası, sorun→çözüm→sonuç ve rakam yok.
- Sitemap'te aynı niyete birden çok sayfa: sosyal medya yönetimi (5+), Google reklam (4), e-ticaret (6) URL'si.
- Meta açıklamaları otomatik ve anlamsız (ör. Hakkımızda).

Bu kart 4 alt işe bölünecek. Her biri için önce plan sun, onayımı al, sonra uygula:

A) SSS'yi WP'ye taşı: WP'de "sss" sayfasına ACF repeater (soru, cevap, kategori) veya özel yazı tipi öner; Next tarafında wp.js'ten çek, FaqPageContent'e geçir, K10'daki FAQPage schema'sını bu kaynağa bağla. Cevap yazım kuralı: ilk cümle doğrudan cevap (40-60 kelime), ardından somut detay (süre, fiyat aralığı, süreç adımı). Hizmet sayfalarına da 3-5 SSS'lik blok (ACF) öner.
B) Vaka çalışması / portfolyo detay: /referanslar/[slug] rotası; WP'de "referans" CPT (müşteri, sektör, hizmetler, sorun, çözüm, sonuçlar (sayısal), ekran görüntüleri, müşteri yorumu, canlı link). Liste sayfasındaki kartlar detaya link versin; detayın sonunda ilgili hizmet ve "Benzer proje ister misiniz?" CTA'sı. Schema: CreativeWork + BreadcrumbList.
C) Yorumlar: hardcoded yorumların yerine gerçek kaynak. Seçenekler: (1) Google Places API (sunucu tarafı, günlük cache; API anahtarı ve maliyet notu), (2) WP'de manuel yönetilen yorum CPT'si + "Tüm yorumları Google'da gör" linki. AggregateRating ancak yorumlar sayfada görünür ve doğrulanabilir olduğunda eklenecek.
D) Kanibalizasyon: sitemap'teki sayfaları niyete göre gruplayan bir tablo çıkar (URL, başlık, H1, ilk paragraf; canlıdan curl ile al). Her grup için "ana sayfa" önerisi; diğerleri için birleştir + 301 (next.config.mjs redirects) ya da farklılaştır. Search Console verisi olmadan karar verme: tabloyu bana sun, verileri ben ekleyeceğim.

Kısıtlar: Rakam, müşteri adı veya yorum uydurma; eksik veriyi bana soru olarak listele. Yeni paket yok (Places API için fetch yeterli). Marka token'ları.

Kabul kriterleri (her alt iş için): build/lint geçiyor; ilgili sayfalarda JSON-LD ve görünür içerik birebir uyumlu; yeni rotalar sitemap'te; 301'ler test edildi.

Doğrulama: npm run build && npm run start; curl ile H1, canonical ve JSON-LD kontrolleri; `run` skill'i ile ekran görüntüleri. Commit atma.
```
- **Riskler / geri alma:** 301 birleştirmeleri yanlış yapılırsa trafik kaybı olabilir; Search Console verisi şart. İçerik işleri kodla değil içerik ekibiyle ilerler.

---

### K17 — Marka uyumu (renk ve font)
- **Beklenen etki:** Marka kurallarıyla tutarlı görünüm.
- **Skill:** `design:design-system` (token denetimi), `frontend-design:frontend-design`, `design:accessibility-review` (yeni renkte kontrast).
- **Mod:** **Plan modu**. **Bana sorular #1** cevaplanmadan başlanmamalı.

```text
Bağlam: Font Dijital Medya Next.js 16 sitesi (CLAUDE.md'yi oku). Marka kuralları: ana renk #5e17eb, yazı tipi Poppins. Kodda ise src/app/globals.css:97 `--color-primaryColor: #5c45fd`, :98 `--color-secondaryColor: #432c8a`, font Inter (src/app/layout.jsx:11-15, `font-inter` sınıfı 20+ bileşende), manifest theme_color #5c45fd. Footer'da hardcoded gradient `#2E2483` (Footer.jsx:51). Bulgu: docs/audit/site-audit-2026-12-13.md → U7.

KARAR (kullanıcı onayladı, DEĞİŞTİR): Ana renk = [#5e17eb]; ikincil = [...]; font = [Poppins, ağırlıklar 400/500/600/700].

Hedef: Tek kaynaktan token; tüm sitede marka renk ve fontu.

Kapsam: globals.css (@theme), layout.jsx (next/font/google Poppins, latin + latin-ext subset; Türkçe karakterler için latin-ext ŞART), `font-inter` kullanımları (token adını `font-sans` veya `font-brand` yap), manifest.js, hardcoded hex'ler (`grep -rn "#[0-9a-fA-F]\{6\}" src`).

Kısıtlar: Yeni paket yok (next/font yeterli). Kontrast: beyaz/#5e17eb = 7.51:1 (geçer); #5e17eb'nin softPink ve diğer açık zeminlerde kontrastını hesapla, < 4.5 olanları raporla ve düzelt.

Adımlar:
1. `design:design-system` ile mevcut renk ve font kullanımının envanterini çıkar.
2. @theme token'larını güncelle; hardcoded hex'leri token'a çevir.
3. Poppins'i next/font ile ekle (display: swap, değişken ad --font-brand); Inter'i kaldır.
4. Önce/sonra ekran görüntüleri ve kontrast tablosu.

Kabul kriterleri: Kodda #5c45fd kalmıyor; Inter yüklenmiyor; tüm metin kombinasyonları ≥ 4.5:1 (büyük metin ≥ 3:1); Türkçe karakterler (ğ, ş, İ, ı) doğru render ediliyor.

Doğrulama: npm run build; `run` skill'i ile 5 sayfanın ekran görüntüsü; `design:accessibility-review`. Commit atma.
```
- **Riskler / geri alma:** Poppins, Inter'den daha geniş bir font; satır taşmaları olabilir (özellikle mobil başlıklar). Geri alma: globals.css ve layout.jsx'i `git restore` ile geri almak.

---

### K18 — Temizlik ve hijyen
- **Beklenen etki:** Bakım kolaylığı, 404'lerin giderilmesi, daha hafif repo.
- **Skill:** `simplify`, `code-review`.
- **Mod:** Doğrudan uygulama.

```text
Bağlam: Font Dijital Medya Next.js 16 sitesi (CLAUDE.md'yi oku). Bulgular (docs/audit/site-audit-2026-12-13.md → X5, P4, X7):
- Hiçbir yerden import edilmeyen dosyalar: src/components/views/home/ServiceBlocks.jsx, src/components/views/home/ProcessSection.jsx, data/dummy-posts.js (ve yalnızca bunların kullandığı asset'ler).
- src/app/manifest.js:31,36 → /icon.png ve /apple-icon.png 404.
- CustomButton'a geçersiz `sizes="lg"` prop'u: src/components/shared/ReferenceSlider.jsx:88, src/components/ui/ServiceInfo.jsx:63 (doğrusu `size`).
- public/ içinde create-next-app varsayılanları: file.svg, globe.svg, next.svg, vercel.svg, window.svg.
- src/assets içinde 1-1.9 MB PNG'ler (serviceBlockImg_3.png, hero_image_pattern.png, blogCard_*.png).
- README create-next-app şablonu.

Hedef: Ölü kodun kaldırılması, 404'lerin giderilmesi, prop hatalarının düzeltilmesi.

Kapsam: yukarıdaki dosyalar; src/app/icon.png ve src/app/apple-icon.png (App Router dosya konvansiyonu; mevcut logodan üret ve manifest'i buna göre güncelle), README.md.

Kısıtlar: Yeni paket yok. Silmeden önce her dosya için `grep -rn` ile referans olmadığını tekrar doğrula ve listeyi bana göster; onayımdan sonra sil. Görselleri yeniden kodlamak için sistemde araç yoksa (sharp CLI, cwebp) bunu raporla, paket kurma.

Adımlar: 1) referans doğrulama listesi → onay → silme. 2) icon dosyaları + manifest. 3) prop düzeltmesi. 4) Büyük PNG'leri WebP'ye çevirme önerisi (araç varsa uygula, import yollarını güncelle). 5) README: kurulum, env (RESEND_API_KEY, WP_API_URL), komutlar, deploy (Hostinger standalone) özeti.

Kabul kriterleri: build/lint geçiyor; /icon.png ve /apple-icon.png 200 (veya manifest yeni yollara işaret ediyor ve 200); silinen dosyalara referans yok.

Doğrulama: npm run lint && npm run build && npm run start; curl ile ikon URL'leri. Commit atma.
```
- **Riskler / geri alma:** Yanlış dosya silmek build'i kırar; build bunu hemen gösterir. `git restore` ile geri alınır.

---

## 7. Bana sorular

1. **Marka kuralları:** Brief'te ana renk `#5e17eb` ve Poppins deniyor, ama canlı sitede `#5c45fd` ve Inter kullanılıyor. Hangisi güncel marka kılavuzu? Bilinçli bir tercih mi, yoksa site yanlış mı? (K17)
2. **Kanonik host:** `www.fontdijitalmedya.com` mu, `fontdijitalmedya.com` mu? Search Console'da hangi property doğrulanmış, hangisi daha çok gösterim alıyor? (K3)
3. **NAP:** Açık adres (mahalle, cadde, no, posta kodu), çalışma saatleri, Google İşletme Profili linki ve doğru Google Maps embed URL'si. Ofis fiziksel olarak ziyarete açık mı? (K5, K10)
4. **Search Console erişimi:** Index kapsamı (`portal.` URL'leri indexlenmiş mi?), sorgular, kanibalize olan sayfalar, Core Web Vitals raporu. CSV export veya kullanıcı erişimi. (S2, S9, P6)
5. **AI botları politikası:** Model eğitimi botlarına (GPTBot, ClaudeBot, Google-Extended, CCBot) izin verilsin mi? AI arama/atıf botlarına izin vermeyi öneriyorum. (K14)
6. **GA4 ve Clarity:** GA4 property erişimi; şu an tanımlı anahtar etkinlikler var mı? Google Ads/Meta Pixel kullanılıyor mu veya planlanıyor mu? (Consent kategorilerini etkiler.) (K7, K8)
7. **Hukuki metinler:** KVKK aydınlatma metni ve çerez politikası avukat tarafından güncel mi? Form verileri Resend (ABD) üzerinden Gmail'e gidiyor; yurt dışı aktarım aydınlatmada geçiyor mu? `fontdijitalmedya.com` domaini Resend'de doğrulanabilir mi (gönderici `iletisim@…` olur)? (K2, M3)
8. **WordPress yönetimi:** WP admin erişimi kimde, yedekleme nasıl yapılıyor? All-in-One WP Migration aktif kullanılıyor mu? `portal.` alt alan adının yalnızca API olarak kalması uygun mu? (K4)
9. **Somut veriler:** Proje sayısı, kuruluş yılı, ekip (isim/unvan/fotoğraf; yazar sayfaları için), müşteri sonuçları (trafik/satış artışı vb.), Google puanı ve yorum sayısı. Hero güven satırı ve vaka çalışmaları için gerekli; uydurmayacağım. (K12, K16)
10. **Deploy:** Hostinger'da Node uygulaması nasıl deploy ediliyor (Git otomatik deploy mu, manuel mi)? Staging ortamı var mı? Birden fazla instance çalışıyor mu? (In-memory rate limit ve ISR davranışı buna bağlı.) (K2, K11)
11. **Performans ölçümü:** Lokal `npm ci` + production build + Lighthouse çalıştırmama izin verir misiniz (paket kurulumu gerektirir)? Ya da bir PSI API anahtarı paylaşabilir misiniz? Core Web Vitals bulguları şu an doğrulanmadı. (P6)
12. **Hedef kitle:** Brief'te boş bırakılmış. Öncelik Adana'daki yerel KOBİ'ler mi, Türkiye geneli mi, belirli sektörler mi (sağlık, inşaat, hukuk vb.)? Hero mesajı ve içerik önceliği buna göre şekillenecek. (K12, K16)
