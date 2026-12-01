// First-touch traffic source, so every lead says where it came from
// (Google/Yandex organic, ads, Telegram, direct...). Stored in localStorage and
// attached to the contact form and voice leads.
const KEY = "frontix_attribution_v1";

export interface Attribution {
  source: string;
  landing: string;
  at: string;
}

const SEARCH: [RegExp, string][] = [
  [/(^|\.)google\./, "Google (organik)"],
  [/(^|\.)yandex\./, "Yandex (organik)"],
  [/(^|\.)ya\.ru$/, "Yandex (organik)"],
  [/(^|\.)bing\.com$/, "Bing (organik)"],
  [/(^|\.)duckduckgo\.com$/, "DuckDuckGo (organik)"],
];
const SOCIAL: [RegExp, string][] = [
  [/(^|\.)(t\.me|telegram\.org|web\.telegram\.org)$/, "Telegram"],
  [/(^|\.)instagram\.com$|(^|\.)l\.instagram\.com$/, "Instagram"],
  [/(^|\.)facebook\.com$|(^|\.)fb\.com$/, "Facebook"],
  [/(^|\.)linkedin\.com$/, "LinkedIn"],
  [/(^|\.)youtube\.com$/, "YouTube"],
];

export function classifySource(referrer: string, search: string, ownHost: string): string {
  const params = new URLSearchParams(search);
  if (params.get("gclid") || params.get("yclid") || /cpc|ppc|paid/i.test(params.get("utm_medium") ?? "")) {
    return `Reklama (${params.get("utm_source") || (params.get("yclid") ? "yandex" : "google")})`;
  }
  const utm = params.get("utm_source");
  if (utm) return `UTM: ${utm}`;
  if (!referrer) return "To'g'ridan-to'g'ri (direct)";
  let host = "";
  try {
    host = new URL(referrer).hostname.toLowerCase();
  } catch {
    return "To'g'ridan-to'g'ri (direct)";
  }
  if (host === ownHost || host.endsWith(`.${ownHost}`)) return "";
  for (const [re, label] of [...SEARCH, ...SOCIAL]) if (re.test(host)) return label;
  return `Boshqa sayt: ${host}`;
}

/** Call once on app start. Keeps the first external touch only. */
export function captureAttribution(): void {
  try {
    if (localStorage.getItem(KEY)) return;
    const source = classifySource(document.referrer, window.location.search, window.location.hostname);
    if (!source) return; // internal navigation before any touch was stored
    const value: Attribution = { source, landing: window.location.pathname, at: new Date().toISOString() };
    localStorage.setItem(KEY, JSON.stringify(value));
  } catch {
    /* storage blocked — attribution is best-effort */
  }
}

export function getAttribution(): Pick<Attribution, "source" | "landing"> | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const { source, landing } = JSON.parse(raw) as Attribution;
    return { source, landing };
  } catch {
    return null;
  }
}
