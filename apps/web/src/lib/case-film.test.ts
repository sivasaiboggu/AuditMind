import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { chapterLanded, filmPoseAt, windowProgress } from './case-film';

describe('case film', () => {
  it('starts with the file closed and the route undrawn', () => {
    const pose = filmPoseAt(0);
    assert.equal(pose.sheetX, 0);
    assert.equal(pose.sheetOpacity, 1);
    assert.equal(pose.findingsOpacity, 0);
    assert.equal(pose.route, 0);
    assert.equal(pose.chapter, 0);
  });

  it('ends with the file parted, the seal pressed and the route drawn', () => {
    const pose = filmPoseAt(1);
    assert.equal(pose.sheetX, -28);
    assert.equal(pose.sheetOpacity, 0);
    assert.equal(pose.findingsOpacity, 1);
    assert.equal(pose.findingsY, 0);
    assert.equal(pose.ring, 1);
    assert.equal(pose.route, 1);
    assert.equal(pose.chapter, 2);
  });

  it('the route only draws in the last part of the scroll', () => {
    assert.equal(filmPoseAt(0.5).route, 0);
    const mid = filmPoseAt(0.8).route;
    assert.ok(mid > 0 && mid < 1, 'the route is part drawn mid-scroll');
  });

  it('the seal turns on its edge in the middle chapter', () => {
    const middle = filmPoseAt(0.45);
    assert.equal(middle.chapter, 1);
    assert.ok(middle.tilt > 0.5, 'the seal tips onto its edge while findings are read');
    assert.ok(middle.rough > 0.4, 'the wax is rougher mid-review');
  });

  it('each step lands in its own window, in order', () => {
    assert.equal(chapterLanded(0, 0), 0);
    assert.ok(chapterLanded(0.2, 0) > chapterLanded(0.2, 1));
    assert.ok(chapterLanded(0.5, 1) > chapterLanded(0.5, 2));
    assert.equal(chapterLanded(1, 2), 1);
  });

  it('windows clamp at both ends', () => {
    assert.equal(windowProgress(-1, 0.2, 0.4), 0);
    assert.equal(windowProgress(2, 0.2, 0.4), 1);
    assert.equal(filmPoseAt(-0.5).chapter, 0);
    assert.equal(filmPoseAt(1.5).route, 1);
  });
});
