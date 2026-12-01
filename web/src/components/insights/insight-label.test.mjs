import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import test from "node:test";

const require = createRequire(import.meta.url);
const ts = require("typescript");
const loaded = { exports: {} };
const source = readFileSync(new URL("./insight-label.ts", import.meta.url), "utf8");
new Function("module", "exports", ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS },
}).outputText)(loaded, loaded.exports);
const { insightCategoryLabel } = loaded.exports;

test("quartile labels preserve API boundaries in a single readable line", () => {
  assert.equal(insightCategoryLabel("Q1: <= NT$50,000"), "Up to 50k");
  assert.equal(insightCategoryLabel("Q2: NT$50,000-140,000"), "50k-140k");
  assert.equal(insightCategoryLabel("Q3: NT$140,000-240,000"), "140k-240k");
  assert.equal(insightCategoryLabel("Q4: > NT$240,000"), "Over 240k");
  assert.equal(insightCategoryLabel("Q1: <= NT$1,000"), "Up to 1,000");
  assert.equal(insightCategoryLabel("Q2: NT$1,000-2,102"), "1,000-2,102");
  assert.equal(insightCategoryLabel("Q4: > NT$5,008"), "Over 5,008");
  assert.equal(insightCategoryLabel("Q1: pays <= 4.1%"), "Pays up to 4.1%");
  assert.equal(insightCategoryLabel("Q2: 4.1-8.8%"), "Pays 4.1-8.8%");
  assert.equal(insightCategoryLabel("Q4: > 61.1%"), "Pays over 61.1%");
  assert.equal(insightCategoryLabel("Q4: > NT$310,500"), "Over 310.5k");
  assert.equal(insightCategoryLabel("3+ months late"), "3+ months late");
});

test("saved insight cohorts retain unique readable labels and original non-quartile wording", () => {
  const visuals = JSON.parse(readFileSync(new URL("../../../.api-samples/insight-visuals.json", import.meta.url), "utf8"));
  for (const visual of visuals) {
    const labels = visual.bars.map((bar) => insightCategoryLabel(bar.label));
    assert.equal(new Set(labels).size, labels.length, visual.title);
    for (const bar of visual.bars.filter((bar) => !/^Q\d:/.test(bar.label))) {
      assert.equal(insightCategoryLabel(bar.label), bar.label);
    }
  }
});
