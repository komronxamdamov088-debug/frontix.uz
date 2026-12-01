// Blog post slugs (/blog/:slug, in every language). Plain data so both prerender.mjs and
// generate-sitemap.mjs (run via plain `node`, no TS loader) can import it
// without duplicating the list twice. Keep in sync with the `blogPosts` array
// in src/data/blog.ts.
export const BLOG_SLUGS = [
  "qr-menyu-nima-va-qanday-ishlaydi",
  "telegram-bot-orqali-mijozlar-bilan-ishlash",
  "kichik-biznes-uchun-veb-sayt-kerakmi",
  "onlayn-buyurtma-tizimi-restoran-uchun",
  "crm-nima-kichik-biznesga-kerakmi",
  "sayt-yaratish-narxi-nimaga-bogliq",
  "it-xizmatlar-narxi-toshkent",
  "it-kompaniya-qanday-tanlash-toshkent",
  "telegram-bot-yaratish-narxi-toshkent",
  "qr-menyu-narxi-toshkent",
  "biznesni-avtomatlashtirish-toshkent",
  "crm-narxi-toshkent",
  "telegram-bot-biznes-uchun-soha-boyicha",
  "crm-dlya-malogo-biznesa-tashkent",
  "chat-bot-dlya-salona-krasoty-tashkent",
  "crm-dlya-kliniki-tashkent",
  "tayyor-crm-yoki-maxsus-crm",
  "google-yandex-xaritada-biznes-qanday-topiladi",
  "telegram-bot-restoran-uchun-buyurtma-va-tolov",
];

export const BLOG_ROUTES = BLOG_SLUGS.map((slug) => `/blog/${slug}`);
