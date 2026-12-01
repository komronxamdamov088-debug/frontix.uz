import { useEffect } from "react";
import { SITE } from "@/data/site";
import { useLanguage } from "@/context/LanguageContext";
import { LANGS, localizePath } from "@/i18n/langRoutes";
import type { Lang } from "@/i18n/translations";

const OG_LOCALE: Record<Lang, string> = { uz: "uz_UZ", ru: "ru_RU", en: "en_US" };

interface SeoProps {
  title: string;
  description: string;
  keywords?: string;
  path?: string;
  jsonLd?: object | object[];
  /** Keep this page out of the index (404 pages etc.). */
  noindex?: boolean;
}

function setMeta(attr: "name" | "property", key: string, content: string) {
  let el = document.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

const MAX_DESCRIPTION = 160;

/** Google cuts snippets at ~160 chars — trim at a word boundary instead. */
function clampDescription(text: string): string {
  if (text.length <= MAX_DESCRIPTION) return text;
  const cut = text.slice(0, MAX_DESCRIPTION - 1);
  return cut.slice(0, cut.lastIndexOf(" ")).replace(/[,;:—–-]\s*$/, "") + "…";
}

const MAX_TITLE = 60;
const TITLE_BREAKS = [": ", " — ", " – ", " - ", ", ", " | "];

/**
 * Google truncates titles at ~60 chars. Prefer "title | FRONTIX"; if that is
 * too long drop the brand suffix (Google shows the site name anyway); if the
 * title itself is still too long, cut at the last natural break.
 */
export function buildTitle(title: string): string {
  const brandSuffix = new RegExp(`\\s*[|—–-]\\s*${SITE.name}.*$`);
  const base = title.replace(brandSuffix, "").trim();
  const withBrand = `${base} | ${SITE.name}`;
  if (withBrand.length <= MAX_TITLE) return withBrand;
  if (base.length <= MAX_TITLE) return base;
  const head = base.slice(0, MAX_TITLE + 1);
  let cutAt = -1;
  for (const b of TITLE_BREAKS) cutAt = Math.max(cutAt, head.lastIndexOf(b));
  if (cutAt < 40) cutAt = head.lastIndexOf(" ");
  return base.slice(0, cutAt > 0 ? cutAt : MAX_TITLE).replace(/[,:;—–-]\s*$/, "");
}

export function Seo({ title, description: rawDescription, keywords, path = "/", jsonLd, noindex = false }: SeoProps) {
  const description = clampDescription(rawDescription);
  const { lang } = useLanguage();

  useEffect(() => {
    const fullTitle = buildTitle(title);
    document.title = fullTitle;

    const url = `${SITE.url}${localizePath(lang, path)}`;

    setMeta("name", "description", description);
    if (keywords) {
      setMeta("name", "keywords", keywords);
    } else {
      document.querySelector('meta[name="keywords"]')?.remove();
    }
    setMeta("property", "og:title", fullTitle);
    setMeta("property", "og:description", description);
    setMeta("property", "og:type", "website");
    setMeta("property", "og:url", url);
    setMeta("property", "og:site_name", SITE.name);
    setMeta("property", "og:image", `${SITE.url}/og-image.png`);
    setMeta("property", "og:image:width", "1200");
    setMeta("property", "og:image:height", "630");
    setMeta("property", "og:image:alt", fullTitle);
    setMeta("property", "og:locale", OG_LOCALE[lang]);
    setMeta("name", "twitter:image", `${SITE.url}/og-image.png`);
    setMeta("name", "twitter:card", "summary_large_image");
    setMeta("name", "twitter:title", fullTitle);
    setMeta("name", "twitter:description", description);

    let canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement("link");
      canonical.setAttribute("rel", "canonical");
      document.head.appendChild(canonical);
    }
    canonical.setAttribute("href", url);

    setMeta("name", "robots", noindex ? "noindex, follow" : "index, follow");
  }, [title, description, keywords, path, lang, noindex]);

  // hreflang alternates so search engines know the uz/ru/en URLs are the same
  // page in different languages, not duplicate content.
  useEffect(() => {
    // Defensively clear any alternate-link tags already present (e.g. baked
    // into a static/prerendered shell) before adding this page's own set, so
    // navigating between documents never accumulates duplicates.
    document.head.querySelectorAll('link[rel="alternate"][hreflang]').forEach((el) => el.remove());

    const nodes: HTMLLinkElement[] = [];
    const addAlternate = (hreflang: string, href: string) => {
      const link = document.createElement("link");
      link.setAttribute("rel", "alternate");
      link.setAttribute("hreflang", hreflang);
      link.setAttribute("href", href);
      document.head.appendChild(link);
      nodes.push(link);
    };
    for (const l of LANGS) addAlternate(l, `${SITE.url}${localizePath(l, path)}`);
    addAlternate("x-default", `${SITE.url}${localizePath("uz", path)}`);

    return () => {
      for (const node of nodes) node.remove();
    };
  }, [path]);

  useEffect(() => {
    document.head.querySelectorAll('script[data-page-json-ld="true"]').forEach((el) => el.remove());

    const nodes: HTMLScriptElement[] = [];
    const entries = jsonLd ? (Array.isArray(jsonLd) ? jsonLd : [jsonLd]) : [];
    for (const entry of entries) {
      const script = document.createElement("script");
      script.type = "application/ld+json";
      script.dataset.pageJsonLd = "true";
      script.textContent = JSON.stringify(entry);
      document.head.appendChild(script);
      nodes.push(script);
    }
    return () => {
      for (const node of nodes) node.remove();
    };
  }, [jsonLd]);

  return null;
}

export function breadcrumbJsonLd(items: { name: string; path: string }[], lang: Lang) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: `${SITE.url}${localizePath(lang, item.path)}`,
    })),
  };
}
