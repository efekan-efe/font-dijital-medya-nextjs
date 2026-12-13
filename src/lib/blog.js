import { authorDisplayName } from "@/lib/site";

// Blog listesi verisi: sunucuda WP'den çekilir, sayfa ile birlikte önbelleğe alınır (ISR).
// Tarayıcı WP'ye hiç istek atmaz; istemciye yalnızca kartın ihtiyaç duyduğu alanlar gönderilir.
const WP_API = "https://portal.fontdijitalmedya.com/wp-json/wp/v2";
export const BLOG_REVALIDATE = 300; // saniye

const POST_FIELDS = "id,title,excerpt,slug,date,content,acf,_links,_embedded";
const PLACEHOLDER_IMAGE = "https://placehold.co/600x400?text=Gorsel+Yok";
const PLACEHOLDER_AVATAR = "https://placehold.co/96x96?text=Yazar";

const stripHtml = (html = "") => html.replace(/<[^>]*>?/gm, "");

const decodeEntities = (text = "") =>
  text
    .replace(/&#8217;|&#8216;/g, "'")
    .replace(/&#8220;|&#8221;/g, '"')
    .replace(/&#8211;/g, "–")
    .replace(/&#8230;|\[&hellip;\]|&hellip;/g, "…")
    .replace(/&amp;/g, "&")
    .replace(/&nbsp;/g, " ")
    .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(Number(code)));

const readingTime = (content) => {
  const words = stripHtml(content).trim().split(/\s+/).filter(Boolean).length;
  return `${Math.max(1, Math.ceil(words / 200))} dk okuma`;
};

async function fetchJson(url) {
  const res = await fetch(url, { next: { revalidate: BLOG_REVALIDATE } });
  if (!res.ok) throw new Error(`WP isteği başarısız (${res.status}): ${url}`);
  return { data: await res.json(), totalPages: Number(res.headers.get("X-WP-TotalPages") || 1) };
}

// Tüm yazıları çeker (100'den fazlaysa kalan sayfaları paralel çeker)
async function fetchAllPosts() {
  const base = `${WP_API}/posts?_embed=author,wp:featuredmedia,wp:term&per_page=100&_fields=${POST_FIELDS}`;
  const first = await fetchJson(`${base}&page=1`);
  if (first.totalPages <= 1) return first.data;
  const rest = await Promise.all(Array.from({ length: first.totalPages - 1 }, (_, i) => fetchJson(`${base}&page=${i + 2}`)));
  return first.data.concat(...rest.map((r) => r.data));
}

// ACF kart görseli bazen medya ID'si (sayı) olarak gelir: hepsini tek istekte URL'ye çevir
async function resolveMediaIds(ids) {
  if (ids.length === 0) return new Map();
  try {
    const { data } = await fetchJson(`${WP_API}/media?include=${ids.join(",")}&per_page=100&_fields=id,source_url`);
    return new Map(data.map((media) => [media.id, media.source_url]));
  } catch (error) {
    console.error("Blog kart görselleri çözülemedi:", error);
    return new Map();
  }
}

function acfImageUrl(value, mediaMap) {
  if (!value) return null;
  if (typeof value === "string") return value;
  if (typeof value === "number") return mediaMap.get(value) || null;
  if (typeof value === "object" && value.url) return value.url;
  return null;
}

export async function getBlogPosts() {
  const posts = await fetchAllPosts();
  const mediaIds = [...new Set(posts.map((post) => post.acf?.blog_kart_gorseli).filter((value) => typeof value === "number"))];
  const mediaMap = await resolveMediaIds(mediaIds.slice(0, 100));

  return posts.map((post) => {
    const terms = post._embedded?.["wp:term"]?.[0] || [];
    const author = post._embedded?.author?.[0];
    return {
      id: post.id,
      slug: post.slug,
      title: decodeEntities(post.title?.rendered || ""),
      description: decodeEntities(stripHtml(post.excerpt?.rendered || "")).trim(),
      image: acfImageUrl(post.acf?.blog_kart_gorseli, mediaMap) || post._embedded?.["wp:featuredmedia"]?.[0]?.source_url || PLACEHOLDER_IMAGE,
      categories: terms[0]?.name || "Genel",
      categoryNames: terms.map((term) => term.name),
      authorName: authorDisplayName(author?.name),
      authorImg: author?.avatar_urls?.["96"] || PLACEHOLDER_AVATAR,
      readingTime: readingTime(post.content?.rendered),
      publishDate: post.date,
    };
  });
}
