export type SeasonPhase = "newyear" | "winter" | "off";

export interface Season {
  phase: SeasonPhase;
  /** The year being welcomed (Dec) or already welcomed (Jan). */
  year: number;
  /** Calendar days until Jan 1 in Tashkent; 0 once the new year has started. */
  daysLeft: number;
  /** The "free IT for 10 businesses" giveaway is accepting applications. */
  promoOpen: boolean;
}

declare global {
  interface Window {
    /** Set by scripts/prerender.mjs so seasonal decor never ends up in the static HTML. */
    __PRERENDER__?: boolean;
  }
}

// One-off giveaway: applications close at the end of Jan 31, 2027 (Tashkent), then the draw.
const PROMO_START = Date.parse("2026-12-01T00:00:00+05:00");
const PROMO_END = Date.parse("2027-02-01T00:00:00+05:00");
export const PROMO_PATH = "/contact?aksiya=yangi-yil";

// New Year discounts (USD), open for the same period as the giveaway.
export type OfferKey = "website" | "qr" | "admin";
export const OFFERS: { key: OfferKey; oldPrice: number; price: number }[] = [
  { key: "website", oldPrice: 350, price: 250 },
  { key: "qr", oldPrice: 50, price: 30 },
  { key: "admin", oldPrice: 250, price: 100 },
];
export const offerPath = (key: OfferKey) => `/contact?aksiya=chegirma&xizmat=${key}`;

const TASHKENT_OFFSET_MS = 5 * 60 * 60 * 1000;

/**
 * Winter decor switches itself on and off by date (Tashkent time):
 * Dec 1 - Jan 14 is the full New Year look, Jan 15 - end of Feb is snow only.
 * `?season=newyear|winter|off` previews a phase at any time of the year.
 */
export function getSeason(now = Date.now()): Season {
  const local = new Date(now + TASHKENT_OFFSET_MS);
  const month = local.getUTCMonth();
  const day = local.getUTCDate();
  const isDecember = month === 11;

  let phase: SeasonPhase = "off";
  if (isDecember || (month === 0 && day <= 14)) phase = "newyear";
  else if (month <= 1) phase = "winter";

  if (window.__PRERENDER__) {
    phase = "off";
  } else {
    const preview = new URLSearchParams(window.location.search).get("season");
    if (preview === "newyear" || preview === "winter" || preview === "off") phase = preview;
  }

  return {
    phase,
    year: local.getUTCFullYear() + (isDecember ? 1 : 0),
    daysLeft: isDecember ? 32 - day : 0,
    promoOpen: !window.__PRERENDER__ && now >= PROMO_START && now < PROMO_END,
  };
}
