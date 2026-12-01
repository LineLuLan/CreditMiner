import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { chromium } from "@playwright/test";

const source = readFileSync(new URL("./wave8-browser-check.mjs", import.meta.url), "utf8");
const checker = source.slice(source.indexOf("async function checkGridHoles"), source.indexOf("// Intent: detect overflow"));

test("row-hole gate measures packed column bottoms and still rejects unequal grids", async () => {
  const issues = [];
  const measure = new Function("assert", "gridIssues", "console", `${checker}; return checkGridHoles;`)(assert, issues, { log() {} });
  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
    const render = async (lastHeight, columns = true) => {
      await page.setContent(`<style>
        .layout { width: 800px; gap: 16px; }
        .columns-2 { columns: 2; }
        .grid { display: grid; grid-template-columns: 1fr 1fr; align-items: start; }
        .bg-card { break-inside: avoid; margin-bottom: 16px; }
      </style><div class="layout ${columns ? "columns-2" : "grid"}">
        <div class="bg-card" style="height:100px">First</div>
        <div class="bg-card" style="height:200px">Second</div>
        <div class="bg-card" style="height:150px;${columns ? "break-before:column" : ""}">Third</div>
        <div class="bg-card" style="height:${lastHeight}px">Fourth</div>
      </div>`);
    };
    await render(150);
    await measure(page, "balanced columns");
    assert.deepEqual(issues, [], "unequal individual cards have equal column bottoms");
    await render(215);
    await measure(page, "unequal columns");
    assert.equal(issues.length, 1);
    assert.equal(issues[0].mode, "columns");
    assert.equal(issues[0].columns.length, 2);
    assert.equal(issues[0].difference, 65);
    issues.length = 0;
    await render(150, false);
    await measure(page, "unequal grid");
    assert.equal(issues.length, 1);
    assert.equal(issues[0].difference, 100);
  } finally {
    await browser.close();
  }
});
