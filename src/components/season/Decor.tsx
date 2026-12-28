import landscapeDay from "@/assets/season/landscape-day.webp";
import landscapeNight from "@/assets/season/landscape-night.webp";
import { cn } from "@/lib/utils";
import { useSeason } from "@/context/SeasonContext";

/** Sits on the top-left corner of the logo mark. */
export function SantaHat({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 32" aria-hidden="true" fill="none" className={cn("pointer-events-none absolute", className)}>
      <defs>
        <linearGradient id="hat-felt" x1="8" y1="6" x2="30" y2="24" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#ef4a4a" />
          <stop offset="0.55" stopColor="#c91f2b" />
          <stop offset="1" stopColor="#8c0f1b" />
        </linearGradient>
        <radialGradient id="hat-fur" cx="0.4" cy="0.3" r="0.8">
          <stop offset="0.3" stopColor="#ffffff" />
          <stop offset="1" stopColor="#bccbe6" />
        </radialGradient>
      </defs>
      <path d="M7,23 C9,11 17,3 26,4 C32,5 35,10 36,17 C32,13 30,12 28,13 C30,16 31,19 32,23Z" fill="url(#hat-felt)" />
      <path d="M28,13 C24,10 21,10 18,12 M27,14 C26,17 25,20 25,23" stroke="#7d0d18" strokeOpacity="0.55" strokeWidth="1" strokeLinecap="round" />
      <circle cx="36" cy="18.5" r="4" fill="url(#hat-fur)" />
      <path
        d="M5,29 C2.4,28.6 2,25.6 3.6,24.2 C3.8,21.6 6.6,20.8 8.2,21.8 C10,20 12.6,20.4 13.8,21.6 C15.8,19.9 18.4,20.3 19.6,21.6 C21.6,19.9 24.2,20.3 25.4,21.6 C27.2,20.1 29.8,20.5 30.8,21.8 C33.4,21 35.8,22.8 35.2,25 C36.4,27.2 34.6,29.4 32.2,29 C30.4,30.6 27.8,30.4 26.6,29.4 C24.6,30.8 22,30.6 20.6,29.4 C18.6,30.8 16,30.6 14.6,29.4 C12.6,30.8 10,30.6 8.8,29.4 C7.4,30.2 5.8,30 5,29Z"
        fill="url(#hat-fur)"
      />
    </svg>
  );
}

/** Snow settled on the top edge of a card; the filter roughens the edge and adds grain. */
export function SnowCap({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 420 44"
      aria-hidden="true"
      fill="none"
      className={cn("pointer-events-none absolute h-auto w-full overflow-visible", className)}
    >
      <defs>
        <linearGradient id="snow-cap" x1="0" y1="4" x2="0" y2="34" gradientUnits="userSpaceOnUse">
          <stop offset="0.15" className="[stop-color:#fbfdff] dark:[stop-color:#ffffff]" />
          <stop offset="0.6" className="[stop-color:#dfe8f8] dark:[stop-color:#dbe5f7]" />
          <stop offset="1" className="[stop-color:#a9bcdf] dark:[stop-color:#93a8d0]" />
        </linearGradient>
        <filter id="snow-rough" x="-3%" y="-30%" width="106%" height="180%">
          <feTurbulence type="fractalNoise" baseFrequency="0.09" numOctaves="3" seed="4" result="lumps" />
          <feDisplacementMap in="SourceGraphic" in2="lumps" scale="7" xChannelSelector="R" yChannelSelector="G" result="shape" />
          <feTurbulence type="fractalNoise" baseFrequency="0.55" numOctaves="2" seed="9" result="grain" />
          <feDiffuseLighting in="grain" surfaceScale="0.6" lightingColor="#ffffff" result="lit">
            <feDistantLight azimuth="250" elevation="72" />
          </feDiffuseLighting>
          <feComposite in="lit" in2="shape" operator="in" result="litShape" />
          <feBlend in="litShape" in2="shape" mode="multiply" result="snow" />
          <feDropShadow in="snow" dx="0" dy="2" stdDeviation="2" floodColor="#0b1a3a" floodOpacity="0.28" />
        </filter>
      </defs>
      <path
        d="M8,26 C9,17 20,12 40,11 C66,7 92,10 122,9 C152,5 188,8 220,7 C252,4 288,8 318,9 C346,7 378,9 396,14 C408,17 413,21 412,26 C410,30 402,29 396,27 C382,24 374,26 364,29 C354,32 344,29 334,27 C312,24 296,27 282,31 C270,34 258,30 246,27 C222,24 204,26 190,29 C176,33 160,31 148,27 C126,24 108,26 94,30 C82,33 70,29 58,27 C44,25 34,27 26,30 C16,33 8,31 8,26Z"
        fill="url(#snow-cap)"
        filter="url(#snow-rough)"
      />
    </svg>
  );
}

const landscapeClass =
  "h-full w-full object-cover object-bottom [mask-image:linear-gradient(to_bottom,transparent,#000_55%)]";

/** Winter village that closes the page under the footer text; fades into the footer background. */
export function WinterLandscape() {
  const { showWinter } = useSeason();
  if (!showWinter) return null;

  return (
    <div aria-hidden="true" className="pointer-events-none -mt-10 h-52 sm:-mt-16 sm:h-80">
      <img src={landscapeDay} alt="" width={1536} height={512} loading="lazy" className={cn(landscapeClass, "dark:hidden")} />
      <img src={landscapeNight} alt="" width={1536} height={512} loading="lazy" className={cn(landscapeClass, "hidden dark:block")} />
    </div>
  );
}
