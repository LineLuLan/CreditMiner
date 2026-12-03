import { mkdir, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { chromium } from "@playwright/test";

async function expandReport(page) {
  const report = page.locator(".report-document");
  await report.waitFor();
  await page.waitForLoadState("networkidle");
  await page.locator("details").evaluateAll((items) => {
    for (const item of items) item.open = true;
  });
  for (const button of await report.locator("button:visible").filter({ hasText: /^Show all\b/i }).elementHandles()) {
    await button.click();
  }
  await page.evaluate(() => document.fonts.ready);
  await page.waitForFunction(() => {
    const charts = document.querySelectorAll(".report-document .recharts-responsive-container");
    return charts.length > 0 && [...charts].every((chart) => {
      const plot = chart.querySelector("svg.recharts-surface");
      const bounds = plot?.getBoundingClientRect();
      return bounds && bounds.width > 0 && bounds.height > 0;
    });
  });
  return report;
}

async function capture(locator, route, captionId, caption, outDir) {
  const box = await locator.boundingBox();
  if (!box || box.width < 200) {
    throw new Error(`${route} #${captionId}: expected at least 200 CSS px, got ${box?.width ?? 0}`);
  }

  // Reveal all columns of a horizontally scrollable table for the written report.
  const oldStyle = await locator.evaluate((node) => {
    const scroller = node.querySelector(":scope > .overflow-x-auto");
    if (!scroller || scroller.scrollWidth <= scroller.clientWidth) return null;
    const style = node.style.cssText;
    const width = scroller.scrollWidth;
    node.style.width = `${width}px`;
    node.style.maxWidth = "none";
    node.style.position = "relative";
    node.style.left = `${Math.min(0, document.documentElement.clientWidth - node.getBoundingClientRect().right)}px`;
    node.style.zIndex = "1";
    node.style.backgroundColor = "hsl(var(--card))";
    return style;
  });
  try {
    const { width: cssWidth, height: cssHeight } = await locator.boundingBox();
    const file = `${route.slice(1).replaceAll("/", "-")}-${captionId}.png`;
    await locator.screenshot({ path: join(outDir, file), animations: "disabled", scale: "device" });
    return { route, captionId, caption, file, cssWidth, cssHeight };
  } finally {
    if (oldStyle !== null) await locator.evaluate((node, style) => { node.style.cssText = style; }, oldStyle);
  }
}

async function main(baseUrl, outDirArg) {
  if (!baseUrl || !outDirArg) throw new Error("Usage: node export-report-figures.mjs <baseUrl> <outDir>");
  const outDir = resolve(outDirArg);
  await mkdir(outDir, { recursive: true });
  const manifest = [];
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({
      viewport: { width: 1440, height: 1000 }, colorScheme: "light", deviceScaleFactor: 2,
    });
    for (const route of ["/mining-report", "/report/paper"]) {
      await page.goto(new URL(route, baseUrl).href);
      const report = await expandReport(page);
      const figures = report.locator("[data-caption-id]");
      const ids = await figures.evaluateAll((items) => items.map((item) => item.dataset.captionId));
      if (!ids.length) throw new Error(`${route}: no captioned figures or tables`);
      const seen = new Set();
      for (const id of ids) {
        if (seen.has(id)) throw new Error(`${route}: duplicate caption ID "${id}"`);
        seen.add(id);
      }
      for (const [index, id] of ids.entries()) {
        const figure = figures.nth(index);
        const caption = (await figure.locator(":scope > figcaption").innerText()).trim();
        manifest.push(await capture(figure, route, id, caption, outDir));
      }
      if (route === "/mining-report") {
        const summary = report.locator("#section-1-1");
        manifest.push(await capture(summary, route, "executive-summary", await summary.locator("h3[data-nav]").innerText(), outDir));
      }
    }
    await writeFile(join(outDir, "manifest.json"), JSON.stringify(manifest, null, 2) + "\n");
  } finally {
    await browser.close();
  }
}

main(...process.argv.slice(2)).catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
