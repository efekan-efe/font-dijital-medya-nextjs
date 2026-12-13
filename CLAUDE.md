# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Marketing/agency website for Font Dijital Medya (Turkish-language site, `lang="tr"`, production domain `www.fontdijitalmedya.com`). Next.js 16 App Router + React 19, plain JavaScript (`.jsx`/`.js`, no TypeScript), Tailwind CSS v4. Code comments and UI copy are in Turkish; route segments are Turkish slugs (`hakkimizda`, `hizmetler`, `iletisim`, `referanslar`, …).

## Commands

```bash
npm run dev     # next dev --turbopack (http://localhost:3000)
npm run build   # next build --turbopack (output: "standalone")
npm run start   # serve the production build
npm run lint    # eslint (flat config extending next/core-web-vitals)
```

There is no test suite.

Env: `RESEND_API_KEY` is required for the contact/analysis forms. Optional: `RESEND_FROM` (sender address, default `onboarding@resend.dev`), `CONTACT_TO` (recipient). `.env*` is gitignored.

## Architecture

### Headless WordPress as the CMS
Almost all content and SEO metadata comes from a WordPress backend at `https://portal.fontdijitalmedya.com/wp-json/wp/v2/...`, fetched directly with `fetch` in server components (URLs are hardcoded, no API client/env var). Key conventions:

- **Static pages** (`src/app/page.jsx`, `src/app/(main)/<slug>/page.jsx`) each fetch the WP *page* with the matching slug (home uses slug `anasayfa`), with `next: { revalidate: 60 }`. The same fetch function feeds both `generateMetadata` and the page body (relies on Next request memoization).
- **SEO** is built from Yoast's `yoast_head_json` on the WP object (`title`, `description`, `og_*`, `twitter_*`), with a hand-written fallback when it's missing. This metadata-building block is duplicated in every page file — keep them consistent when changing SEO behavior.
- **Content fields** come from ACF (`data.acf.*`), passed down as a `data` prop to view sections (e.g. home: `HeroSection`, `GoogleReviews`, `OurServices`, … all receive `acf`). Many ACF fields contain HTML strings rendered with `dangerouslySetInnerHTML`, and components keep hardcoded fallback values when a field is empty.
- ACF image fields sometimes arrive as a numeric media ID instead of a URL; code patches this by fetching `/wp/v2/media/{id}` (see `[slug]/page.jsx` for `hizmet_gorseli`; `src/lib/blog.js` resolves all `blog_kart_gorseli` IDs in one batched `/wp/v2/media?include=…` call).
- The `/blog` listing is fetched on the server (`getBlogPosts()` in `src/lib/blog.js`, ISR) and passed as slim props to the client `BlogPageContent` (filter/search/pagination only). Don't move WP fetches back into the browser — that caused intermittent "Failed to fetch" errors and a ~3 s wait. `app/(main)/blog/loading.jsx` + `BlogCardSkeleton` provide the loading state.

### Catch-all dynamic route `src/app/(main)/[slug]/page.jsx`
Any slug not matching a static route is looked up as both a WP **post** and a WP **page** in parallel (`revalidate: 0`):
- post → blog detail (`BlogBreadcrumb` + `BlogContent` + `BlogSideContent`)
- page → service detail via `components/templates/ServiceTemplate.jsx`, which parses ACF fields (`hizmet_basligi`, `hizmet_aciklamasi`, `hizmet_maddeleri` newline lists, `cozum_listesi` as `Title|Description` lines, `paket_{n}_*` pricing packages)
- neither → `notFound()`

So blog posts and service pages live at the root URL level (`/seo-nedir`, `/web-tasarim`), and `src/app/sitemap.js` builds URLs the same way from WP posts + pages.

### Component layout (`src/components`)
- `layout/` — `UpperHeader`, `Header` (desktop), `MobileHeader`, `Footer`; mounted in `src/app/layout.jsx`, which also mounts `consent/CookieConsent` (GA4 and Microsoft Clarity are loaded only after the visitor accepts; never add analytics scripts directly to the layout — choice stored in localStorage via `src/lib/consent.js`, reopened from the footer's "Çerez tercihleri") and `contact-widget/ContactWidget` (mobile bottom bar + desktop contact panel with WhatsApp topic chips).
- `views/<page>/` — page-specific sections; `templates/` — WP-driven page templates; `shared/` — cross-page composites; `ui/` — small primitives (some shadcn-generated: `accordion`, `pagination`, `Button`); `icons/` — SVG icons as React components.
- Path alias `@/*` → `src/*`. shadcn config in `components.json` (new-york, JS, lucide icons); `cn()` helper in `src/lib/utils.js`.
- Top-level `data/` holds static/dummy JS data (FAQ, reviews, references, templates, footer links), imported by some components instead of WP.

### Server actions
`src/actions/sendContact.js` and `sendAnalysis.js` are `"use server"` actions that email form submissions via Resend. Validation rules live in `src/lib/forms.js` and are shared by the client forms and the actions (keep them in sync by editing only there); spam/rate-limit guards are in `src/lib/formGuard.js` (honeypot field, minimum fill time, in-memory per-IP limit). Shared form UI (KVKK consent checkbox, honeypot, field errors) is in `src/components/ui/FormParts.jsx`. Resend returns `{ error }` instead of throwing — always check it. User input must go through `escapeHtml` before entering email HTML.

### Styling
Tailwind v4 configured in CSS only (`src/app/globals.css`, no tailwind.config). Brand tokens defined in `@theme`: `primaryColor`, `secondaryColor`, `softPink`, `primaryBlack` (use as `text-primaryColor`, etc.). Font is Inter via `next/font/local` (`font-inter`; see Performance rules). The homepage wrapper has the `.homepageMain` class (no scroll-snap; sections size to content with their own `py-*`); `body` gets top padding (`8rem` on desktop) on every other page to clear the absolutely-positioned header — preserve this when changing the header or homepage wrapper. At ≥1280px the root font-size scales up to 18px (`clamp(16px, 1.25vw, 18px)`) so the whole rem-based UI grows on large screens; prefer rem/Tailwind units over px for layout sizes. `--container-7xl` is overridden only from 768px up (keeps side gutters on tablet/desktop); below 768px each homepage section sets its own `max-md:px-5` — don't re-apply a viewport-based container width on mobile (it squeezed content by 80px). Mobile is the primary audience: homepage sections are left-aligned below `md`, carousels show the next card's edge via `SnapCarousel` item widths (e.g. `basis-[86%]`). The global `strong` colour lives in `@layer base` so utilities like `[&_strong]:…` can override it — keep global element styles inside layers. Wheel scrolling is smoothed by Lenis on desktop only (`components/layout/SmoothScroll.jsx`: lazy-imported when idle, own RAF, skipped on touch devices and reduced motion); scrollable overlays need `data-lenis-prevent`, and in-page "scroll to form" buttons use `goToAnalysisForm`/`smoothScrollTo` from that file.

### Performance rules (Lighthouse mobile target: 90+ on every page)
- **No GSAP and no Splide** — both were removed (−80 KB gzip JS on every page). Entrance animation = add `data-reveal` to an element; `RevealObserver.jsx` + the "REVEAL" CSS fade it in once (elements already on screen at load are never hidden). Hover/open effects are plain CSS transitions.
- Carousels use `components/ui/SnapCarousel.jsx` (native CSS scroll-snap; `itemClassName` sets card width, e.g. `basis-[86%]` for the mobile peek). The reference strip is a CSS marquee (`.marquee-track`).
- Never put a CSS `background-image` on above-the-fold sections: it is discovered late and becomes the LCP. The grid pattern is pure CSS (`.hero-grid`).
- Render each piece of content once (responsive classes, not separate mobile/desktop copies); prefer server components — only interactive leaves are `"use client"`.
- Repeated icons: the Font logo is `public/font-logo.svg` (via `FontLogo`), the sparkle is an SVG sprite (`IconSprite` in layout + `<use href="#i-sparkle">`), review stars are CSS (`.star-rating`). Inline SVG is duplicated in the RSC payload, so avoid repeating large inline SVGs.
- The cookie banner is server-rendered (an inline `<head>` script sets `html[data-consent="set"]` to hide it for returning visitors); don't make above-the-fold UI appear only after hydration — it becomes a late LCP.
- WP-backed routes are ISR (`revalidate`), never `revalidate: 0`; `[slug]` uses `generateStaticParams() → []` so each page is cached after its first request. Don't enable `experimental.inlineCss` (it duplicates the whole CSS into the RSC payload, ~3× the bytes).
- Font: a single local Inter subset `src/app/fonts/inter-tr-400-700.woff2` (~43 KB, only Turkish/Latin-1 glyphs, weight axis 400–700) loaded via `next/font/local` — Google's latin + latin-ext files were ~133 KB. Regenerate with `node scripts/fetch-font-subset.mjs`; if you start using `font-light`/`font-extrabold` etc., widen the weight range there and in `layout.jsx`.
- Things that are not visible on first paint load as separate chunks: `LazyContactWidget` (`next/dynamic`, `ssr:false`), the mobile menu panel `MobileMenu.jsx` (loaded on first tap of the hamburger), and the desktop services menu `ServicesHeader` (loaded on nav hover/open). Keep new off-screen/on-demand UI out of the initial bundle the same way.
- Images visible on the first screen use the `next/image` `preload` prop (adds a `<link rel="preload">` in `<head>`); give every `<Image>` a realistic `sizes`.
- Measure with `next build && next start`, never `next dev`. Phone/WhatsApp/e-mail link clicks are sent to GA4 as `contact_click` by `ConversionTracking.jsx` (location from the nearest `data-track-location`); successful forms send `generate_lead`.

### Images
`next.config.mjs` whitelists remote images from `fontdijitalmedya.com`, `www.`, `portal.` (`/wp-content/uploads/**`), `placehold.co` and localhost; SVGs are allowed. Add new remote hosts there.
