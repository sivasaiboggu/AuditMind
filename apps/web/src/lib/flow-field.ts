/**
 * Ruled Current: the seeded generative flow field behind the landing hero.
 *
 * Thin lines run across the cream desk the way ruled lines run across a
 * case file, following a value noise field. One line in twenty four is
 * drawn in seal burgundy, the passage the reviewer underlined. The same
 * seed always draws the same page.
 *
 * Pure functions only, so the determinism is testable. The React canvas
 * in components/FlowField.tsx owns the animation loop and the pointer.
 */

export interface ClearZone {
  /** Left, top, right and bottom edges as fractions of the canvas. */
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

export interface FlowFieldSettings {
  /** Chooses the page. The same seed always draws the same lines. */
  seed: number;
  /** How many lines cross the desk. */
  lineCount: number;
  /** Steps a line advances per frame while it is moving. */
  speed: number;
  /** Every nth line is drawn in seal burgundy. */
  accentEvery: number;
  /**
   * The headline block, kept clear of lines. Lines that would cross it
   * are gathered into a thin band just below it, the way ruled lines
   * run under a pasted label on a case file.
   */
  clearZone?: ClearZone;
}

function smooth01(t: number): number {
  const c = Math.min(1, Math.max(0, t));
  return c * c * (3 - 2 * c);
}

/**
 * Push a point out of the headline block. A point inside the zone is
 * gathered into a thin band just below the zone's bottom edge, the way
 * ruled lines run under a pasted label on a case file, keeping its
 * order from the top of the zone so lines never cross. The push ramps
 * in over a soft band at the zone's left and right edges, because the
 * lines travel left to right: a line bends around the headline instead
 * of snapping across it. It never ramps with height, so a point is
 * either fully pushed out or left alone, never stranded inside.
 */
export function clearZonePoint(point: FlowPoint, zone: ClearZone | undefined, width: number, height: number): FlowPoint {
  if (!zone) return point;
  const left = zone.x0 * width;
  const top = zone.y0 * height;
  const right = zone.x1 * width;
  const bottom = zone.y1 * height;
  const soft = 60;
  const sx = smooth01((point.x - (left - soft)) / (soft * 2)) * (1 - smooth01((point.x - (right - soft)) / (soft * 2)));
  if (sx <= 0) return point;
  const target = bottom + 6 + (point.y - top) * 0.02;
  const push = (target - point.y) * sx;
  if (push <= 0) return point;
  return { x: point.x, y: point.y + push };
}

export interface FlowPoint {
  x: number;
  y: number;
}

export interface FlowLine {
  points: FlowPoint[];
  accent: boolean;
}

/** Small seeded random generator (mulberry32). */
export function mulberry32(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

function hash2(seed: number, x: number, y: number): number {
  let h = seed ^ Math.imul(x, 374761393) ^ Math.imul(y, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function smooth(t: number): number {
  return t * t * (3 - 2 * t);
}

/** Seeded value noise in the range 0 to 1. Deterministic for one seed. */
export function makeNoise2(seed: number): (x: number, y: number) => number {
  return (x, y) => {
    const x0 = Math.floor(x);
    const y0 = Math.floor(y);
    const fx = smooth(x - x0);
    const fy = smooth(y - y0);
    const a = hash2(seed, x0, y0);
    const b = hash2(seed, x0 + 1, y0);
    const c = hash2(seed, x0, y0 + 1);
    const d = hash2(seed, x0 + 1, y0 + 1);
    return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
  };
}

/**
 * The field angle at a point, in radians. Lines mostly run left to right
 * with a slow drift, like writing across a page.
 */
export function fieldAngle(noise: (x: number, y: number) => number, x: number, y: number): number {
  const drift = (noise(x * 0.004, y * 0.004) - 0.5) * 0.9;
  const swell = (noise(x * 0.0016 + 40, y * 0.0016 + 40) - 0.5) * 0.5;
  return drift + swell;
}

/**
 * Trace every line once, from its seeded start point, following the field.
 * Same settings and size always return the same lines.
 */
export function traceLines(
  settings: FlowFieldSettings,
  width: number,
  height: number,
  steps = 90,
  stepLength = 7,
): FlowLine[] {
  const random = mulberry32(settings.seed);
  const noise = makeNoise2(settings.seed);
  const lines: FlowLine[] = [];
  for (let i = 0; i < settings.lineCount; i += 1) {
    const points: FlowPoint[] = [];
    let x = random() * width;
    let y = random() * height;
    points.push(clearZonePoint({ x, y }, settings.clearZone, width, height));
    for (let step = 0; step < steps; step += 1) {
      const angle = fieldAngle(noise, x, y);
      x += Math.cos(angle) * stepLength;
      y += Math.sin(angle) * stepLength;
      if (x < -20 || x > width + 20 || y < -20 || y > height + 20) break;
      points.push(clearZonePoint({ x, y }, settings.clearZone, width, height));
    }
    lines.push({ points, accent: i % settings.accentEvery === settings.accentEvery - 1 });
  }
  return lines;
}

/** Fewer lines on a narrow screen, so a phone stays calm and fast. */
export function lineCountForWidth(lineCount: number, width: number): number {
  if (width < 640) return Math.max(24, Math.round(lineCount * 0.35));
  if (width < 1100) return Math.round(lineCount * 0.7);
  return lineCount;
}

/** The chosen page for the landing hero. Seed 17, picked for the
 *  centred hero: the burgundy lines gather low on the desk and the
 *  headline block stays clear. */
export const HERO_FLOW_SEED = 17;

export const HERO_FLOW: FlowFieldSettings = {
  seed: HERO_FLOW_SEED,
  lineCount: 200,
  speed: 1,
  accentEvery: 24,
  clearZone: { x0: 0.04, y0: 0, x1: 0.96, y1: 0.34 },
};
