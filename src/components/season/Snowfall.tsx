import { useEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";
import { useSeason } from "@/context/SeasonContext";
import { useTheme } from "@/context/ThemeContext";

interface Flake {
  x: number;
  y: number;
  size: number;
  speed: number;
  sway: number;
  phase: number;
  spin: number;
  angle: number;
  alpha: number;
  depth: number;
  sprite: HTMLCanvasElement;
}

const MAX_FLAKES = 190;
const AREA_PER_FLAKE = 8000;
const SPRITE = 48;

/**
 * Flakes are drawn once to small canvases and then blitted. A real flake at
 * this distance is an uneven clump, not a disc, so each sprite is a cluster of
 * soft blobs; `blur` spreads the clump for flakes that are out of focus.
 */
function makeSprite(rgb: string, blur: number): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SPRITE;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;
  const c = SPRITE / 2;
  const blobs = blur > 0.5 ? 3 : 7;
  for (let i = 0; i < blobs; i++) {
    const angle = Math.random() * Math.PI * 2;
    const dist = Math.random() * c * (blur > 0.5 ? 0.12 : 0.36);
    const x = c + Math.cos(angle) * dist;
    const y = c + Math.sin(angle) * dist;
    const r = c * (blur > 0.5 ? 0.85 : 0.3 + Math.random() * 0.28);
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(${rgb},${blur > 0.5 ? 0.42 : 0.85})`);
    g.addColorStop(blur > 0.5 ? 0.6 : 0.45, `rgba(${rgb},${blur > 0.5 ? 0.26 : 0.5})`);
    g.addColorStop(1, `rgba(${rgb},0)`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, SPRITE, SPRITE);
  }
  return canvas;
}

function makeFlake(w: number, h: number, sharp: HTMLCanvasElement[], soft: HTMLCanvasElement[]): Flake {
  // depth 0 = far away, 1 = right in front of the lens. Most flakes are far.
  const depth = Math.random() ** 2.4;
  const outOfFocus = depth > 0.93;
  const pool = outOfFocus ? soft : sharp;
  return {
    x: Math.random() * w,
    y: Math.random() * h,
    size: outOfFocus ? 16 + Math.random() * 12 : 2.6 + depth * 9,
    speed: 22 + depth * 78,
    sway: 4 + depth * 14,
    phase: Math.random() * Math.PI * 2,
    spin: (Math.random() - 0.5) * 1.4,
    angle: Math.random() * Math.PI * 2,
    alpha: outOfFocus ? 0.18 : 0.45 + Math.random() * 0.45,
    depth,
    sprite: pool[Math.floor(Math.random() * pool.length)],
  };
}

function Snow() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { theme } = useTheme();

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    // White snow is invisible on the light theme, so there it is an icy blue-grey.
    const rgb = theme === "dark" ? "255,255,255" : "158,184,232";
    const sharp = Array.from({ length: 6 }, () => makeSprite(rgb, 0));
    const soft = Array.from({ length: 3 }, () => makeSprite(rgb, 1));

    let w = 0;
    let h = 0;
    let flakes: Flake[] = [];

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const prevW = w;
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.min(MAX_FLAKES, Math.round((w * h) / AREA_PER_FLAKE));
      // Mobile browsers fire resize when the URL bar hides; keep the flakes then.
      if (prevW !== w || flakes.length === 0) {
        flakes = Array.from({ length: count }, () => makeFlake(w, h, sharp, soft));
      }
    };

    let frame = 0;
    let last = performance.now();
    const draw = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const s = now / 1000;
      // Slow gusts: sines with unrelated periods never visibly repeat.
      const wind = 14 + 16 * Math.sin(s * 0.13) + 10 * Math.sin(s * 0.37 + 1.7);
      ctx.clearRect(0, 0, w, h);
      for (const f of flakes) {
        f.phase += dt * (0.7 + f.depth * 0.6);
        f.angle += f.spin * dt;
        f.x += (wind * (0.35 + f.depth) + Math.cos(f.phase) * f.sway) * dt;
        f.y += f.speed * (1 + 0.12 * Math.sin(f.phase * 1.7)) * dt;
        const m = f.size;
        if (f.y > h + m) {
          f.y = -m;
          f.x = Math.random() * w;
        }
        if (f.x > w + m) f.x = -m;
        else if (f.x < -m) f.x = w + m;
        ctx.globalAlpha = f.alpha;
        ctx.save();
        ctx.translate(f.x, f.y);
        ctx.rotate(f.angle);
        ctx.drawImage(f.sprite, -m / 2, -m / 2, m, m);
        ctx.restore();
      }
      frame = requestAnimationFrame(draw);
    };

    resize();
    window.addEventListener("resize", resize);
    frame = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
    };
  }, [theme]);

  return <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none fixed inset-0 z-30 h-full w-full" />;
}

export function Snowfall() {
  const { showWinter } = useSeason();
  const reducedMotion = useReducedMotion();
  return showWinter && !reducedMotion ? <Snow /> : null;
}
