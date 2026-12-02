/**
 * The case film: one scroll moment for the landing page.
 *
 * Scrolling opens the case file in three beats. First the file parts:
 * the contract sheet slides away and the findings sheet rises. Then the
 * wax seal turns and presses shut. Then a burgundy route draws itself
 * across the desk from Upload to Read to Decide, with the seal riding
 * it, and each step lands on its station as the route reaches it.
 *
 * Pure arithmetic on scroll progress, so the choreography is testable
 * and the component only writes styles. Progress runs 0 to 1.
 */

export interface FilmPose {
  /** The contract sheet slides left, in percent, and fades. */
  sheetX: number;
  sheetOpacity: number;
  /** The findings sheet rises from below, in pixels, and fades in. */
  findingsY: number;
  findingsOpacity: number;
  /** The wax seal pose: tilt, turn, size, wax roughness, ring. */
  tilt: number;
  turn: number;
  scale: number;
  rough: number;
  ring: number;
  /** How much of the route is drawn, 0 to 1. */
  route: number;
  /** Which step is current, 0 to 2. */
  chapter: number;
}

/** Seal pose per chapter, from the wax seal's three chapters. */
const POSES = [
  { tilt: 0.15, turn: 0, scale: 1, rough: 0.12, ring: 0 },
  { tilt: 0.95, turn: 0.65, scale: 1.05, rough: 0.6, ring: 0.5 },
  { tilt: 0.15, turn: 0, scale: 1.12, rough: 0.2, ring: 1 },
];

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value));
}

/** Smoothstep inside a window: 0 before it, 1 after it, eased between. */
export function windowProgress(progress: number, from: number, to: number): number {
  const t = clamp01((progress - from) / (to - from));
  return t * t * (3 - 2 * t);
}

export function filmPoseAt(progress: number): FilmPose {
  const p = clamp01(progress);
  const part = windowProgress(p, 0, 0.3);
  const scaled = Math.min(2.999, p * 3);
  const index = Math.floor(scaled);
  const t = scaled - index;
  const a = POSES[index];
  const b = POSES[Math.min(2, index + 1)];
  return {
    sheetX: -28 * part || 0,
    sheetOpacity: 1 - part,
    findingsY: 120 * (1 - part),
    findingsOpacity: part,
    tilt: lerp(a.tilt, b.tilt, t),
    turn: lerp(a.turn, b.turn, t),
    scale: lerp(a.scale, b.scale, t),
    rough: lerp(a.rough, b.rough, t),
    ring: lerp(a.ring, b.ring, t),
    route: windowProgress(p, 0.6, 0.95),
    chapter: index,
  };
}

/**
 * How far a step card has landed, 0 to 1. Each card lands in its own
 * short window as the route reaches its station.
 */
export function chapterLanded(progress: number, chapter: number): number {
  return windowProgress(progress, 0.12 + chapter * 0.28, 0.2 + chapter * 0.28);
}
