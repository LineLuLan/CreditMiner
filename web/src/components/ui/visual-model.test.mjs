import assert from "node:assert/strict";
import test from "node:test";
import { gaugeGeometry, segmentWidths } from "./visual-model.ts";

test("gauge positions endpoints, midpoint and target on the same half circle", () => {
  const geometry = gaugeGeometry(61.5, 100, [0, 25, 50, 75, 100], 30.5);
  assert.equal(geometry.ratio, 0.615);
  assert.equal(geometry.targetRatio, 0.305);
  assert.deepEqual(geometry.ticks.map((tick) => tick.value), [0, 25, 50, 75, 100]);
  assert.ok(Math.abs(geometry.ticks[0].x - 20) < 0.001);
  assert.ok(Math.abs(geometry.ticks[2].y - 20) < 0.001);
  assert.ok(Math.abs(geometry.ticks[4].x - 220) < 0.001);
});

test("gauge clamps finite readings but exposes unavailable data", () => {
  assert.equal(gaugeGeometry(120, 100).ratio, 1);
  assert.equal(gaugeGeometry(-1, 100).ratio, 0);
  for (const value of [null, NaN, Infinity]) assert.equal(gaugeGeometry(value, 100).ratio, null);
  assert.equal(gaugeGeometry(10, 0).ratio, null);
  assert.equal(gaugeGeometry(10, 50, [-1, 0, 25, 50, 51, NaN], 100).targetRatio, 1);
  assert.deepEqual(gaugeGeometry(10, 50, [-1, 0, 25, 50, 51, NaN]).ticks.map((t) => t.value), [0, 25, 50]);
});

test("segmented bar retains partial totals, bounds oversubscribed totals and handles missing data", () => {
  assert.deepEqual(segmentWidths([0.2, 0.3]), [20, 30]);
  assert.deepEqual(segmentWidths([2, 2]), [50, 50]);
  assert.deepEqual(segmentWidths([0, -1, NaN, Infinity]), [0, 0, 0, 0]);
  assert.deepEqual(segmentWidths([]), []);
});
