import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  HERO_FLOW,
  clearZonePoint,
  fieldAngle,
  lineCountForWidth,
  makeNoise2,
  mulberry32,
  traceLines,
} from './flow-field';

describe('flow field', () => {
  it('the same seed always draws the same lines', () => {
    const first = traceLines(HERO_FLOW, 1200, 600);
    const second = traceLines(HERO_FLOW, 1200, 600);
    assert.deepEqual(first, second);
  });

  it('a different seed draws a different page', () => {
    const first = traceLines(HERO_FLOW, 1200, 600);
    const other = traceLines({ ...HERO_FLOW, seed: 43 }, 1200, 600);
    assert.notDeepEqual(first, other);
  });

  it('every line starts inside the canvas and follows the field', () => {
    const lines = traceLines(HERO_FLOW, 1200, 600);
    assert.equal(lines.length, HERO_FLOW.lineCount);
    for (const line of lines) {
      assert.ok(line.points.length > 1);
      assert.ok(line.points[0].x >= 0 && line.points[0].x <= 1200);
      assert.ok(line.points[0].y >= 0 && line.points[0].y <= 600);
    }
    const accents = lines.filter((line) => line.accent);
    assert.ok(accents.length > 0, 'some lines are drawn in seal burgundy');
    assert.ok(accents.length < lines.length / 10, 'accent lines stay rare');
  });

  it('the seeded generator and noise are stable across calls', () => {
    const a = mulberry32(7);
    const b = mulberry32(7);
    assert.deepEqual([a(), a(), a()], [b(), b(), b()]);
    const noise = makeNoise2(7);
    assert.equal(noise(3.2, 9.1), makeNoise2(7)(3.2, 9.1));
    assert.ok(noise(3.2, 9.1) >= 0 && noise(3.2, 9.1) <= 1);
    assert.equal(fieldAngle(noise, 100, 200), fieldAngle(makeNoise2(7), 100, 200));
  });

  it('narrow screens get fewer lines', () => {
    assert.ok(lineCountForWidth(220, 390) < lineCountForWidth(220, 800));
    assert.ok(lineCountForWidth(220, 800) < lineCountForWidth(220, 1440));
    assert.equal(lineCountForWidth(220, 1440), 220);
  });

  it('no line crosses the headline block', () => {
    const zone = HERO_FLOW.clearZone;
    assert.ok(zone, 'the hero keeps a clear zone for the headline');
    const lines = traceLines(HERO_FLOW, 1200, 900);
    for (const line of lines) {
      for (const point of line.points) {
        // The headline text sits in the middle of the zone; the soft
        // bands at the zone's left and right edges are where lines bend.
        const inside = point.x >= 0.25 * 1200 && point.x <= 0.75 * 1200
          && point.y >= zone.y0 * 900 && point.y <= zone.y1 * 900;
        assert.equal(inside, false, `point ${point.x},${point.y} sits inside the headline block`);
      }
    }
  });

  it('lines bend around the headline instead of snapping across it', () => {
    const lines = traceLines(HERO_FLOW, 1200, 900);
    for (const line of lines) {
      for (let i = 1; i < line.points.length; i += 1) {
        const jump = Math.abs(line.points[i].y - line.points[i - 1].y);
        assert.ok(jump < 40, `line jumps ${jump}px in one step, a vertical streak`);
      }
    }
  });

  it('the clear zone only moves points inside it', () => {
    const zone = { x0: 0.1, y0: 0.1, x1: 0.9, y1: 0.4 };
    assert.deepEqual(clearZonePoint({ x: 10, y: 10 }, zone, 1000, 600), { x: 10, y: 10 });
    const moved = clearZonePoint({ x: 500, y: 120 }, zone, 1000, 600);
    assert.ok(moved.y >= 240, 'a point inside the zone is pushed below it');
    assert.equal(moved.x, 500);
    assert.deepEqual(clearZonePoint({ x: 500, y: 120 }, undefined, 1000, 600), { x: 500, y: 120 });
  });
});
