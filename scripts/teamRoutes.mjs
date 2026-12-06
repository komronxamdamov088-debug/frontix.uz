// Team member detail slugs (/team/:slug, served in every language). Plain
// data so prerender.mjs and generate-sitemap.mjs (run via plain `node`, no TS
// loader) can import it. Keep in sync with the `slug` fields in
// src/data/team.ts. Members hidden from the "all" filter (a founder's second,
// developer-role card) don't get their own page — they already have one via
// their primary slug.
export const TEAM_SLUGS = [
  "Komron-Xamdamov",
  "Abdurahmon-Ahunjanov",
  "Ismail-Ulugbekov",
  "Bahriddin-Ikromov",
  "Akmal-Rustamov",
  "Diyor-Abdurahimov",
  "Behruz-Rahmatullaev",
  "Boxodir-Komolov",
  "malika-rahimova",
];

export const TEAM_PATHS = TEAM_SLUGS.map((slug) => `/team/${slug}`);
