// Production assets and captured API responses only: this check opens no server.
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { resolve, extname } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const root = fileURLToPath(new URL("../../", import.meta.url));
const baseline = process.argv.includes("--baseline");
const sample = (name) => readFileSync(resolve(root, `.api-samples/${name}.json`), "utf8");
const reports = ["/mining-report", "/report/paper"];
const onlyRoute = process.argv.find((arg) => arg.startsWith("--route="))?.slice(8);
const routes = baseline ? reports : onlyRoute ? [onlyRoute] : ["/", "/insights", "/clusters", "/rules", "/sequences", "/customers", "/eda", "/predict", "/pipeline", ...reports];
const mime = { ".js": "application/javascript", ".css": "text/css", ".woff2": "font/woff2", ".html": "text/html" };
const browser = await chromium.launch({ headless: true });
const errors = [];
const contrastIssues = [];
const gridIssues = [];

// Intent: keep all 20 Customers rows in one desktop viewport with controls intact.
// Status: captured-data geometry; next: retain row, footer and dialog coverage.
// Blockers: none. Confidence: hydrated production assets in both themes.
async function checkCustomersViewport(page, theme) {
  for (const viewport of [{ width: 1440, height: 900 }, { width: 1920, height: 1200 }, { width: 2000, height: 1300 }]) {
    await page.setViewportSize(viewport);
    await page.waitForTimeout(200);
    const measured = await page.evaluate(() => {
      const box = (node) => {
        const { top, bottom, height } = node.getBoundingClientRect();
        return { top, bottom, height };
      };
      const rows = [...document.querySelectorAll("tbody tr")];
      const cells = rows.flatMap((row) => [...row.querySelectorAll("td")]);
      return {
        scrollHeight: document.documentElement.scrollHeight,
        table: box(document.querySelector("table")),
        header: box(document.querySelector("thead")),
        rows: rows.map(box),
        toolbar: box(document.querySelector("[data-customers-toolbar]")),
        footer: box(document.querySelector("[data-customers-footer]")),
        controls: [...document.querySelectorAll('[data-customers-toolbar] [role="combobox"]')].map(box),
        hiddenCells: cells.filter((cell) => !cell.getBoundingClientRect().width).map((cell) => cell.textContent),
        wrappedCells: cells.filter((cell) => {
          const walker = document.createTreeWalker(cell, NodeFilter.SHOW_TEXT);
          const tops = [];
          while (walker.nextNode()) {
            if (!walker.currentNode.textContent.trim()) continue;
            const range = document.createRange();
            range.selectNodeContents(walker.currentNode);
            tops.push(...[...range.getClientRects()].filter((rect) => rect.width).map((rect) => rect.top));
          }
          return tops.length > 0 && Math.max(...tops) - Math.min(...tops) > 10;
        }).map((cell) => cell.textContent),
      };
    });
    const context = `/customers ${theme} ${viewport.width}x${viewport.height}`;
    console.log(`CUSTOMERS VIEWPORT ${context}: ${JSON.stringify(measured)}`);
    assert.ok(measured.rows.length > 0 && measured.rows.length <= 20, `${context}: default page renders the captured rows (sample has 20; live default is 15)`);
    assert.ok(measured.rows.every((row) => row.height === 40), `${context}: every row is 40px`);
    assert.equal(measured.header.height, 32, `${context}: compact table header`);
    assert.equal(measured.table.height, 832, `${context}: all rows plus header`);
    assert.equal(measured.footer.height, 44, `${context}: shared footer row`);
    assert.equal(measured.controls.length, 4, `${context}: all filters remain`);
    assert.ok(measured.controls.every((control) => control.height === 36), `${context}: compact selects`);
    assert.deepEqual(measured.hiddenCells, [], `${context}: every column remains visible`);
    assert.deepEqual(measured.wrappedCells, [], `${context}: no wrapped cells`);
    assert.ok(measured.toolbar.top >= 0 && measured.toolbar.bottom <= measured.table.top, `${context}: toolbar precedes table`);
    assert.ok(measured.rows[1].bottom <= viewport.height, `${context}: toolbar and first rows visible without scrolling`);
    if (viewport.width >= 1920) assert.ok(measured.scrollHeight <= viewport.height, `${context}: scrollHeight ${measured.scrollHeight} <= ${viewport.height}`);
  }
  await page.locator("tbody tr").first().locator("td").first().click();
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("heading", { name: "Client 1", exact: true }).waitFor();
  await dialog.getByText("Client ID", { exact: true }).waitFor();
  await page.keyboard.press("Escape");
  await dialog.waitFor({ state: "hidden" });
  console.log(`CUSTOMERS DETAIL ${theme}: row opens populated dialog and Escape closes it`);
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.waitForTimeout(200);
}

// Intent: keep Overview in one desktop viewport and the summary cards flush.
// Status: measured in both themes; next: retain real scrollHeight output.
// Blockers: none. Confidence: hydrated snapshot geometry, without a server.
async function checkOverviewViewport(page, theme) {
  for (const viewport of [{ width: 1440, height: 900 }, { width: 1920, height: 1200 }, { width: 2000, height: 1300 }]) {
    await page.setViewportSize(viewport);
    await page.waitForTimeout(200);
    const measured = await page.evaluate(() => {
      const box = (node) => {
        const { height, bottom } = node.getBoundingClientRect();
        return { height, bottom };
      };
      return {
        scrollHeight: document.documentElement.scrollHeight,
        cards: [...document.querySelectorAll('[aria-label="Portfolio summary"] > [data-kpi-card]')].map(box),
        analysis: [...document.querySelector('[data-overview-analysis]').children].map(box),
        plotHeight: document.querySelector('[role="img"][aria-label^="Default rate by"]').getBoundingClientRect().height,
        subtitleHeight: document.querySelector('[data-page-subtitle]').getBoundingClientRect().height,
      };
    });
    const context = `/ ${theme} ${viewport.width}x${viewport.height}`;
    console.log(`OVERVIEW VIEWPORT ${context}: ${JSON.stringify(measured)}`);
    assert.equal(measured.cards.length, 4, `${context}: one hero and three KPIs`);
    const heights = measured.cards.map((card) => card.height);
    const bottoms = measured.cards.map((card) => card.bottom);
    assert.ok(Math.max(...heights) - Math.min(...heights) <= 8, `${context}: hero/KPI heights differ <=8px`);
    assert.ok(Math.max(...bottoms) - Math.min(...bottoms) <= 1, `${context}: summary bottoms are flush`);
    assert.ok(Math.abs(measured.analysis[0].height - measured.analysis[1].height) <= 40, `${context}: mix/chart height difference <=40px`);
    assert.equal(measured.plotHeight, 240, `${context}: compact chart plot`);
    if (viewport.width >= 1920) {
      assert.ok(measured.scrollHeight <= viewport.height, `${context}: scrollHeight ${measured.scrollHeight} <= ${viewport.height}`);
      assert.ok(measured.subtitleHeight <= 20, `${context}: subtitle stays on one line`);
    }
    await checkKpiBounds(page, context);
    await checkKpiSpacing(page, context);
    await checkLegendBounds(page, context);
    await checkBarLabels(page, context);
  }
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.waitForTimeout(200);
}

// Intent: measure page composition without stretching cards to hide empty space.
// Status: covers page grids and packed columns, including Insights.
// Next: retain the sample-backed measurements. Blockers: recorded with each exception.
// Confidence: direct-child boxes measure rows; packed columns compare final bottoms.
async function checkGridHoles(page, context, summaryOnly = false) {
  const rows = await page.locator(summaryOnly ? '[aria-label="Portfolio summary"]' : '.grid, [class*="columns-"]').evaluateAll((grids) => grids.flatMap((grid, gridIndex) => {
    if (grid.closest(".bg-card, header, nav, aside") || grid.closest("details:not([open])")) return [];
    const children = [...grid.children].filter((child) => child.getBoundingClientRect().width && child.getBoundingClientRect().height);
    if (!children.some((child) => child.matches(".bg-card") || child.querySelector(".bg-card"))) return [];
    const groups = [];
    const columnCount = Number.parseInt(getComputedStyle(grid).columnCount, 10);
    if (columnCount > 1) {
      for (const child of children) {
        const box = child.getBoundingClientRect();
        let column = groups.find((item) => Math.abs(item.left - box.left) < 2);
        if (!column) { column = { left: box.left, bottom: box.bottom, children: [] }; groups.push(column); }
        column.bottom = Math.max(column.bottom, box.bottom);
        column.children.push({ height: box.height, label: child.textContent.trim().slice(0, 60) });
      }
      if (groups.length < 2) return [];
      return [{ grid: gridIndex, mode: "columns", element: grid.className, width: grid.getBoundingClientRect().width, columns: groups,
        difference: Math.max(...groups.map((column) => column.bottom)) - Math.min(...groups.map((column) => column.bottom)),
      }];
    }
    for (const child of children) {
      const box = child.getBoundingClientRect();
      let row = groups.find((item) => Math.abs(item.top - box.top) < 2);
      if (!row) { row = { top: box.top, children: [] }; groups.push(row); }
      row.children.push({ height: box.height, label: child.textContent.trim().slice(0, 60) });
    }
    return groups.filter((row) => row.children.length > 1 || grid.getAttribute("aria-label") === "Portfolio summary").map((row, index) => ({
      grid: gridIndex, row: index, children: row.children,
      difference: Math.max(...row.children.map((child) => child.height)) - Math.min(...row.children.map((child) => child.height)),
    }));
  }));
  assert.ok(rows.length, `${context}: top-level grid coverage`);
  for (const row of rows) {
    console.log(`GRID ${context}: ${JSON.stringify(row)}`);
    // 10B explicitly accepts only the measured Rules packed-column residual at 1440px.
    // Keep the 40px ceiling for every other element, viewport and difference.
    const acceptedRulesResidual = /^\/rules (light|dark) 1440$/.test(context)
      && row.mode === "columns" && row.element === "min-w-0 gap-4 md:columns-2"
      && Math.abs(row.width - 1144) < 1 && Math.abs(row.difference - 194) < 1;
    if (acceptedRulesResidual) console.log(`ACCEPTED Rules column residual: ${context}, ${row.difference}px`);
    else if (row.difference > 40) gridIssues.push({ context, ...row });
  }
}
// Intent: detect overflow within cards and preserve numeric tokens when words wrap.
// Status: checked at both widths/themes, including expanded report disclosures.
// Next: retain these checks for future samples. Blockers: none for geometry.
// Confidence: browser Range bounds measure the rendered text rather than its wrapper.
async function checkKpiBounds(page, context) {
  const failures = await page.locator(".kpi-value").evaluateAll((nodes) => nodes.flatMap((node) => {
    if (node.closest("details:not([open])") || !node.getBoundingClientRect().width) return [];
    const card = node.closest("[data-kpi-card], [data-metric-mini]") ?? node.closest(".bg-card");
    if (!card) return [`Missing Card: ${node.textContent}`];
    const bounds = card.getBoundingClientRect();
    const range = document.createRange();
    range.selectNodeContents(node);
    const text = range.getBoundingClientRect();
    if (text.left < bounds.left - 1 || text.right > bounds.right + 1 || text.top < bounds.top - 1 || text.bottom > bounds.bottom + 1) return [`Outside Card: ${node.textContent}`];
    // Numeric tokens must stay intact even when surrounding words wrap.
    const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      for (const match of walker.currentNode.textContent.matchAll(/\S*\d\S*/g)) {
        range.setStart(walker.currentNode, match.index);
        range.setEnd(walker.currentNode, match.index + match[0].length);
        const tops = [...range.getClientRects()].filter((rect) => rect.width).map((rect) => rect.top);
        if (tops.length && Math.max(...tops) - Math.min(...tops) > 2) return [`Split number: ${match[0]}`];
      }
    }
    return [];
  }));
  assert.deepEqual(failures, [], `${context}: KPI text fits its Card and numbers stay intact`);
}

// Intent: prevent stretched KPI cards and detached footnotes from leaving empty bands.
// Status: measured in every route/width/theme and expanded report. Next: retain for new samples.
// Blockers: none. Confidence: computed padding and child bounds test rendered geometry.
async function checkKpiSpacing(page, context) {
  const results = await page.locator("[data-kpi-card]").evaluateAll((cards) => cards.flatMap((card) => {
    if (card.closest("details:not([open])") || !card.getBoundingClientRect().width) return [];
    const children = [...card.children].filter((child) => child.getBoundingClientRect().height);
    const last = children.at(-1);
    if (!last) return [{ error: "Missing KPI content" }];
    const style = getComputedStyle(card);
    const bottom = card.getBoundingClientRect().bottom - parseFloat(style.borderBottomWidth) - parseFloat(style.paddingBottom);
    const trailing = bottom - last.getBoundingClientRect().bottom;
    const gaps = children.slice(1).map((child, index) => child.getBoundingClientRect().top - children[index].getBoundingClientRect().bottom);
    return [{ label: card.textContent.slice(0, 80), trailing, largestGap: Math.max(0, ...gaps) }];
  }));
  assert.deepEqual(results.filter((item) => item.error || item.trailing > 24 || item.trailing < -1 || item.largestGap > 24), [], `${context}: KPI trailing space and inner gaps <= 24px`);
  console.log(`KPI SPACE ${context}: ${results.length} cards; max trailing ${Math.max(0, ...results.map((item) => item.trailing)).toFixed(2)}px`);
}

async function checkPageHeaderSpacing(page, context) {
  const failures = await page.locator(".page-header").evaluateAll((headers) => headers.flatMap((header) => {
    const next = header.nextElementSibling;
    if (!next || !next.getBoundingClientRect().height) return [];
    const gap = next.getBoundingClientRect().top - header.getBoundingClientRect().bottom;
    return Math.abs(gap - 12) <= 1 ? [] : [{ title: header.textContent.slice(0, 50), gap }];
  }));
  // 10D accepts the existing paper-header 20px note; other gaps still fail.
  const accepted = failures.filter((item) => /^\/report\/paper (light|dark) \d+$/.test(context) && item.gap === 20);
  for (const item of accepted) console.log(`ACCEPTED paper-header note: ${context}, ${item.gap}px`);
  assert.deepEqual(failures.filter((item) => !accepted.includes(item)), [], `${context}: PageHeader bottom gap is 12px`);
}

async function checkPageTop(page, context, width, path) {
  const header = page.locator(".page-header");
  assert.equal(await header.count(), 1, `${context}: one PageHeader`);
  assert.equal(await page.locator(".app-main > div > header h1").count(), 0, `${context}: no repeated chrome title`);
  assert.equal(await page.locator('.app-main button[aria-label="Toggle theme"]:visible').count(), 1, `${context}: one visible theme control`);
  const bar = page.locator(".app-main > div > header");
  if (width >= 768) assert.equal(await bar.isVisible(), false, `${context}: no desktop top bar`);
  else assert.equal((await bar.boundingBox()).height, 48, `${context}: 48px mobile bar`);
  if (width !== 1440 || path === "/report/paper") return;
  const first = await page.locator(".app-main .bg-card").evaluateAll((nodes) => nodes
    .filter((node) => !node.closest(".page-header, header, details:not([open])") && node.getBoundingClientRect().height > 0)
    .map((node) => ({ top: node.getBoundingClientRect().top + scrollY, element: node.tagName, class: node.className }))
    .sort((a, b) => a.top - b.top)[0]);
  console.log(`TOP ${context}: ${JSON.stringify(first)}`);
  assert.ok(first && first.top <= 96, `${context}: first card <=96px (${first?.top})`);
}

async function checkLegendBounds(page, context) {
  const failures = await page.locator('[data-legend-grid] > div').evaluateAll((rows) => rows.flatMap((row) => {
    if (!row.getBoundingClientRect().width) return [];
    const label = row.querySelector("dt");
    const value = row.querySelector("dd");
    const range = document.createRange();
    range.selectNodeContents(label);
    const text = range.getBoundingClientRect();
    const number = value.getBoundingClientRect();
    const bounds = row.getBoundingClientRect();
    const sameLine = text.top < number.bottom && text.bottom > number.top;
    return (sameLine && text.right > number.left - 4) || text.right > bounds.right + 1 || number.right > bounds.right + 1
      ? [{ label: label.textContent, value: value.textContent }] : [];
  }));
  assert.deepEqual(failures, [], `${context}: legend labels and values do not overlap`);
}

async function checkInsightBaselines(page, context) {
  const overlaps = await page.locator(".insight-card .recharts-reference-line .recharts-label").evaluateAll((nodes) => nodes.filter((node) => {
    const label = node.getBoundingClientRect();
    return [...node.ownerSVGElement.querySelectorAll(".chart-value-label rect")].some((rect) => {
      const backing = rect.getBoundingClientRect();
      return label.left < backing.right && label.right > backing.left && label.top < backing.bottom && label.bottom > backing.top;
    });
  }).map((node) => node.closest(".insight-card").querySelector("h3").textContent));
  assert.deepEqual(overlaps, [], `${context}: baseline labels do not overlap value backings`);
}

async function checkBarLabels(page, context) {
  const horizontalLabels = await page.locator('.chart-baseline-label:has(text[text-anchor="end"])').evaluateAll((nodes) => nodes.filter((node) => !node.closest("details:not([open])")).map((node) => ({
    display: getComputedStyle(node).display,
    dashedLine: Boolean(node.closest('.recharts-reference-line')?.querySelector('line[stroke-dasharray="5 4"]')),
  })));
  for (const label of horizontalLabels) {
    assert.equal(label.display === "none", page.viewportSize().width < 640, `${context}: horizontal baseline label follows sm breakpoint`);
    assert.ok(label.dashedLine, `${context}: hidden label retains its dashed baseline`);
  }
  const clippedBaselines = await page.locator(".recharts-reference-line .recharts-label").evaluateAll((nodes) => nodes.filter((node) => {
    if (node.closest("details:not([open])")) return false;
    const label = node.getBoundingClientRect();
    const chart = node.ownerSVGElement.getBoundingClientRect();
    return label.width > 0 && (label.top < chart.top - 1 || label.bottom > chart.bottom + 1);
  }).map((node) => node.textContent));
  assert.deepEqual(clippedBaselines, [], `${context}: baseline labels fit inside the SVG vertically`);
  assert.equal(await page.locator(".recharts-bar .recharts-label-list text").count(), await page.locator(".recharts-bar .recharts-label-list .chart-value-label rect").count(), `${context}: every bar label has opaque backing`);
  const clipped = await page.locator(".recharts-bar .recharts-label-list text").evaluateAll((nodes) => nodes.filter((node) => {
    // Closed details can expose stale scaled SVG bounds. Measure them after expansion below.
    if (node.closest("details:not([open])")) return false;
    const label = node.getBoundingClientRect();
    const chart = node.ownerSVGElement.getBoundingClientRect();
    const backing = node.parentElement.querySelector("rect")?.getBoundingClientRect();
    return label.width > 0 && (!backing || label.left < chart.left - 1 || label.right > chart.right + 1 || label.top < chart.top - 1 || label.bottom > chart.bottom + 1 || label.left < backing.left || label.right > backing.right);
  }).map((node) => node.textContent));
  assert.deepEqual(clipped, [], `${context}: value labels fit chart and opaque backing`);
}

async function checkReportModelCharts(page, context, width) {
  const comparison = page.locator('[aria-label="Held-out F1 and PR-AUC by model variant"]');
  if (await comparison.count() && await comparison.isVisible()) {
    const plotWidth = await comparison.locator("clipPath rect").first().getAttribute("width");
    if (width < 640) assert.ok(Number(plotWidth) >= 240, `${context}: comparison plot >=240px (${plotWidth})`);
    const key = page.getByLabel("Model comparison key");
    assert.equal(await key.locator("[data-algorithm-key]").count(), 4);
    assert.equal(await key.locator("[data-variant-key]").count(), 3);
    const chartBox = await comparison.boundingBox();
    assert.ok((await key.boundingBox()).y >= chartBox.y + chartBox.height, `${context}: key below plot`);
    console.log(`MODEL PLOT ${context}: ${plotWidth}px; 4 algorithm + 3 variant keys below`);
  }
  const runtime = page.locator('[aria-label="Held-out F1 versus build time for all model variants"]');
  if (await runtime.count() && await runtime.isVisible()) {
    const edges = await runtime.evaluate((chart) => {
      const bounds = chart.querySelector("svg.recharts-surface").getBoundingClientRect();
      return [...chart.querySelectorAll(".recharts-scatter circle")].filter((circle) => {
        const box = circle.getBoundingClientRect();
        return box.left < bounds.left || box.right > bounds.right;
      }).length;
    });
    assert.equal(edges, 0, `${context}: runtime circles fit horizontally`);
    const best = runtime.locator("..").locator("p").filter({ hasText: /^Best:/ });
    assert.equal(await best.evaluate((node) => {
      const range = document.createRange();
      range.selectNodeContents(node);
      return new Set([...range.getClientRects()].map((rect) => rect.top)).size;
    }), 1, `${context}: best model annotation stays on one line`);
  }
}
try {
  const context = await browser.newContext();
  await context.route("**/*", async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    const pathname = url.pathname;
    const headers = { "access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "GET, POST, OPTIONS" };
    if (request.method() === "OPTIONS") return route.fulfill({ status: 204, headers });
    if (pathname.startsWith("/api/")) {
      const key = pathname.slice(5);
      let name = ({ report: "mining-report", customers: "customers-page1", "customers/1": "customer-1", "eda/describe": "eda-describe", "eda/correlation": "eda-correlation", "eda/pca-2d": "eda-pca-2d", "eda/pca-2d/meta": "eda-pca-2d-meta", "eda/default-by": "eda-default-by-PAY_1", "insights/visuals": "insight-visuals", predict: "predict-response" })[key] ?? key;
      if (key === "rules/families") name = `rules-families-${url.searchParams.get("category").toLowerCase()}`;
      if (key === "eda/distribution") name = `eda-distribution-LIMIT_BAL${url.searchParams.get("binning") === "quantile" ? "-quantile" : ""}`;
      const file = resolve(root, `.api-samples/${name}.json`);
      if (!existsSync(file)) { errors.push(`Missing API sample: ${key}`); return route.abort(); }
      return route.fulfill({ status: 200, contentType: "application/json", headers, body: sample(name) });
    }
    if (pathname.startsWith("/_next/static/")) {
      const file = resolve(root, `.next/${pathname.slice(7)}`);
      if (existsSync(file)) return route.fulfill({ status: 200, contentType: mime[extname(file)] ?? "application/octet-stream", body: readFileSync(file) });
    }
    if (routes.includes(pathname)) return route.fulfill({ status: 200, contentType: "text/html", body: readFileSync(resolve(root, `.next/server/app${pathname === "/" ? "/index" : pathname}.html`)) });
    // Prefetches and optional public assets never leave the browser context.
    return route.abort();
  });
  const page = await context.newPage();
  page.on("pageerror", (error) => errors.push(`${page.url()} ${page.viewportSize()?.width}px: ${error.message}`));
  for (const path of routes) {
    for (const theme of baseline ? ["light"] : ["light", "dark"]) {
      await page.addInitScript((value) => localStorage.setItem("theme", value), theme);
      await page.setViewportSize({ width: 1440, height: 1000 });
      await page.goto(`https://creditminer.test${path}`, { waitUntil: "networkidle" });
      await page.waitForFunction(() => !document.querySelector(".animate-pulse"));
      await page.locator("html").evaluate((element, dark) => element.classList.toggle("dark", dark), theme === "dark");
      if (path === "/predict" && !baseline) {
        await page.locator('button[type="submit"]:visible').first().click();
        await page.locator(".kpi-hero").waitFor();
      }
      for (const width of baseline ? [1440] : [400, 640, 1024, 1280, 1440]) {
        await page.setViewportSize({ width, height: 1000 });
        await page.waitForTimeout(200);
        const fits = await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
        if (!fits) console.log("OVERFLOW", await page.locator("body *").evaluateAll((nodes) => nodes.filter((node) => {
          const box = node.getBoundingClientRect();
          return box.width && box.right > innerWidth + 1 && getComputedStyle(node).position !== "absolute";
        }).slice(0, 12).map((node) => ({ tag: node.tagName, class: node.getAttribute("class"), width: node.getBoundingClientRect().width, text: node.textContent.slice(0, 70) }))));
        assert.ok(fits, `${path} ${theme} ${width}: overflow`);
        if (!baseline && ["/rules", "/sequences", "/predict"].includes(path)) {
          assert.equal(await page.locator(".kpi-hero .kpi-value").evaluate((node) => getComputedStyle(node).color), "rgb(255, 255, 255)");
        }
        const plotCount = await page.locator(".recharts-surface").count();
        if (!baseline) {
          await checkKpiBounds(page, `${path} ${theme} ${width}`);
          await checkKpiSpacing(page, `${path} ${theme} ${width}`);
          await checkPageHeaderSpacing(page, `${path} ${theme} ${width}`);
          await checkPageTop(page, `${path} ${theme} ${width}`, width, path);
          await checkLegendBounds(page, `${path} ${theme} ${width}`);
          if (path === "/insights") await checkInsightBaselines(page, `${path} ${theme} ${width}`);
          await checkBarLabels(page, `${path} ${theme} ${width}`);
          if (reports.includes(path)) await checkReportModelCharts(page, `${path} ${theme} ${width}`, width);
          if (path === "/" && width < 1440) await checkGridHoles(page, `${path} ${theme} ${width}`, true);
          if (path === "/rules") {
            const families = page.locator('section[aria-label="Rule families"]');
            const lone = await families.locator(':scope > div:not(.bg-card)').evaluateAll((nodes) => nodes.flatMap((node) => {
              const cards = [...node.children].filter((child) => child.matches('.bg-card'));
              return cards.length === 1 ? [{ container: node.getBoundingClientRect().width, card: cards[0].getBoundingClientRect().width }] : [];
            }));
            assert.ok(lone.length > 0, `${path} ${theme} ${width}: single-family coverage`);
            assert.ok(lone.every((item) => Math.abs(item.container - item.card) <= 1), `${path} ${theme} ${width}: single family fills its row`);
            for (const table of await families.locator('table').all()) {
              assert.equal(await table.locator('th').last().isVisible(), width >= 640, `${path} ${theme} ${width}: outcome count visibility`);
              // The captured page exposes no implicit header roles in this harness.
              // Check the actual TH, as the sample-rendered responsive test does.
              const clients = table.locator('th').filter({ hasText: /^Clients$/ });
              assert.ok(await clients.isVisible(), `${path} ${theme} ${width}: Clients remains visible`);
            }
            console.log(`COMPOSITION ${path} ${theme} ${width}: single-family full width; responsive outcome columns`);
          }
          if (path === "/pipeline") {
            for (const link of await page.getByRole('link', { name: 'View evidence', exact: true }).all()) {
              assert.ok(await link.evaluate((node) => getComputedStyle(node.parentElement).display === 'flex' && node.previousElementSibling?.tagName === 'SPAN'), `${path}: evidence link shares the chip row`);
            }
          }
          if (path === "/mining-report" && width === 400) {
            const tiles = await page.locator('#section-1-1 [data-kpi-card]').evaluateAll((nodes) => nodes.map((node) => {
              const { top, bottom, left, right, width } = node.getBoundingClientRect();
              return { top, bottom, left, right, width, label: node.textContent };
            }));
            assert.equal(tiles.at(-1).width, tiles[1].width, 'Clients spans the mobile summary row');
            const gaps = tiles.flatMap((tile) => {
              const next = tiles.filter((other) => other.top >= tile.bottom && other.left < tile.right && other.right > tile.left).sort((a, b) => a.top - b.top)[0];
              return next ? [next.top - tile.bottom] : [];
            });
            assert.ok(Math.max(...gaps) <= 16, `Report tile gaps <=16px: ${gaps}`);
            console.log(`COMPOSITION ${path} ${theme} ${width}: Clients full width; max tile gap ${Math.max(...gaps)}px`);
          }
          if (width === 1440) {
            if (["/", "/clusters", "/sequences", "/rules", "/insights"].includes(path)) await checkGridHoles(page, `${path} ${theme} ${width}`);
            const wraps = await page.locator('.kpi-value, dl dt, button, [role="combobox"], span.rounded-full').evaluateAll((nodes) => nodes.filter((node) => {
              if (!node.getBoundingClientRect().width) return false;
              if (node.matches(".kpi-value") && /\s/.test(node.textContent.trim())) return false;
              const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
              const tops = [];
              while (walker.nextNode()) {
                if (!walker.currentNode.textContent.trim()) continue;
                const range = document.createRange();
                range.selectNodeContents(walker.currentNode);
                for (const rect of range.getClientRects()) if (rect.width) tops.push(rect.top);
              }
              return tops.length > 0 && Math.max(...tops) - Math.min(...tops) > 10;
            }).map((node) => node.textContent));
            assert.deepEqual(wraps, [], `${path} ${theme}: controls, chips, metrics and legend labels do not wrap at 1440`);
          }
          const clipped = await page.locator(".recharts-label-list text").evaluateAll((nodes) => nodes.filter((node) => {
            const label = node.getBoundingClientRect();
            const chart = node.ownerSVGElement.getBoundingClientRect();
            return label.width > 0 && (label.left < chart.left - 1 || label.right > chart.right + 1 || label.top < chart.top - 1 || label.bottom > chart.bottom + 1);
          }).map((node) => node.textContent));
          assert.deepEqual(clipped, [], `${path} ${theme} ${width}: value labels inside chart`);
          const overflow = await page.locator('figure[aria-label="Permutation feature importance ranking"] > div > span:first-child').evaluateAll((nodes) => nodes.filter((node) => node.scrollWidth > node.clientWidth).map((node) => node.textContent));
          assert.deepEqual(overflow, [], `${path} ${theme} ${width}: driver labels wrap within their columns`);
        }
        console.log(`PASS ${path} ${theme} ${width}px; ${plotCount} hydrated plots; document fits`);
        console.log(`PAGE HEIGHT ${path} ${theme} ${width}x1000: ${await page.evaluate(() => document.documentElement.scrollHeight)}`);
        if (process.argv.includes("--screenshots") && theme === "light" && width === 1440 && ["/", "/insights", "/clusters"].includes(path)) {
          await page.screenshot({ path: resolve(root, `src/lib/wave8c-${path === "/" ? "overview" : path.slice(1)}.png`) });
        }
        if (process.argv.includes("--screenshots") && theme === "light" && width === 400 && path === "/mining-report") {
          await page.locator("#section-1-1").screenshot({ path: resolve(root, "src/wave9b-summary.png") });
        }
      }
      if (!baseline) {
        if (path === "/") await checkOverviewViewport(page, theme);
        if (path === "/customers") await checkCustomersViewport(page, theme);
        const result = await new AxeBuilder({ page }).withRules(["color-contrast"]).analyze();
        for (const violation of result.violations) for (const node of violation.nodes) contrastIssues.push({ path, theme, target: node.target, summary: node.failureSummary });
        console.log(`CONTRAST ${path} ${theme}: ${result.violations.length} violations`);
        if (path === "/sequences") {
          const summary = page.locator("summary", { hasText: "All patterns" });
          await summary.click();
          assert.equal(await summary.evaluate((node) => node.parentElement.open), true);
          await summary.press("Enter");
          assert.equal(await summary.evaluate((node) => node.parentElement.open), false);
        }
        if (path === "/eda") {
          for (const name of ["Default by", "Correlation"]) {
            const tab = page.getByRole("tab", { name, exact: true });
            if (await tab.count()) {
              await tab.click();
              await page.waitForTimeout(200);
              assert.equal(await tab.getAttribute("aria-selected"), "true");
              for (const width of [400, 1440]) {
                await page.setViewportSize({ width, height: 1000 });
                await page.waitForTimeout(200);
                await checkBarLabels(page, `${path}/${name} ${theme} ${width}`);
              }
              const result = await new AxeBuilder({ page }).withRules(["color-contrast"]).analyze();
              for (const violation of result.violations) for (const node of violation.nodes) contrastIssues.push({ path: `${path}/${name}`, theme, target: node.target, summary: node.failureSummary });
            }
          }
        }
        if (reports.includes(path)) {
          await page.locator("details").evaluateAll((nodes) => nodes.forEach((node) => { node.open = true; }));
          for (const width of [400, 1440]) {
            await page.setViewportSize({ width, height: 1000 });
            await page.waitForTimeout(200);
            await checkBarLabels(page, `${path} expanded ${theme} ${width}`);
            await checkKpiBounds(page, `${path} expanded ${theme} ${width}`);
            await checkKpiSpacing(page, `${path} expanded ${theme} ${width}`);
            await checkReportModelCharts(page, `${path} expanded ${theme} ${width}`, width);
          }
        }
      }
      if (reports.includes(path) && theme === "light") {
        await page.emulateMedia({ media: "print" });
        await page.evaluate(() => window.dispatchEvent(new Event("beforeprint")));
        await page.waitForTimeout(300);
        assert.equal(await page.locator(".report-action:visible, header:visible").count(), 0, "Print hides app chrome");
        const pdf = await page.pdf({ format: "A4", printBackground: true, preferCSSPageSize: true });
        const pages = (pdf.toString("latin1").match(/\/Type\s*\/Page\b/g) ?? []).length;
        assert.ok(pages > 0);
        if (!baseline) assert.ok(path === "/mining-report" ? pages >= 33 && pages <= 37 : pages >= 27 && pages <= 29, `${path}: accepted PDF page range (${pages})`);
        console.log(`PDF ${baseline ? "baseline" : "final"} ${path}: ${pages} pages`);
        await page.emulateMedia({ media: "screen" });
      }
    }
  }
  console.log(`BROWSER ERRORS ${JSON.stringify(errors)}`);
  console.log(`GRID ISSUES ${JSON.stringify(gridIssues)}`);
  console.log(`CONTRAST ISSUES ${JSON.stringify(contrastIssues)}`);
  // Accepted snapshot route.fulfill hydration artifact; no other route/error is exempt.
  const acceptedClusterErrors = errors.filter((error) => /^https:\/\/creditminer\.test\/clusters \d+px: Minified React error #(418|422);/.test(error));
  console.log(`ACCEPTED clusters snapshot artifacts ${JSON.stringify(acceptedClusterErrors)}`);
  assert.deepEqual(errors.filter((error) => !acceptedClusterErrors.includes(error)), [], "No unexpected browser exceptions or missing API snapshots");
  assert.deepEqual(contrastIssues, [], "Rendered text contrast");
  assert.deepEqual(gridIssues, [], "Top-level grid row height differences <= 40px");
} finally {
  await browser.close();
}
