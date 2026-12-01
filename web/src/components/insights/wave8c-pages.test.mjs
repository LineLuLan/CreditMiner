import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import test from "node:test";

const require = createRequire(import.meta.url);
const ts = require("typescript");
const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const overview = read("../../app/page.tsx");
const personas = read("../../app/clusters/page.tsx");
const insight = read("./InsightVisualCard.tsx");
const sample = (name) => JSON.parse(read(`../../../.api-samples/${name}.json`));

function functionFromPage(name) {
  const ast = ts.createSourceFile("page.tsx", overview, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const node = ast.statements.find((node) => ts.isFunctionDeclaration(node) && node.name?.text === name);
  assert.ok(node, `${name} is defined in the page`);
  return new Function(`${ts.transpile(node.getText(ast))}; return ${name};`)();
}

function loadPlainModule(path) {
  const loaded = { exports: {} };
  new Function("module", "exports", ts.transpileModule(read(path), {
    compilerOptions: { module: ts.ModuleKind.CommonJS },
  }).outputText)(loaded, loaded.exports);
  return loaded.exports;
}

test("dimension leader follows loaded PAY_1 groups and current portfolio baseline", () => {
  const leader = functionFromPage("dimensionLeader");
  const rows = sample("eda-default-by-PAY_1");
  const baseline = sample("overview").defaultRate;
  const actual = leader(rows, baseline);
  const expected = rows.reduce((best, row) => row.defaultRate > best.defaultRate ? row : best);
  assert.equal(actual.group, expected.group);
  assert.equal(actual.multiplier, expected.defaultRate / baseline);
  assert.notEqual(actual.multiplier, Number.parseFloat(sample("insight-visuals")[0].lift));
  assert.equal(leader([{ group: "Changed selection", count: 3, defaultRate: 0.48 }], 0.12).multiplier, 4);
  assert.equal(leader([], baseline), null);
  assert.equal(leader(rows, 0), null);
  assert.equal(leader([{ group: "Empty", count: 0, defaultRate: 1 }], baseline), null);
  assert.equal(leader(rows, Number.NaN), null);
  assert.equal(leader([{ group: "Unavailable", count: 1, defaultRate: Number.NaN }], baseline), null);
});

test("overview keeps one four-card headline row and labels the selected dimension", () => {
  assert.match(overview, /PageHeader title="Overview" subtitle=/);
  assert.match(overview, /grid grid-cols-1 items-stretch gap-4 md:grid-cols-3 xl:grid-cols-4/);
  assert.match(overview, /variant="hero" className="md:col-span-3 xl:col-span-1"/);
  assert.doesNotMatch(overview, /footnote="Repayment status on the latest statement/);
  assert.doesNotMatch(overview, /label="Total clients"|funnelArea|sm:w-\[210px\]/);
  assert.match(overview, /min-w-\[240px\]/);
  assert.match(overview, /label=\{[^\n]*leader\.group[^\n]*EDA_FIELD_LABELS\[dimension\]/);
  for (const name of ["CalendarClock", "Users", "ShieldAlert"]) assert.match(overview, new RegExp(`${name} aria-hidden`));
});

test("bar labels and reference labels use shared contrast-safe renderers", () => {
  for (const source of [overview, insight]) {
    assert.match(source, /valueLabelContent\(/);
    assert.match(source, /portfolioBaselineLabel\(/);
    assert.doesNotMatch(source, /valueLabelProps/);
  }
  assert.match(overview, /portfolioBaselineLabel\(data.defaultRate\)/);
  assert.match(insight, /portfolioBaselineLabel\(visual.baseline.value \/ 100\)/);
  assert.doesNotMatch(overview, /Portfolio <FactValue/);
  assert.match(overview, /The dashed line marks/);
});

test("Overview uses compact rows and one portfolio mix without changing evidence", () => {
  assert.match(overview, /xl:space-y-4 xl:p-4 xl:pt-3/);
  assert.match(overview, /xl:items-stretch/);
  assert.doesNotMatch(overview, /xl:\[&>div\]:self-start/);
  assert.match(overview, /title="Default rate when 2\+ months late on the latest statement"/);
  assert.match(overview, /xl:line-clamp-1/);
  assert.match(overview, /className="table-head text-\[13px\]"/);
  assert.match(overview, /Portfolio mix/);
  assert.match(overview, /xl:grid-cols-2/);
  assert.match(overview, /h-\[270px\] xl:h-\[240px\]/);
  for (const caption of ["Class balance used by the classifiers.", "Engineered tier: late 2+ months or utilization 100%+ = High", "Compare each group with the portfolio rate."]) assert.ok(overview.includes(caption));
});

test("insights remove reserved title gaps and sentence-case the headline label", () => {
  assert.match(insight, /sentenceCase\(visual\?\.headline.label \?\? fact.label\)/);
  assert.match(insight, /tone=\{multiplierTone\(fact.multiplier\)\}/);
  assert.doesNotMatch(insight, /min-h-10/);
  assert.match(insight, /bar.highlight \? CHART_SEMANTIC.danger : CHART_SEMANTIC.neutral/);
});

test("personas use one fact-backed marker label and feature-aware delta tones", () => {
  assert.doesNotMatch(personas, /caption=\{/);
  assert.match(personas, /targetLabel=\{<><FactValue id="share-of-clients-delayers"/);
  assert.equal((personas.match(/<FactValue id="share-of-clients-delayers"/g) ?? []).length, 1);
  assert.match(personas, /riskTone\(COMPARISON_RISK_FEATURES\[key\], delta\)/);
  assert.match(personas, /PAY_RATIO: "paymentRatio"/);
  assert.match(personas, /LIMIT_BAL: "creditLimit"/);
  assert.doesNotMatch(personas, /tone=\{delta > 0/);
  assert.match(personas, /const tone = multiplierTone\(multiplier\)/);
  const transactor = sample("clusters").find((row) => row.personaName === "Transactors");
  assert.ok(transactor.centroidDelta.PAY_RATIO > 0);
  assert.ok(transactor.centroidDelta.LIMIT_BAL > 0);
});

test("every saved persona feature maps to the expected risk direction", () => {
  const { riskTone } = loadPlainModule("../../lib/risk-direction.ts");
  const ast = ts.createSourceFile("page.tsx", personas, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const declaration = ast.statements.filter(ts.isVariableStatement)
    .flatMap((node) => [...node.declarationList.declarations])
    .find((node) => node.name.getText(ast) === "COMPARISON_RISK_FEATURES");
  assert.ok(declaration);
  const mapping = new Function(`return (${declaration.initializer.getText(ast)});`)();
  for (const cluster of sample("clusters")) {
    for (const [key, delta] of Object.entries(cluster.centroidDelta)) {
      assert.ok(mapping[key], `Unmapped feature: ${key}`);
      const expected = key === "AGE" ? "neutral"
        : (key === "PAY_RATIO" || key === "LIMIT_BAL" ? delta < 0 : delta > 0) ? "danger" : "neutral";
      assert.equal(riskTone(mapping[key], delta), expected, `${cluster.personaName}: ${key}`);
    }
    assert.equal(riskTone(mapping.DEFAULT_RATE, cluster.defaultRate - cluster.baseline.defaultRate),
      cluster.defaultRate > cluster.baseline.defaultRate ? "danger" : "neutral");
  }
});

test("persona drilldown uses the same multiplier tone as its page card", () => {
  const dialog = read("../features/ClusterCustomersDialog.tsx");
  assert.match(dialog, /tone=\{multiplierTone\(defaultRateMultiplier \?\? safeRatio\(defaultRate, baselineRate\)\)\}/);
  assert.doesNotMatch(dialog, /personaColor/);
});

test("insight headlines preserve sample qualifiers while sentence-casing their first letter", () => {
  const { sentenceCase } = loadPlainModule("../../lib/format.ts");
  for (const visual of sample("insight-visuals")) {
    const label = visual.headline.label;
    assert.equal(sentenceCase(label), label[0].toUpperCase() + label.slice(1));
  }
});
