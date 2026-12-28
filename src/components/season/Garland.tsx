import { cn } from "@/lib/utils";

const SEGMENT_W = 168;
const SEGMENTS = 20; // covers 3360px; the overflow is clipped
const COLORS = ["amber", "blue", "red"] as const;
const GLASS = {
  amber: { core: "#fff6dc", mid: "#ffbe45", edge: "#b8700f" },
  blue: { core: "#e6f0ff", mid: "#4c86ff", edge: "#173f9e" },
  red: { core: "#ffe6df", mid: "#ff5a48", edge: "#96190f" },
};
// Real strings never hang evenly: each bulb gets its own offset, tilt and size.
const JITTER = [
  { dx: -3, tilt: -9, s: 1 },
  { dx: 4, tilt: 6, s: 0.92 },
  { dx: -1, tilt: 13, s: 1.05 },
  { dx: 5, tilt: -4, s: 0.96 },
  { dx: -5, tilt: 8, s: 1.02 },
];
const SAGS = [34, 27, 38, 30];

/** String of glass bulbs hanging from the bottom edge of the navbar. */
export function Garland({ hidden }: { hidden: boolean }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-x-0 top-full flex overflow-hidden transition-opacity duration-300",
        hidden && "opacity-0",
      )}
    >
      <svg width="0" height="0" className="absolute">
        <defs>
          {COLORS.map((c) => (
            <g key={c}>
              <radialGradient id={`bulb-${c}`} cx="0.45" cy="0.45" r="0.62">
                <stop offset="0" stopColor={GLASS[c].core} />
                <stop offset="0.42" stopColor={GLASS[c].mid} />
                <stop offset="1" stopColor={GLASS[c].edge} />
              </radialGradient>
              <radialGradient id={`halo-${c}`}>
                <stop offset="0" stopColor={GLASS[c].mid} stopOpacity="0.55" />
                <stop offset="0.35" stopColor={GLASS[c].mid} stopOpacity="0.2" />
                <stop offset="1" stopColor={GLASS[c].mid} stopOpacity="0" />
              </radialGradient>
            </g>
          ))}
        </defs>
      </svg>

      {Array.from({ length: SEGMENTS }, (_, s) => {
        const sag = SAGS[s % SAGS.length];
        return (
          <svg key={s} width={SEGMENT_W} height="58" viewBox={`0 0 ${SEGMENT_W} 58`} fill="none" className="shrink-0 overflow-visible">
            <path d={`M0,0 Q${SEGMENT_W / 2},${sag} ${SEGMENT_W},0`} className="stroke-[#1d2b25] dark:stroke-[#33463d]" strokeWidth="1.8" />
            {[0.14, 0.38, 0.62, 0.86].map((base, i) => {
              const n = s * 4 + i;
              const j = JITTER[n % JITTER.length];
              const color = COLORS[n % COLORS.length];
              const t = base + j.dx / SEGMENT_W;
              return (
                <g key={i} transform={`translate(${SEGMENT_W * t} ${2 * sag * t * (1 - t)}) rotate(${j.tilt}) scale(${j.s})`}>
                  <path d="M-2.6,-1 H2.6 L2.2,5 H-2.2Z" className="fill-[#1d2b25] dark:fill-[#3d5248]" />
                  <g className="garland-bulb" style={{ animationDelay: `${-((n * 7) % 11) * 0.45}s` }}>
                    <circle cy="12" r="21" fill={`url(#halo-${color})`} />
                    <path d="M-2.6,5 C-6,8.5 -5.4,14.5 0,20 C5.4,14.5 6,8.5 2.6,5Z" fill={`url(#bulb-${color})`} />
                  </g>
                  <path d="M-2.8,8.5 C-3.7,10.4 -3.4,12.4 -2.4,14" stroke="#fff" strokeOpacity="0.75" strokeWidth="0.9" strokeLinecap="round" />
                </g>
              );
            })}
          </svg>
        );
      })}
    </div>
  );
}
