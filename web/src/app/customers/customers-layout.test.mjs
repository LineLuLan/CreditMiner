import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

const require = createRequire(import.meta.url);
const React = require("react");
const { renderToStaticMarkup } = require("react-dom/server");
const ts = require("typescript");
const { chromium } = require("@playwright/test");
const root = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const sample = (name) => JSON.parse(readFileSync(resolve(root, `../.api-samples/${name}.json`), "utf8"));
const cache = new Map();
const mocks = {
  "next/navigation": { usePathname: () => "/customers" },
  "@/hooks/useFacts": { useFacts: (sources = {}) => load(resolve(root, "lib/facts.ts")).createFacts({ ...sources, catalogue: sample("facts") }) },
  "@/hooks/useOverview": { useOverview: () => ({ data: sample("overview") }) },
  "@/hooks/useClusters": { useClusters: () => ({ data: sample("clusters") }) },
  "@/hooks/useCustomers": { useCustomers: () => ({ data: sample("customers-page1") }), useCustomer: () => ({}) },
  "@/hooks/useAnomalies": { useAnomalies: () => ({ data: sample("anomalies") }) },
};
function load(file) {
  if (cache.has(file)) return cache.get(file);
  const { outputText } = ts.transpileModule(readFileSync(file, "utf8"), { compilerOptions: {
    module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true,
  } });
  const loaded = { exports: {} };
  const localRequire = (id) => {
    if (Object.hasOwn(mocks, id)) return mocks[id];
    if (!id.startsWith("@/") && !id.startsWith(".")) return require(id);
    const target = id.startsWith("@/") ? resolve(root, id.slice(2)) : resolve(dirname(file), id);
    const source = [target, `${target}.ts`, `${target}.tsx`].find((path) => existsSync(path) && /\.tsx?$/.test(path));
    assert.ok(source, `Cannot resolve ${id}`);
    return load(source);
  };
  new Function("module", "exports", "require", outputText)(loaded, loaded.exports, localRequire);
  cache.set(file, loaded.exports);
  return loaded.exports;
}

test("Customers keeps all captured rows in one compact card at desktop viewports", async () => {
  const cssFile = resolve(root, "app/globals.css");
  const { css } = await require("postcss")([require("tailwindcss")({ config: resolve(root, "../tailwind.config.ts") })])
    .process(readFileSync(cssFile, "utf8"), { from: cssFile });
  const Component = load(resolve(root, "app/customers/page.tsx")).default;
  const markup = renderToStaticMarkup(React.createElement(Component));
  const customers = sample("customers-page1");
  const { DEFAULT_PAGE_SIZE, EDUCATION_LABELS } = load(resolve(root, "lib/constants.ts"));
  const { formatInt, formatRatio } = load(resolve(root, "lib/format.ts"));
  assert.equal(DEFAULT_PAGE_SIZE, 15);
  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage();
    await page.route("**/*", (request) => request.abort());
    for (const theme of ["light", "dark"]) {
      for (const viewport of [{ width: 1280, height: 900 }, { width: 1440, height: 900 }, { width: 1920, height: 1200 }, { width: 2000, height: 1300 }]) {
        await page.setViewportSize(viewport);
        await page.setContent(`<!doctype html><html class="${theme}"><head><style>${css}</style></head><body><main class="min-w-0 md:pl-64">${markup}</main></body></html>`);
        assert.equal(await page.locator(".bg-card:has(table)").count(), 1);
        assert.equal(await page.locator("main .bg-card:not(button)").count(), 1, "one Card including filters and footer");
        const card = page.locator(".bg-card:has(table)");
        assert.equal(await card.getByRole("combobox").count(), 4, "all filters inside table Card");
        for (const control of await card.getByRole("combobox").all()) assert.equal((await control.boundingBox()).height, 36);
        assert.equal((await card.locator("thead").boundingBox()).height, 32);
        const rows = card.locator("tbody tr");
        // The captured sample holds 20 rows; the live default page size is DEFAULT_PAGE_SIZE (15).
        assert.equal(await rows.count(), customers.items.length);
        for (const [index, row] of (await rows.all()).entries()) {
          // Rows are 40 px at minimum; at xl the table stretches to the viewport so rows grow evenly (Line, 2026-10-24).
          const rowHeight = (await row.boundingBox()).height;
          assert.ok(rowHeight >= 40 && rowHeight <= 120, `row height ${rowHeight} within the stretch band`);
          const cells = row.locator("td");
          assert.equal(await cells.count(), 9);
          const item = customers.items[index];
          assert.deepEqual((await cells.allTextContents()).slice(0, 7), [formatInt(item.clientId), item.defaultFlag, formatInt(item.age), item.sex, EDUCATION_LABELS[item.education] ?? item.education, item.riskTier, formatRatio(item.payRatio)]);
          assert.equal(await cells.first().evaluate((node) => getComputedStyle(node).fontSize), "13px");
        }
        // 20 captured rows x 40 px = 832 px minimum; at xl the table stretches to the viewport (Line, 2026-10-24).
        assert.ok((await card.locator("table").boundingBox()).height >= 832, "table at least 20 x 40 px");
        const footer = card.locator("[data-customers-footer]");
        assert.equal((await footer.boundingBox()).height, 44);
        assert.ok((await footer.innerText()).includes(`Page ${formatInt(customers.page)} / ${formatInt(Math.ceil(customers.total / customers.size))}`));
        assert.ok((await footer.innerText()).includes(`Outlier badges mark the ${formatInt(sample("anomalies").length)} clients`));
        assert.ok((await card.getByRole("combobox").first().boundingBox()).y < (await rows.first().boundingBox()).y);
        assert.ok((await rows.nth(1).boundingBox()).y + 40 <= viewport.height, "toolbar and first rows visible");
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
        if (viewport.width >= 1920) assert.ok(await page.evaluate(() => document.documentElement.scrollHeight <= innerHeight));
      }
    }
  } finally {
    await browser.close();
  }
});
