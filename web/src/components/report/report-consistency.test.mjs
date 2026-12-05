import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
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
const effects = [];
const cache = new Map();
const mocks = {
  react: { ...React, useEffect: (effect) => effects.push(effect) },
  "@/hooks/useClusters": { useClusters: () => ({ data: sample("clusters") }) },
  "@/hooks/useEda": { usePcaMeta: () => ({ data: { explainedVarianceOfTotal: [.3, .2] } }) },
  "@/hooks/useRules": { useRuleFamilies: (category) => ({ data: sample(category === "default" ? "rules-families-default" : "rules-families-nondefault") }) },
  "@/hooks/useSequences": { useSequences: () => ({ data: sample("sequences") }) },
  "@/hooks/useInsights": { useInsightVisuals: () => ({ data: sample("insight-visuals") }) },
  "@/hooks/useFacts": { useFacts: (sources = {}) => load(resolve(root, "lib/facts.ts")).createFacts({ ...sources, catalogue: sample("facts") }) },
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
const render = (file, name, props) => renderToStaticMarkup(React.createElement(load(resolve(root, `components/report/${file}.tsx`))[name], props));

test("both documents report the source cohort, cleaning evidence, baseline metrics and lessons", () => {
  const report = sample("mining-report");
  const baselines = report.classification.evaluation.variants.filter((row) => row.variant === "baseline");
  assert.equal(baselines.length, 4);
  baselines[0].buildTimeMs = null;
  baselines[0].trainTimeMs = 1234;
  baselines[1].testPredictTimeMs = null;
  const { modelLabel } = load(resolve(root, "components/report/model-labels.ts"));
  const { formatInt, formatPct } = load(resolve(root, "lib/format.ts"));
  for (const [file, id] of [["MiningReportDocument", "baseline-results"], ["paper/PaperReportDocument", "paper-baseline-results"]]) {
    const html = render(file, file.split("/").at(-1), { report, defaultDimension: "PAY_1" });
    assert.match(html, /Objective: build a data mining framework/);
    assert.match(html, /Dataset Used: UCI Default of Credit Card Clients \(UCI id 350\), 30,000 clients/);
    assert.match(html, /Lessons learned/);
    if (id === "baseline-results") assert.match(html, /0 missing values were found\. No numeric imputation was recorded\./);
    else assert.match(html, />Missing values<\/th><td[^>]*>0<\/td>/);
    const figure = html.split(`data-caption-id="${id}"`)[1].split("</figure>")[0];
    const body = figure.split("<tbody>")[1].split("</tbody>")[0];
    const cells = [...body.matchAll(/<tr[^>]*>(.*?)<\/tr>/g)].map(([, row]) =>
      [...row.matchAll(/<td[^>]*>(.*?)<\/td>/g)].map(([, value]) => value));
    assert.deepEqual(cells, baselines.map((row) => [
      modelLabel(row.algo, row.variant),
      ...[row.test.accuracy, row.test.precisionDefault, row.test.recallDefault, row.test.f1Default].map((metric) => formatPct(metric, 1)),
      formatInt(row.buildTimeMs ?? row.trainTimeMs), formatInt(row.testPredictTimeMs),
    ]));
    const j48 = cells.find((row) => row[0] === modelLabel("J48", "baseline"));
    assert.equal(j48?.[1], "80.5%");
  }
});

test("selected-model badges retain primary chips and add an algorithm mark", () => {
  const report = sample("mining-report");
  report.classification.modelMetrics = [];
  const html = render("InsightsAndAppendices", "Appendices", { report }).split('id="appendix-b"')[0];
  const rows = [...html.matchAll(/<tr class="border-b last:border-0[^"]*">.*?<\/tr>/g)].map(([row]) => row);
  assert.equal(rows.length, report.classification.evaluation.variants.length);
  const { modelLabel } = load(resolve(root, "components/report/model-labels.ts"));
  for (const variant of report.classification.evaluation.variants) {
    const row = rows.find((item) => item.includes(modelLabel(variant.algo, variant.variant)));
    assert.ok(row?.includes(`>${variant.predictMicrosPerRecord}</span>`));
    const selected = report.classification.evaluation.bestVariant;
    const isBest = variant.algo === selected.algo && variant.variant === selected.variant;
    assert.equal(row.includes("font-bold"), isBest);
    assert.equal(row.includes("</span>best</span>"), isBest);
  }
  assert.match(html, /Random forest \+ cost\u2011sensitive/);
  assert.match(html, /bg-primary\/10 text-foreground ml-2[^>]*><span[^>]*background-color:hsl\(var\(--chart-2\)\)[^>]*><\/span>best</);
  assert.doesNotMatch(html, /bg-success|text-success/);
});

test("raw delay statistics explain the data-driven clipped portfolio mean", () => {
  const report = sample("mining-report");
  const delay = report.methodology.featureEngineering.derivedFeatures.find((row) => row.name === "MAX_DELAY");
  delay.mean = .5432;
  report.clustering.clusters[0].baseline.longestDelayMonths = 1.234;
  const html = render("DataSections", "DataPreparationSection", { report });
  assert.match(html, /-2\.0000/);
  assert.match(html, /0\.5432/);
  assert.match(html, /portfolio 1\.2 months vs raw 0\.54/);
  delete report.clustering.clusters[0].baseline.longestDelayMonths;
  const missing = render("DataSections", "DataPreparationSection", { report });
  assert.match(missing, /Codes below 0 mean paid in full or no card use/);
  assert.doesNotMatch(missing, /portfolio .* months vs raw/);
});

test("both sequence documents use plain month and payment copy", () => {
  for (const [file, name, props] of [
    ["SequenceSection", "SequenceSection", { value: sample("sequences") }],
    ["paper/PaperReportDocument", "PaperReportDocument", { report: sample("mining-report") }],
  ]) {
    const html = render(file, name, props);
    assert.match(html, /from the April 2005 statement to the September 2005 statement/);
    assert.match(html, /Nothing due/);
    assert.match(html, /Payment covers the bill/);
    assert.doesNotMatch(html, /PAY_6 \(April|NO_BALANCE means|COVERED means/);
  }
});

test("Insight 1 explains the combined cohort using its current bars", () => {
  const { InsightVisualCard } = load(resolve(root, "components/insights/InsightVisualCard.tsx"));
  const visual = sample("insight-visuals")[0];
  visual.bars.find((bar) => bar.label === "2 months late").value = 62.3;
  visual.bars.find((bar) => bar.label === "3+ months late").value = 73.4;
  const props = { insight: sample("insights")[0], visual };
  const html = renderToStaticMarkup(React.createElement(InsightVisualCard, props));
  assert.match(html, /2\+ months combines the 2 months \(62\.3%\) and 3\+ months \(73\.4%\) bars/);
  visual.bars.pop();
  assert.doesNotMatch(renderToStaticMarkup(React.createElement(InsightVisualCard, props)), /2\+ months combines/);
});

test("every screen TOC link has one visible target, while Appendix A remains printable", async () => {
  const markup = render("MiningReportDocument", "MiningReportDocument", {
    report: sample("mining-report"), defaultDimension: "PAY_1",
  });
  const alternateToc = render("ReportPrimitives", "ReportToc", {});
  const config = require("tailwindcss/loadConfig")(resolve(root, "../tailwind.config.ts"));
  config.content = [{ raw: markup + alternateToc, extension: "html" }];
  const css = (await require("postcss")([require("tailwindcss")(config)]).process(
    readFileSync(resolve(root, "app/globals.css"), "utf8"), { from: undefined },
  )).css;
  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
    await page.setContent(`<style>${css}</style>${markup}${alternateToc}`);
    for (const [chapter, titles] of [
      [2, ["2.1 Raw Data Overview", "2.2 Data Cleaning Process", "2.3 Data Transformation", "2.4 Output: Final Cleaned Dataset"]],
      [3, ["3.1 Model Selection", "3.2 Implementation Process", "3.3 Results"]],
      [4, ["4.1 Methodology", "4.2 Comparison of Results", "4.3 Personas (K-means)", "4.4 Association rules and anomalies", "4.5 Sequence mining"]],
      [5, ["5.1 Performance Metrics", "5.2 Analysis of Results"]],
    ]) {
      assert.deepEqual(await page.locator(`#section-${chapter} h3[data-nav="1"]`).allTextContents(), titles);
    }
    assert.match(await page.locator("#section-4 #section-4-1").innerText(), /SMOTE adds minority-class training examples/);
    assert.equal(await page.locator("#section-4-4 #section-4-4-anomalies").count(), 1);
    for (const href of await page.locator('nav[aria-label="Report contents"] a').evaluateAll((links) => links.map((link) => link.getAttribute("href")))) {
      assert.equal(await page.locator(href).count(), 1, `${href} must have exactly one target`);
      assert.ok(await page.locator(href).isVisible(), `${href} must be visible on screen`);
    }
    const targets = await page.locator("main [data-nav=\"1\"]").evaluateAll((nodes) =>
      nodes.map((node) => node.closest("[id]").id));
    for (const nav of await page.getByRole("navigation", { name: "Report contents", includeHidden: true }).all()) {
      assert.deepEqual(await nav.locator("a").evaluateAll((links) => links.map((link) => link.hash.slice(1))), targets);
    }
    assert.ok(await page.locator("#section-4-2").getByRole("link", { name: "See Appendix A" }).isVisible());
    assert.equal(await page.locator("#appendix-a").isVisible(), true);
    const team = page.locator('#section-1 [data-caption-id="paper-team"]');
    assert.deepEqual(await team.locator("tbody tr").allTextContents(), [
      "Tr\u1ea7n Nam AnhITDSIU23030100%Leader",
      "Nguy\u1ec5n \u0110\u1ee9c H\u1ea3iITDSIU23006100%Member",
      "\u0110\u0103ng Minh Ph\u00e1tITDSIU23017100%Member",
      "T\u0103ng Nghi\u1ec7p Tu\u1ea5nITCSIU2304465%Member",
      "\u0110\u00e0o H\u1eefu Ho\u00e0iITCSIU23054100%Member",
    ]);
    assert.equal(await team.locator("table + p").textContent(),
      "Contribution records the share of each member's assigned work that was delivered, as agreed by the whole team and confirmed by the leader. 100% means the member completed every task assigned to them within the project schedule; 65% means that part of the assigned tasks was delivered. The percentages describe each member's delivery against their own assignment, not a share of the whole project, so they do not add up to 100%.");
    await page.emulateMedia({ media: "print" });
    assert.equal(await page.locator("#appendix-a").isVisible(), true);
  } finally {
    await browser.close();
  }
});

test("paper and command appendix use the seven Methodology steps with legacy command names", () => {
  const paper = render("paper/PaperReportDocument", "PaperReportDocument", { report: sample("mining-report") });
  const steps = [
    [1, 1, "Phase1Report"], [2, 2, "Phase2Report"], [3, 3, "Phase3Report"],
    [4, 5, "Phase5Pipeline"], [5, 6, "Phase6Pipeline"], [6, 7, "Phase7Pipeline"],
    [6, 9, "InsightFactsReport"], [7, 10, "Phase10Pipeline"],
  ];
  const { MAVEN_PHASE_COMMANDS } = load(resolve(root, "components/report/RunCommandsAppendix.tsx"));
  assert.equal(MAVEN_PHASE_COMMANDS.length, steps.length);
  steps.forEach(([step, phase, main], index) => {
    const entry = MAVEN_PHASE_COMMANDS[index];
    assert.ok(entry.description.includes(`Step ${step}`), entry.description);
    assert.ok(entry.description.includes(`(Phase ${phase})`), entry.description);
    assert.equal(entry.command, `mvn -q compile exec:java -Dexec.mainClass=com.creditminer.pipeline.${main}`);
  });
  assert.match(paper, /Steps 1-3 prepare the data; Step 4 creates the split/);
  assert.match(paper, /Step 4 reads the prepared train and test data as ARFF/);
  assert.match(paper, /Step 4 applies SMOTE/);
  assert.match(paper, /Step 5 groups clients into personas/);
  assert.match(paper, /Step 6 mines association rules/);
  assert.match(paper, /Step 7 mines repayment sequences/);
  assert.doesNotMatch(paper, /Step [2389] (?:writes|applies|uses)/);
  assert.match(paper, /4\.3 Personas \(K-means\)/);
  assert.match(paper, /4\.4 Association rules and anomalies/);
});

test("summary prefers API rule totals and keeps legacy summaries usable", () => {
  const report = sample("mining-report");
  report.summary = {
    ruleCount: 58, familyCount: 20, topRuleLift: 3.33,
    defaultRuleCount: 37, defaultFamilyCount: 10,
    nonDefaultRuleCount: 21, nonDefaultFamilyCount: 10,
  };
  const html = render("ExecutiveSummary", "ExecutiveSummary", { report });
  assert.match(html, /58 rules in 20 families/);
  assert.match(html, /3\.3x base/);
  assert.match(html, /viewBox="0 0 56 56"/);
  assert.match(html, /text-\[11px\] font-bold tabular-nums/);
  assert.match(html, />\d+\.\d%<\/span>/);
  const rules = render("RulesAndAnomalySections", "RulesSection", { report });
  assert.match(rules, /37 default rules and 21 non-default rules/);
  assert.match(rules, /lift ceiling\s+is 1\.3x base/);
  assert.equal(report.summary.defaultRuleCount + report.summary.nonDefaultRuleCount, report.summary.ruleCount);
  assert.equal(report.summary.defaultFamilyCount + report.summary.nonDefaultFamilyCount, report.summary.familyCount);
  delete report.summary;
  const legacy = render("ExecutiveSummary", "ExecutiveSummary", { report });
  assert.ok(legacy.includes(`${report.rules.totalRules} rules`));
  assert.ok(legacy.includes(`${report.rules.maxLift.toFixed(1)}x base`));
});

test("score ring text clears the stroke at desktop and mobile widths", async () => {
  const markup = render("ExecutiveSummary", "ExecutiveSummary", { report: sample("mining-report") });
  const config = require("tailwindcss/loadConfig")(resolve(root, "../tailwind.config.ts"));
  config.content = [{ raw: markup, extension: "html" }];
  const css = (await require("postcss")([require("tailwindcss")(config)]).process(
    readFileSync(resolve(root, "app/globals.css"), "utf8"), { from: undefined },
  )).css;
  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage();
    for (const width of [400, 1440]) {
      await page.setViewportSize({ width, height: 1000 });
      await page.setContent(`<style>${css}</style>${markup}`);
      const gaps = await page.locator('[aria-label^="F1 "], [aria-label^="ROC-AUC "]').evaluateAll((nodes) => nodes.map((node) => {
        const svg = node.querySelector("svg");
        const value = node.querySelector("span");
        const range = document.createRange();
        range.selectNodeContents(value);
        const text = range.getBoundingClientRect();
        const bounds = svg.getBoundingClientRect();
        const scale = bounds.width / 56;
        const centerX = bounds.left + bounds.width / 2;
        const centerY = bounds.top + bounds.height / 2;
        const corners = [[text.left, text.top], [text.left, text.bottom], [text.right, text.top], [text.right, text.bottom]];
        const farthest = Math.max(...corners.map(([x, y]) => Math.hypot(x - centerX, y - centerY)));
        return (22 - 4 / 2) * scale - farthest;
      }));
      assert.equal(gaps.length, 2);
      assert.ok(gaps.every((gap) => gap >= 2), `${width}px ring clearance: ${gaps.join(", ")}`);
    }
  } finally {
    await browser.close();
  }
});

test("report rule tables distinguish exact cohort and outcome counts, including missing and zero counts", () => {
  const family = structuredClone(sample("rules-families-default").families.find((row) => row.baseRule && row.modifiers.length));
  family.baseRule.lhsCount = 2666;
  family.baseRule.jointCount = 1843;
  family.modifiers = [
    { ...family.modifiers[0], ruleId: 101, lhsCount: 563, jointCount: 415 },
    { ...family.modifiers[0], ruleId: 102, lhsCount: undefined, jointCount: 17 },
    { ...family.modifiers[0], ruleId: 103, lhsCount: 0, jointCount: 0 },
  ];
  const html = render("RulesAndAnomalySections", "FamilyRulesTable", { families: [family] });
  const cells = [...html.matchAll(/<tr[^>]*>(.*?)<\/tr>/g)].map(([, row]) => [...row.matchAll(/<t[hd][^>]*>(.*?)<\/t[hd]>/g)].map(([, cell]) => cell.replaceAll(/<[^>]+>/g, "")));
  assert.deepEqual(cells[0], ["Condition", "Confidence", "Lift", "Clients", "Defaults", "vs family"]);
  assert.deepEqual(cells[1].slice(3, 5), ["2,666", "1,843"]);
  assert.deepEqual(cells[2].slice(3, 5), ["563", "415"]);
  assert.deepEqual(cells[3].slice(3, 5), ["-", "17"]);
  assert.deepEqual(cells[4].slice(3, 5), ["0", "0"]);
  delete family.baseRule.lhsCount;
  const legacy = render("RulesAndAnomalySections", "FamilyRulesTable", { families: [family] });
  assert.match(legacy, /<td[^>]*>-<\/td><td[^>]*>1,843<\/td>/);
  const synthetic = render("RulesAndAnomalySections", "FamilyRulesTable", { families: [{ ...family, baseRule: null }] });
  assert.match(synthetic, /No standalone base/);
  assert.match(render("RulesAndAnomalySections", "FamilyRulesTable", { families: [] }), /colSpan="6"/i);
});

test("non-default tables label outcome counts explicitly, including synthetic families", () => {
  const family = structuredClone(sample("rules-families-nondefault").families.find((row) => row.baseRule && row.modifiers.length));
  family.baseRule.lhsCount = 100;
  family.baseRule.jointCount = 80;
  const html = render("RulesAndAnomalySections", "FamilyRulesTable", { families: [family], outcome: "non-default" });
  assert.match(html, />Non-defaults<\/th>/);
  assert.doesNotMatch(html, />Defaults<\/th>/);
  assert.match(html, /<td[^>]*>100<\/td><td[^>]*>80<\/td>/);
  const synthetic = render("RulesAndAnomalySections", "FamilyRulesTable", { families: [{ ...family, baseRule: null }], outcome: "non-default" });
  assert.match(synthetic, />Non-defaults<\/th>/);
  assert.match(synthetic, /No standalone base/);
  for (const [file, name] of [["RulesAndAnomalySections", "RulesSection"], ["paper/PaperReportDocument", "PaperReportDocument"]]) {
    const document = render(file, name, { report: sample("mining-report") });
    assert.match(document, />Defaults<\/th>/);
    assert.match(document, />Non-defaults<\/th>/);
  }
});

test("personas use clipped delay months and percent trend with canonical labels", () => {
  const { ClusterCard, formatCentroid } = load(resolve(root, "components/report/ClusteringSection.tsx"));
  const cluster = { ...sample("clusters")[1], longestDelayMonths: 0 };
  const html = renderToStaticMarkup(React.createElement(ClusterCard, { cluster, defaultRate: cluster.defaultRate }));
  assert.doesNotMatch(html, />C[0-3]</);
  assert.doesNotMatch(html, /border-t-4|border-top-color/);
  assert.match(html, /rounded-control bg-muted\/40/);
  assert.equal(formatCentroid("BILL_TREND", -.01), "-1.0%");
  assert.equal(formatCentroid("MAX_DELAY", 0), "0.0 months");
  const hook = mocks["@/hooks/useClusters"].useClusters;
  mocks["@/hooks/useClusters"].useClusters = () => ({ data: [cluster] });
  try {
    const section = render("ClusteringSection", "ClusteringSection", { report: sample("mining-report") });
    assert.match(section, /PC1 and PC2 explain 50\.0% of the variance of the 8 features/);
    assert.match(section, /0\.0 months/);
    assert.doesNotMatch(section, /legacy centroid mean/);
  } finally {
    mocks["@/hooks/useClusters"].useClusters = hook;
  }
});

test("conclusions and paper retain fact evidence, section order and one selection rule", () => {
  const report = sample("mining-report");
  const conclusion = render("ConclusionsSection", "ConclusionsSection", { report });
  assert.match(conclusion, /latest-statement ladder rises/);
  assert.match(conclusion, /Delaying personas account for/);
  assert.match(conclusion, /Utilization shows a U-shape/);
  assert.match(conclusion, /Risk tier is derived from delay features/);
  const paper = render("paper/PaperReportDocument", "PaperReportDocument", { report });
  assert.match(paper, /4\.3 Personas/);
  assert.ok(paper.indexOf("5.2 Analysis of Results") < paper.indexOf("6 Conclusions"));
  assert.equal((paper.match(/Selection rule:/g) ?? []).length, 1);
  assert.doesNotMatch(paper, /Phase 1 maps/);
  for (const [id, number] of [["paper-model-comparison", 8], ["paper-variant-runtime", 12]]) {
    const figure = paper.split(`data-caption-id="${id}"`)[1].split("</figure>")[0];
    assert.ok(figure.includes(`Table ${number}.`));
  }
});

test("paper comparison and runtime tables fit print, and disclosures restore after printing", async () => {
  const report = sample("mining-report");
  const markup = render("paper/PaperReportDocument", "PaperReportDocument", { report });
  const config = require("tailwindcss/loadConfig")(resolve(root, "../tailwind.config.ts"));
  config.content = [{ raw: markup, extension: "html" }];
  const css = (await require("postcss")([require("tailwindcss")(config)]).process(
    readFileSync(resolve(root, "app/globals.css"), "utf8"), { from: undefined },
  )).css;
  const { usePrintExpandedDetails } = load(resolve(root, "components/report/ReportPrimitives.tsx"));
  effects.length = 0;
  usePrintExpandedDetails();
  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 760, height: 1000 } });
    await page.setContent(`<style>${css}</style>${markup}`);
    const headings = await page.locator('article [data-nav="1"]').evaluateAll((nodes) =>
      nodes.map((node) => [node.closest("[id]").id, node.textContent]));
    const links = page.getByRole("navigation", { name: "Paper contents" }).locator("a");
    assert.deepEqual(await links.evaluateAll((nodes) => nodes.map((node) => [node.hash.slice(1), node.textContent])), headings);
    await page.evaluate(`(${effects[0].toString()})()`);
    const before = await page.locator("details").evaluateAll((nodes) => nodes.map((node) => node.open));
    await page.evaluate(() => dispatchEvent(new Event("beforeprint")));
    assert.ok((await page.locator("details").evaluateAll((nodes) => nodes.map((node) => node.open))).every(Boolean));
    await page.emulateMedia({ media: "print" });
    for (const [id, tableCount] of [["paper-model-comparison", 2], ["paper-variant-runtime", 1]]) {
      const figure = page.locator(`figure[data-caption-id="${id}"]`);
      const box = await figure.boundingBox();
      assert.ok(box && box.width > 0);
      assert.equal(await figure.locator("table").count(), tableCount);
      for (const table of await figure.locator("table").all()) {
        assert.ok(await table.evaluate((element) => element.scrollWidth <= element.clientWidth + 1));
      }
    }
    const ruleTables = page.locator("table").filter({ has: page.locator("th", { hasText: /^(Defaults|Non-defaults)$/ }) });
    assert.equal(await ruleTables.count(), 2);
    for (const table of await ruleTables.all()) {
      assert.equal(await table.locator("thead th").count(), 6);
      assert.ok(await table.evaluate((element) => element.scrollWidth <= element.clientWidth + 1));
    }
    await page.evaluate(() => dispatchEvent(new Event("afterprint")));
    assert.deepEqual(await page.locator("details").evaluateAll((nodes) => nodes.map((node) => node.open)), before);
  } finally {
    await browser.close();
  }
});
