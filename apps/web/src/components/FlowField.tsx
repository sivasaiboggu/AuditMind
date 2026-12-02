import { useEffect, useRef } from 'react';
import {
  HERO_FLOW,
  clearZonePoint,
  fieldAngle,
  lineCountForWidth,
  makeNoise2,
  mulberry32,
  traceLines,
  type FlowFieldSettings,
} from '../lib/flow-field';

/**
 * Ruled Current: the generative flow field behind the landing hero.
 *
 * Thin ink lines cross the cream desk, following a seeded noise field.
 * One line in twenty four is seal burgundy. The lines drift slowly and
 * bend away from the pointer, as if a hand were shading the page.
 *
 * Two canvases: the lower one draws the whole page once on load, so the
 * hero is complete from the first paint, and the upper one carries the
 * slow living drift. The canvas pauses when it leaves the screen, when
 * the tab is hidden, and under reduced motion only the still page is
 * drawn. Narrow screens get fewer lines. The canvases are decorative
 * and hidden from assistive tech; the hero text stays in the document.
 */

interface Particle {
  x: number;
  y: number;
  trail: Array<{ x: number; y: number }>;
  accent: boolean;
}

const TRAIL = 64;
const INK_LIGHT = 'rgba(30, 28, 26, 0.13)';
const INK_DARK = 'rgba(245, 241, 234, 0.14)';
const SEAL_LIGHT = 'rgba(124, 45, 45, 0.30)';
const SEAL_DARK = 'rgba(208, 138, 138, 0.34)';

export function FlowField({ settings = HERO_FLOW }: { settings?: FlowFieldSettings }) {
  const stillRef = useRef<HTMLCanvasElement>(null);
  const liveRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const still = stillRef.current;
    const canvas = liveRef.current;
    const wrap = wrapRef.current;
    if (!still || !canvas || !wrap) return;
    const ctx = canvas.getContext('2d');
    const stillCtx = still.getContext('2d');
    if (!ctx || !stillCtx) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const noise = makeNoise2(settings.seed);
    const pointer = { x: -9999, y: -9999 };
    let particles: Particle[] = [];
    let width = 0;
    let height = 0;
    let raf = 0;
    let visible = true;
    let stopped = false;

    const isDark = () => document.documentElement.classList.contains('dark');

    function seedParticles() {
      const random = mulberry32(settings.seed);
      /* The live layer is a light drift over the still page, so it
         carries fewer lines than the still layer below it. */
      const count = Math.round(lineCountForWidth(settings.lineCount, width) * 0.4);
      particles = Array.from({ length: count }, (_, i) => ({
        x: random() * width,
        y: random() * height,
        trail: [],
        accent: i % settings.accentEvery === settings.accentEvery - 1,
      }));
    }

    function drawTrail(p: Particle) {
      if (p.trail.length < 2) return;
      ctx.beginPath();
      ctx.moveTo(p.trail[0].x, p.trail[0].y);
      for (const point of p.trail) ctx.lineTo(point.x, point.y);
      ctx.strokeStyle = p.accent ? (isDark() ? SEAL_DARK : SEAL_LIGHT) : (isDark() ? INK_DARK : INK_LIGHT);
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    function angleAt(x: number, y: number): number {
      let angle = fieldAngle(noise, x, y);
      const dx = x - pointer.x;
      const dy = y - pointer.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 140 && dist > 0.5) {
        const away = Math.atan2(dy, dx);
        const push = (1 - dist / 140) * 0.9;
        const diff = ((away - angle + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
        angle += diff * push;
      }
      return angle;
    }

    function step() {
      ctx.clearRect(0, 0, width, height);
      for (const p of particles) {
        for (let s = 0; s < settings.speed; s += 1) {
          const angle = angleAt(p.x, p.y);
          p.x += Math.cos(angle) * 2.2;
          p.y += Math.sin(angle) * 2.2;
          if (p.x < -20 || p.x > width + 20 || p.y < -20 || p.y > height + 20) {
            p.x = Math.random() * width;
            p.y = Math.random() * height;
            p.trail = [];
          }
        }
        p.trail.push(clearZonePoint({ x: p.x, y: p.y }, settings.clearZone, width, height));
        if (p.trail.length > TRAIL) p.trail.shift();
        drawTrail(p);
      }
    }

    function drawStill() {
      stillCtx.clearRect(0, 0, width, height);
      const count = lineCountForWidth(settings.lineCount, width);
      for (const line of traceLines({ ...settings, lineCount: count }, width, height)) {
        stillCtx.beginPath();
        stillCtx.moveTo(line.points[0].x, line.points[0].y);
        for (const point of line.points) stillCtx.lineTo(point.x, point.y);
        stillCtx.strokeStyle = line.accent ? (isDark() ? SEAL_DARK : SEAL_LIGHT) : (isDark() ? INK_DARK : INK_LIGHT);
        stillCtx.lineWidth = 1;
        stillCtx.stroke();
      }
    }

    function resize() {
      const rect = wrap.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = Math.max(1, Math.round(rect.width));
      height = Math.max(1, Math.round(rect.height));
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      still.width = Math.round(width * dpr);
      still.height = Math.round(height * dpr);
      stillCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seedParticles();
      drawStill();
      if (!reduced) step();
    }

    function loop() {
      if (stopped) return;
      if (visible && !document.hidden) step();
      raf = requestAnimationFrame(loop);
    }

    function onPointerMove(event: PointerEvent) {
      const rect = canvas.getBoundingClientRect();
      pointer.x = event.clientX - rect.left;
      pointer.y = event.clientY - rect.top;
    }

    function onPointerLeave() {
      pointer.x = -9999;
      pointer.y = -9999;
    }

    const observer = new IntersectionObserver(
      (entries) => { visible = entries[0]?.isIntersecting ?? true; },
      { threshold: 0 },
    );
    observer.observe(wrap);
    const resizer = new ResizeObserver(resize);
    resizer.observe(wrap);
    wrap.addEventListener('pointermove', onPointerMove);
    wrap.addEventListener('pointerleave', onPointerLeave);
    resize();
    if (!reduced) raf = requestAnimationFrame(loop);

    return () => {
      stopped = true;
      cancelAnimationFrame(raf);
      observer.disconnect();
      resizer.disconnect();
      wrap.removeEventListener('pointermove', onPointerMove);
      wrap.removeEventListener('pointerleave', onPointerLeave);
    };
  }, [settings]);

  return (
    <div ref={wrapRef} className="flow-field" aria-hidden="true">
      <canvas ref={stillRef} className="flow-still" />
      <canvas ref={liveRef} className="flow-live" />
    </div>
  );
}
