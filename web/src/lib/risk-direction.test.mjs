import assert from "node:assert/strict";
import test from "node:test";
import { riskTone, multiplierTone, RISK_DIRECTION } from "./risk-direction.ts";

test("risk direction follows feature meaning, not the delta sign", () => {
  for (const feature of ["defaultRate", "avgUtilization", "utilizationSep", "billTrend", "longestDelay", "lateMonths"]) {
    assert.equal(RISK_DIRECTION[feature], "higher");
    assert.equal(riskTone(feature, 1), "danger");
    assert.equal(riskTone(feature, -1), "neutral");
  }
  for (const feature of ["paymentRatio", "creditLimit"]) {
    assert.equal(riskTone(feature, 1), "neutral");
    assert.equal(riskTone(feature, -1), "danger");
  }
  for (const delta of [-1, 0, 1]) assert.equal(riskTone("age", delta), "neutral");
  for (const delta of [null, undefined, NaN, Infinity, 0]) assert.equal(riskTone("defaultRate", delta), "neutral");
});

test("only above-baseline default multipliers are danger chips", () => {
  for (const value of [null, undefined, NaN, Infinity, 0, 0.9, 1]) assert.equal(multiplierTone(value), "neutral");
  assert.equal(multiplierTone(1.01), "danger");
  assert.equal(multiplierTone(2), "danger");
  assert.equal(multiplierTone(2, false), "neutral");
});
