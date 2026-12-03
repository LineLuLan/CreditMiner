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
let route = "/rules";
let fixedCharts = false;
const cache = new Map();
const mocks = {
  recharts: {
    ...require("recharts"),
    ResponsiveContainer: ({ children, ...props }) => fixedCharts
      ? React.cloneElement(children, { width: 320, height: 280 })
      : React.createElement(require("recharts").ResponsiveContainer, props, children),
  },
  "@/hooks/useSequences": { useSequences: () => ({ data: sample("sequences") }) },
  "@/hooks/useFacts": { useFacts: (sources = {}) => load(resolve(root, "lib/facts.ts")).createFacts({ ...sources, catalogue: sample("facts") }) },
  "next/navigation": { usePathname: () => route },
  "next/dynamic": () => () => null,
  "@/hooks/useRules": {
    useRules: (lift, category) => ({ data: sample("rules").filter((rule) => rule.lift >= lift && (!category || rule.category === category)) }),
    useRuleFamilies: (category) => ({ data: sample(`rules-families-${category.toLowerCase()}`) }),
  },
  "@/hooks/useOverview": { useOverview: () => ({ data: sample("overview") }) },
  "@/hooks/useClusters": { useClusters: () => ({ data: sample("clusters") }) },
  "@/hooks/useCustomers": { useCustomers: () => ({ data: sample("customers-page1") }), useCustomer: () => ({}) },
  "@/hooks/useAnomalies": { useAnomalies: () => ({ data: sample("anomalies") }), ANOMALY_LIST_LIMIT: 1000 },
  "@/hooks/useInsights": { useInsights: () => ({ data: sample("insights") }), useInsightVisuals: () => ({ data: sample("insight-visuals") }) },
  "@/hooks/useMiningReport": { useMiningReport: () => ({ data: sample("mining-report") }) },
  "@/hooks/useEda": { usePcaMeta: () => ({ data: sample("eda-pca-2d-meta") }), useEdaDistribution: (_col, _bins, _split, mode) => ({ data: sample(`eda-distribution-LIMIT_BAL${mode === "quantile" ? "-quantile" : ""}`) }), useEdaDefaultBy: () => ({ data: sample("eda-default-by-PAY_1") }), useEdaCorrelation: () => ({ data: sample("eda-correlation") }) },
  "@/hooks/usePredict": { usePredict: () => ({ isPending: false }) },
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


test("5B2 sample-backed pages fit 400/1440px and report TOC hides in print, without servers", async (t) => {
  const postcss = require("postcss");
  const tailwind = require("tailwindcss");
  const cssFile = resolve(root, "app/globals.css");
  const { css } = await postcss([tailwind({ config: resolve(root, "../tailwind.config.ts") })]).process(readFileSync(cssFile, "utf8"), { from: cssFile });
  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage();
    await page.route("**/*", (request) => request.abort());
    for (const name of ["", "predict", "eda", "customers", "insights", "pipeline", "mining-report", "report/paper"]) {
      route = `/${name}`;
      const Component = load(resolve(root, `app/${name ? `${name}/` : ""}page.tsx`)).default;
      const markup = renderToStaticMarkup(React.createElement(Component));
      for (const width of name === "" ? [400, 640, 1024, 1279, 1440, 1920, 2000] : [400, 1440]) {
        await page.setViewportSize({ width, height: 1000 });
        await page.emulateMedia({ media: "screen" });
        await page.setContent(`<!doctype html><html><head><style>${css}</style></head><body><div class="min-w-0 md:pl-64">${markup}</div></body></html>`);
        const content = await page.evaluate(() => document.documentElement.scrollWidth);
        if (content > width) t.diagnostic(JSON.stringify(await page.locator("body *").evaluateAll((nodes) => nodes.filter((node) => {
          const box = node.getBoundingClientRect();
          return box.width && box.right > innerWidth + 1 && getComputedStyle(node).position !== "absolute";
        }).slice(0, 12).map((node) => ({ tag: node.tagName, class: node.className, text: node.textContent.slice(0, 60) })))));
        assert.ok(content <= width, `${route} at ${width}px: document width ${content}`);
        if (name === "" && width < 1280) {
          const row = await page.locator('[aria-label="Portfolio summary"]').boundingBox();
          const hero = await page.locator('[aria-label="Portfolio summary"] .kpi-hero').boundingBox();
          assert.ok(Math.abs(row.width - hero.width) <= 1, `hero spans the full row at ${width}px`);
          const cards = await page.locator('[aria-label="Portfolio summary"] > [data-kpi-card]').evaluateAll((nodes) => nodes.map((node) => {
            const { top, bottom, height, width } = node.getBoundingClientRect();
            return { top, bottom, height, width };
          }));
          if (width < 768) {
            assert.ok(cards.every((card) => Math.abs(card.width - row.width) <= 1), "every mobile KPI fills its row");
            assert.ok(cards.slice(1).every((card, index) => card.top >= cards[index].bottom), "mobile KPIs stack");
          } else {
            assert.ok(cards.slice(1).every((card) => Math.abs(card.top - cards[1].top) <= 1), "all three KPIs share the row under the hero");
            assert.ok(Math.max(...cards.slice(1).map((card) => card.height)) - Math.min(...cards.slice(1).map((card) => card.height)) <= 1, "KPI row heights match");
          }
        }
        if (name === "eda" && width === 1440) {
          const differences = await page.locator('section[aria-label$="statistics"] .grid').evaluateAll((rows) => rows.map((row) => {
            const heights = [...row.children].map((child) => child.getBoundingClientRect().height);
            return Math.max(...heights) - Math.min(...heights);
          }));
          assert.equal(differences.length, 3, "all three class statistic rows are measured");
          assert.ok(differences.every((difference) => difference <= 1), "stat tiles have equal heights");
        }
        if (name === "mining-report" && width === 400) {
          const rings = await page.locator('#section-1-1 [aria-label^="F1 "], #section-1-1 [aria-label^="ROC-AUC "], #section-1-1 [aria-label^="PR-AUC "]').evaluateAll((nodes) => nodes.map((node) => {
            const box = node.getBoundingClientRect();
            const card = node.closest('[data-kpi-card]').getBoundingClientRect();
            return { left: box.left, right: box.right, fits: box.left >= card.left && box.right <= card.right };
          }));
          assert.equal(rings.length, 3);
          assert.ok(rings.every((ring, index) => ring.fits && (!index || ring.left >= rings[index - 1].right)), "mobile score rings fit without overlap");
          const tiles = await page.locator('#section-1-1 [data-kpi-card]').evaluateAll((nodes) => nodes.map((node) => {
            const { top, bottom, left, right, width } = node.getBoundingClientRect();
            return { top, bottom, left, right, width, label: node.textContent };
          }));
          const clients = tiles.find((tile) => tile.label.includes("Clients"));
          const model = tiles.find((tile) => tile.label.includes("Best model"));
          assert.equal(clients.width, model.width, "last Clients tile spans the mobile row");
          for (const tile of tiles) {
            const next = tiles.filter((other) => other.top >= tile.bottom && other.left < tile.right && other.right > tile.left).sort((a, b) => a.top - b.top)[0];
            if (next) assert.ok(next.top - tile.bottom <= 16, `${tile.label}: vertical gap <=16px`);
          }
        }
        if (name === "predict") {
          assert.ok(await page.getByText("Your prediction appears here").isVisible());
          assert.equal(await page.locator('input[value="200,000"]').count(), 1);
          assert.equal(await page.locator('input[inputmode="numeric"]').count(), 13);
          assert.equal(await page.locator('form span').filter({ hasText: /^NT\$$/ }).count(), 0);
          for (const label of ["Credit limit (NT$)", "Bill amounts (NT$)", "Payment amounts (NT$)"]) {
            assert.equal(await page.getByText(label, { exact: true }).count(), 1);
          }
          const form = await page.locator("form").boundingBox();
          const result = await page.locator('aside[aria-label="Prediction result"]').boundingBox();
          assert.ok(width === 400 ? result.y > form.y + form.height : result.x > form.x + form.width, "prediction result is below mobile form and beside desktop form");
        }
        if (name === "insights") {
          const text = await page.locator("body").innerText();
          for (const insight of sample("insights")) assert.ok(text.includes(insight.title));
          assert.equal(await page.locator('[aria-label="Evidence facts"]').count(), sample("insights").length);
          assert.deepEqual(await page.locator('[aria-label="All insights"] h3').allTextContents(), sample("insights").map((insight) => insight.title));
          for (const card of await page.locator('[aria-label="All insights"] > div').all()) {
            const label = card.locator(".kpi-value").locator("..").locator("..").locator(":scope > p").first();
            const value = card.locator(".kpi-value");
            assert.ok((await label.boundingBox()).y < (await value.boundingBox()).y, "insight label precedes its headline value");
          }
        }
        if (name === "") {
          const summary = page.getByRole("region", { name: "Portfolio summary", exact: true });
          assert.equal(await summary.locator(".kpi-value").count(), 4, "one hero plus three portfolio KPIs");
          assert.equal(await summary.locator(".kpi-hero").count(), 1);
          const anatomy = await summary.locator("[data-kpi-card]").evaluateAll((cards) => cards.map((card) => ({
            padding: getComputedStyle(card).paddingTop,
            gap: getComputedStyle(card).rowGap,
            height: card.getBoundingClientRect().height,
            icon: card.querySelector("[data-kpi-icon]").getBoundingClientRect().height,
            label: getComputedStyle(card.querySelector("[data-kpi-label]")).fontSize,
            value: getComputedStyle(card.querySelector(".kpi-value")).fontSize,
          })));
          for (const [index, card] of anatomy.entries()) {
            assert.equal(card.padding, width >= 1280 ? "16px" : index === 0 ? "24px" : "20px");
            assert.equal(card.gap, width >= 1280 ? "6px" : "8px");
            assert.equal(card.icon, width >= 1280 ? 36 : 40);
            assert.equal(card.label, width >= 1280 ? "12px" : "13px");
            assert.equal(card.value, width >= 1280 || width < 640 ? "28px" : "32px");
          }
          if (width >= 1280) {
            assert.ok(Math.max(...anatomy.map((card) => card.height)) - Math.min(...anatomy.map((card) => card.height)) <= 8);
            const heroLabel = summary.locator(".kpi-hero [title]");
            assert.equal(await heroLabel.getAttribute("title"), await heroLabel.textContent());
            assert.ok((await heroLabel.boundingBox()).height <= 20, "hero label occupies one line");
          }
          const { getFact } = load(resolve(root, "lib/facts.ts")).createFacts({ catalogue: sample("facts"), overview: sample("overview") });
          assert.equal(await summary.locator(".kpi-hero .kpi-value").innerText(), load(resolve(root, "lib/format.ts")).formatPct1(getFact("late2-sep-default-rate").value));
          const signals = page.locator('section[aria-labelledby="top-signals-title"] > .grid > div');
          assert.equal(await signals.count(), 3);
          assert.ok((await signals.nth(1).innerText()).includes("Share of defaults held by the delaying personas"));
          const shares = sample("facts").facts;
          const ratio = shares.find((fact) => fact.factId === "share-of-defaults-delayers").value / shares.find((fact) => fact.factId === "share-of-clients-delayers").value;
          assert.ok((await signals.nth(1).innerText()).includes(`${ratio.toFixed(1)}x their client share`));
          assert.ok((await signals.nth(0).innerText()).includes("Default rate when late in 3+ of the last 6 months"));
          assert.ok((await signals.nth(2).innerText()).includes("Default rate in the engineered High risk tier"));
          const tiers = page.getByRole("region", { name: "Risk tiers", exact: true });
          const overview = sample("overview");
          assert.deepEqual(Object.keys(overview.riskTierBreakdown).sort(), ["High", "Low", "Medium"]);
          const { formatPct } = load(resolve(root, "lib/format.ts"));
          const { CHART_SEMANTIC } = load(resolve(root, "lib/chart-theme.ts"));
          for (const [index, [tier, color]] of [["High", CHART_SEMANTIC.danger], ["Medium", CHART_SEMANTIC.warning], ["Low", CHART_SEMANTIC.neutral]].entries()) {
            const share = overview.riskTierBreakdown[tier] / overview.totalCustomers;
            const legend = tiers.locator("[data-legend-grid] > div").nth(index);
            assert.equal(await legend.locator("dt").textContent(), tier);
            assert.equal(await legend.locator("dd").textContent(), formatPct(share));
            const segment = tiers.locator('[role="img"] > span').nth(index);
            assert.ok(Math.abs(await segment.evaluate((node) => parseFloat(node.style.width)) - share * 100) < 0.001);
            assert.equal(await segment.evaluate((node) => node.style.backgroundColor), color);
          }
          assert.ok((await tiers.innerText()).includes("Engineered tier: late 2+ months or utilization 100%+ = High"));
        }
        if (name === "eda") {
          const text = await page.locator("body").innerText();
          for (const note of sample("eda-distribution-LIMIT_BAL-quantile").notes) assert.ok(text.includes(note));
          assert.doesNotMatch(text, /Approximate|Bins use equal widths/);
          const series = sample("eda-distribution-LIMIT_BAL-quantile").series;
          const { formatNt, formatAmount } = load(resolve(root, "lib/format.ts"));
          assert.ok(text.includes(`Defaulters' median credit limit is ${formatNt(series.find((row) => row.label === "Yes").stats.median)} vs ${formatAmount(series.find((row) => row.label === "No").stats.median)} for non-defaulters`));
          assert.equal(await page.getByRole("tab").count(), 3);
          assert.equal(await page.locator(".kpi-value").count(), 12);
          const populations = [{ label: "All clients", stats: sample("eda-distribution-LIMIT_BAL-quantile").stats }, ...series.map((row) => ({ label: row.label === "Yes" ? "Default" : "Non-default", stats: row.stats }))];
          for (const population of populations) {
            const statsText = await page.getByRole("region", { name: `${population.label} statistics`, exact: true }).innerText();
            assert.doesNotMatch(statsText, /NT\$/);
            for (const key of ["mean", "median", "q1", "q3", "min", "max"]) assert.ok(statsText.includes(formatAmount(population.stats[key])), `${population.label} ${key} remains sample-backed`);
          }
        }
        if (name === "pipeline") {
          const text = await page.locator("body").innerText();
          for (let n = 1; n <= 7; n++) assert.ok(text.includes(`Step ${n}`));
          const best = sample("mining-report").classification.evaluation.bestVariant;
          assert.ok(text.includes(load(resolve(root, "components/report/model-labels.ts")).modelLabel(best.algo, best.variant)));
        }
        if (name === "mining-report" || name === "report/paper") {
          const text = await page.locator("body").textContent();
          assert.ok(text.includes(sample("sequences").stories.defaultStories[0].displayText), "report uses current curated story");
          assert.ok(text.includes(sample("clusters")[0].displayName), "report uses enriched cluster names");
          assert.ok(text.includes(sample("rules")[0].shortName), "report uses short rule names");
          assert.ok(text.includes("Permutation importance: mean holdout AUC drop over 5 shuffles"));
        }
        if (name === "mining-report") {
          assert.equal(await page.locator(".report-toc").isVisible(), width >= 1280);
          await page.emulateMedia({ media: "print" });
          assert.equal(await page.locator(".report-toc").isVisible(), false);
        }
        await page.emulateMedia({ media: "screen" });
        await page.locator("details").evaluateAll((elements) => elements.forEach((element) => { element.open = true; }));
        const expandedWidth = await page.evaluate(() => document.documentElement.scrollWidth);
        assert.ok(expandedWidth <= width, `${route} expanded evidence at ${width}px: document width ${expandedWidth}`);
        if (["eda", "pipeline", "predict"].includes(name)) {
          assert.equal(await page.locator("h1").count(), 1, `${route} has one page heading`);
          await page.locator("html").evaluate((element) => element.classList.add("dark"));
          assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${route} dark layout fits ${width}px`);
        }
        if (name !== "report/paper") assert.equal(await page.locator('header nav[aria-label="Breadcrumb"]').count(), 0, `${route} omits redundant top-level breadcrumbs`);
        t.diagnostic(`${route}: ${width}px document and expanded evidence fit; sample-backed static markup`);
      }
    }
    const { PredictResult } = load(resolve(root, "components/features/PredictResult.tsx"));
    const result = renderToStaticMarkup(React.createElement(PredictResult, { data: sample("predict-response"), previousDefaultProb: null, resultRef: null }));
    await page.setViewportSize({ width: 400, height: 1000 });
    await page.emulateMedia({ media: "screen" });
    await page.setContent(`<html><head><style>${css}</style></head><body><div class="p-4">${result}</div></body></html>`);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "filled prediction result fits 400px");
    const prediction = sample("predict-response");
    const { formatPct1 } = load(resolve(root, "lib/format.ts"));
    assert.equal(await page.locator(".kpi-hero .kpi-value").innerText(), formatPct1(prediction.defaultProb));
    const resultText = await page.locator("body").innerText();
    for (const expected of [prediction.clusterName, prediction.modelUsed, `${prediction.riskTier} risk`, prediction.recommendation]) assert.ok(resultText.includes(expected));
    for (const feature of prediction.topFeatures) assert.ok(resultText.includes(formatPct1(feature.contribution)));
    assert.ok(resultText.includes("Drivers are model-level importances, not per-client explanations."));
  } finally { await browser.close(); }
});

test("money quartile subtitles own the unit and Methodology shares the selected model label", () => {
  fixedCharts = true;
  try {
    const { InsightVisualCard } = load(resolve(root, "components/insights/InsightVisualCard.tsx"));
    for (const visual of sample("insight-visuals").filter((item) => item.bars.some((bar) => /^Q\d:.*NT\$/.test(bar.label)))) {
      const insight = sample("insights").find((item) => item.title === visual.title);
      const html = renderToStaticMarkup(React.createElement(InsightVisualCard, { insight, visual }));
      assert.ok(html.includes(`${visual.axis} (NT$)`));
      assert.doesNotMatch(html, /<tspan[^>]*>[^<]*NT\$/);
    }
    const PipelinePage = load(resolve(root, "app/pipeline/page.tsx")).default;
    const html = renderToStaticMarkup(React.createElement(PipelinePage));
    const best = sample("mining-report").classification.evaluation.bestVariant;
    const { modelLabel } = load(resolve(root, "components/report/model-labels.ts"));
    assert.ok(html.includes(modelLabel(best.algo, best.variant)));
  } finally { fixedCharts = false; }
});

test("PageHeader owns report breadcrumbs while mobile Header has no title", () => {
  const { Header } = load(resolve(root, "components/layout/Header.tsx"));
  const { PageHeader } = load(resolve(root, "components/ui/page-header.tsx"));
  const originalRoute = route;
  try {
    for (const path of ["/", "/rules", "/insights", "/customers", "/eda", "/pipeline", "/predict", "/sequences"]) {
      route = path;
      assert.doesNotMatch(renderToStaticMarkup(React.createElement(Header, { title: "Page", breadcrumbOnly: true })), /aria-label="Breadcrumb"/);
    }
    route = "/report/paper";
    const nested = renderToStaticMarkup(React.createElement(PageHeader, { title: "Detailed report" }));
    assert.match(nested, /aria-label="Breadcrumb"/);
    assert.match(nested, /href="\/mining-report"/);
    assert.equal((nested.match(/<h1/g) ?? []).length, 1);
  } finally { route = originalRoute; }
});

test("prediction risk chips use danger, warning and neutral without success green", () => {
  const { PredictResult } = load(resolve(root, "components/features/PredictResult.tsx"));
  const prediction = sample("predict-response");
  for (const [riskTier, tone] of [["High", "danger"], ["Medium", "warning"], ["Low", "neutral"]]) {
    const html = renderToStaticMarkup(React.createElement(PredictResult, {
      data: { ...prediction, riskTier, label: riskTier === "High" ? "Yes" : "No" }, previousDefaultProb: null, resultRef: null,
    }));
    assert.match(html, new RegExp(`class="[^"]*bg-hero-foreground/15 text-hero-foreground" data-risk-tone="${tone}">${riskTier} risk`));
    assert.match(html, new RegExp(`class="[^"]*bg-hero-foreground/15 text-hero-foreground" data-risk-tone="${riskTier === "High" ? "danger" : "neutral"}">Default next month:`));
    assert.doesNotMatch(html, /bg-success|text-success/);
    assert.equal((html.match(/class="kpi-value/g) ?? []).length, 3);
  }
});

test("EDA default-by chart preserves API rates with backed labels and one portfolio label", () => {
  const tabs = load(resolve(root, "components/ui/tabs.tsx"));
  const OriginalTabs = tabs.SegmentedTabs;
  tabs.SegmentedTabs = function DefaultByTabs(props) { return React.createElement(OriginalTabs, { ...props, defaultValue: "default-by" }); };
  fixedCharts = true;
  try {
    const EdaPage = load(resolve(root, "app/eda/page.tsx")).default;
    const html = renderToStaticMarkup(React.createElement(EdaPage));
    const rows = sample("eda-default-by-PAY_1").filter((row) => row.count > 0);
    const baseline = rows.reduce((sum, row) => sum + row.defaultCount, 0) / rows.reduce((sum, row) => sum + row.count, 0);
    const { formatPct } = load(resolve(root, "lib/format.ts"));
    assert.ok(html.includes(`Portfolio ${formatPct(baseline)}`));
    assert.equal((html.match(/Portfolio /g) ?? []).length, 1);
    assert.equal((html.match(/class="chart-value-label"/g) ?? []).length, rows.length);
    for (const row of rows) assert.ok(html.includes(formatPct(row.defaultRate)));
    assert.doesNotMatch(html, /danger-300|chart-neutral-2/);
    assert.match(html, /The dashed line shows the portfolio default rate/);
  } finally {
    tabs.SegmentedTabs = OriginalTabs;
    fixedCharts = false;
  }
});

test("API persona/status chart labels all render and empty or absent multipliers have no chip", () => {
  fixedCharts = true;
  try {
    const { InsightVisualCard } = load(resolve(root, "components/insights/InsightVisualCard.tsx"));
    const visuals = sample("insight-visuals");
    const insights = sample("insights");
    for (const index of [0, 1, 2, 3, 8]) {
      const visual = visuals[index];
      const insight = insights.find((row) => row.title === visual.title);
      const html = renderToStaticMarkup(React.createElement(InsightVisualCard, { insight, visual }));
      assert.match(html, /recharts-yAxis/);
      assert.equal((html.match(/class="recharts-layer recharts-cartesian-axis-tick"/g) ?? []).length, visual.bars.length);
      for (const bar of visual.bars)
        for (const line of bar.label.split(": ")) assert.ok(html.includes(line.replaceAll(">", "&gt;").replaceAll("<", "&lt;")), `tick label: ${bar.label}`);
    }
    const insight = insights.find((row) => row.title === visuals[3].title);
    for (const lift of ["", " ", visuals[3].lift]) {
      const html = renderToStaticMarkup(React.createElement(InsightVisualCard, { insight, visual: { ...visuals[3], lift } }));
      assert.doesNotMatch(html, /ml-auto/);
    }
  } finally { fixedCharts = false; }
});

test("final 7A inline insight contracts render the inclusive fact and five utilization bands", () => {
  const factHook = mocks["@/hooks/useFacts"].useFacts;
  const catalogue = sample("facts");
  const latest = { ...catalogue.facts.find((fact) => fact.factId === "default-rate-pay1-late2"), factId: "default-rate-pay1-late2plus", value: 0.695, n: 3129 };
  const labels = ["0% or below (no balance)", "0-25%", "25-50%", "50-100%", "> 100%"];
  fixedCharts = true;
  mocks["@/hooks/useFacts"].useFacts = (sources = {}) => load(resolve(root, "lib/facts.ts")).createFacts({ ...sources, catalogue: { ...catalogue, facts: [...catalogue.facts.filter((fact) => fact.factId !== latest.factId), latest] } });
  try {
    const { InsightVisualCard } = load(resolve(root, "components/insights/InsightVisualCard.tsx"));
    const insight = { ...sample("insights")[0], title: "Two or more months late now predicts default" };
    const visual = { ...sample("insight-visuals")[0], title: insight.title, headline: { value: "69.5%", label: "default when two or more months late", factId: latest.factId } };
    const render = (item, chart) => renderToStaticMarkup(React.createElement(InsightVisualCard, { insight: item, visual: chart }));
    assert.match(render(insight, visual), />69\.5%</);
    const utilization = { ...sample("insight-visuals")[1], title: "Both inactive and over-limit cards default more", headline: { value: "34.9%", label: "default at 0% average utilization", factId: "default-rate-avg-utilization-le0" }, bars: labels.map((label, i) => ({ label, value: i + 10, n: i + 100, highlight: i === 0 || i === 4 })) };
    const html = render({ ...sample("insights")[1], title: utilization.title }, utilization);
    assert.equal((html.match(/class="recharts-layer recharts-cartesian-axis-tick"/g) ?? []).length, 5);
    for (const label of labels) assert.ok(html.includes(label.replaceAll(">", "&gt;")), label);
  } finally {
    mocks["@/hooks/useFacts"].useFacts = factHook;
    fixedCharts = false;
  }
});
