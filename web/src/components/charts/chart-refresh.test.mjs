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
const src = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const captured = [];
const recharts = new Proxy({}, { get: (_, name) => (props) => {
  captured.push({ name, props });
  return React.createElement("div", null, props.children);
} });
function load(file) {
  const loaded = { exports: {} };
  const output = ts.transpileModule(readFileSync(file, "utf8"), { compilerOptions: {
    module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, target: ts.ScriptTarget.ES2022, esModuleInterop: true,
  } }).outputText;
  new Function("module", "exports", "require", output)(loaded, loaded.exports, (id) => {
    if (id === "recharts") return recharts;
    if (!id.startsWith("@/") && !id.startsWith(".")) return require(id);
    const path = id.startsWith("@/") ? resolve(src, id.slice(2)) : resolve(dirname(file), id);
    return load([path, `${path}.ts`, `${path}.tsx`].find((candidate) => existsSync(candidate)));
  });
  return loaded.exports;
}
function render(file, name, props) {
  captured.length = 0;
  return renderToStaticMarkup(React.createElement(load(resolve(src, `components/${file}.tsx`))[name], props));
}

test("correlation signs use brand and danger scales with readable numeric labels", () => {
  const html = render("charts/HeatmapChart", "HeatmapChart", { columns: ["A", "B"], matrix: [[1, -0.6], [0, 0.5]] });
  assert.match(html, /color-mix\(in srgb, hsl\(var\(--primary-200\)\), hsl\(var\(--primary\)\) 100%\)/);
  assert.match(html, /hsl\(var\(--danger-300\)\), hsl\(var\(--danger\)\) 60%/);
  assert.match(html, /background-color:hsl\(var\(--primary-100\)\)/);
  assert.match(html, /bg-card.*text-foreground/);
  assert.match(html, /r = -0.60/);
  assert.match(html, />-0.6</);
});

test("nonzero correlations retain a contrast-safe tint even near zero", () => {
  const html = render("charts/HeatmapChart", "HeatmapChart", { columns: ["A", "B"], matrix: [[0.0001, -0.0001], [0, 1]] });
  assert.match(html, /hsl\(var\(--primary-200\)\), hsl\(var\(--primary\)\) 0%/);
  assert.match(html, /hsl\(var\(--danger-300\)\), hsl\(var\(--danger\)\) 0%/);
  assert.equal((html.match(/background-color:hsl\(var\(--primary-100\)\)/g) ?? []).length, 1);
});

test("confusion counts retain contrast-safe tints even for a single observation", () => {
  const html = render("charts/ConfusionMatrix", "ConfusionMatrix", { matrix: [[1000, 1], [0, 10]] });
  assert.match(html, /hsl\(var\(--primary-200\)\), hsl\(var\(--primary\)\) 0.1%/);
  assert.match(html, /background-color:hsl\(var\(--primary-100\)\)/);
  assert.doesNotMatch(html, /background-color:hsl\(var\(--primary\) \//);
});

test("histogram maxima retain their semantic neutral colour without dense labels", () => {
  render("charts/HistogramChart", "HistogramChart", { binEdges: [0, 1, 2, 3], counts: [2, 9, 4], showSplit: false });
  const cells = captured.filter((item) => item.name === "Cell");
  assert.equal(cells.length, 3);
  assert.equal(cells[1].props.fill, "hsl(var(--chart-neutral))");
  assert.equal(cells[0].props.fill, "hsl(var(--chart-neutral))");
  assert.equal(captured.filter((item) => item.name === "LabelList").length, 0);
  const grid = captured.find((item) => item.name === "CartesianGrid").props;
  assert.equal(grid.vertical, false);
  assert.equal(grid.strokeWidth, 1);
});

test("small report comparison charts use opaque formatted labels and preserve series colours", () => {
  render("report/ModelComparisonChart", "ModelComparisonChart", {
    rows: [{ model: "A", variant: "canonical", testF1: 0.4, testPrAuc: 0.5 }],
    best: { algo: "A", variant: "canonical" },
  });
  assert.equal(captured.filter((item) => item.name === "LabelList").length, 2);
  assert.equal(captured.filter((item) => item.name === "Cell").length, 2);
  for (const { props } of captured.filter((item) => item.name === "LabelList")) {
    assert.equal(typeof props.content, "function");
    const html = renderToStaticMarkup(props.content({ x: 10, y: 20, width: 50, height: 20, value: .4 }));
    assert.match(html, /<rect[^>]*fill="hsl\(var\(--card\)\)"/);
    assert.match(html, /40.0%/);
  }
  assert.deepEqual(captured.filter((item) => item.name === "Cell").map((item) => item.props.fill), [
    "hsl(var(--chart-5))", "hsl(var(--card))",
  ]);
});

test("model curves share fixed algorithm hues, variant dashes and table labels", () => {
  const report = JSON.parse(readFileSync(resolve(src, "../.api-samples/mining-report.json"), "utf8"));
  const variants = report.classification.evaluation.variants.slice().reverse();
  const { modelColor, variantStroke } = load(resolve(src, "lib/chart-theme.ts"));
  const { modelLabel } = load(resolve(src, "components/report/model-labels.ts"));
  for (const name of ["RocCurveChart", "PrCurveChart"]) {
    const html = render(`charts/${name}`, name, { variants, prevalence: report.dataset.defaultRate });
    const lines = captured.filter((item) => item.name === "Line");
    assert.equal(lines.length, variants.length);
    for (const [index, { props }] of lines.entries()) {
      assert.equal(props.stroke, modelColor(variants[index].algo));
      assert.equal(props.strokeDasharray, variantStroke(variants[index].variant));
      assert.equal(props.name, modelLabel(variants[index].algo, variants[index].variant));
      assert.ok(html.includes(props.name), `Legend contains ${props.name}`);
    }
    assert.match(html, /aria-label="Model legend"/);
    assert.equal(new Set(lines.map((line) => line.props.stroke)).size, 4);
  }
});

test("comparison bars and runtime points keep algorithm identity and the selected ring", () => {
  const report = JSON.parse(readFileSync(resolve(src, "../.api-samples/mining-report.json"), "utf8"));
  const variants = report.classification.evaluation.variants;
  const { modelColor, variantStroke } = load(resolve(src, "lib/chart-theme.ts"));
  const rows = variants.map((v) => ({ model: v.algo, variant: v.variant, testF1: v.test.f1Default, testPrAuc: v.test.prAuc }));
  const comparison = render("report/ModelComparisonChart", "ModelComparisonChart", { rows });
  const cells = captured.filter((item) => item.name === "Cell");
  for (const [index, { props }] of cells.entries()) {
    const row = variants[index % variants.length];
    assert.equal(props.stroke, modelColor(row.algo));
    assert.equal(props.strokeDasharray, index < variants.length ? undefined : variantStroke(row.variant));
  }
  assert.match(comparison, /aria-label="Model comparison key"/);
  assert.equal((comparison.match(/data-algorithm-key/g) ?? []).length, 4);
  assert.equal((comparison.match(/data-variant-key/g) ?? []).length, 3);
  const available = variants.filter((v) => (v.buildTimeMs ?? v.trainTimeMs ?? 0) > 0);
  const runtime = render("report/RuntimeChart", "RuntimeAnalysis", { variants, best: available[0] });
  const scatter = captured.find((item) => item.name === "Scatter").props;
  assert.equal(scatter.data.length, available.length);
  scatter.data.forEach((point, index) => {
    const [area, outline, ring] = scatter.shape({ size: 100, payload: point }).props.children;
    assert.equal(area.props.fill, modelColor(available[index].algo));
    assert.equal(outline.props.strokeDasharray, variantStroke(available[index].variant));
    if (index === 0) assert.equal(ring.props.stroke, "hsl(var(--foreground))");
    else assert.equal(ring, null);
  });
  assert.match(runtime, /aria-label="Model legend"/);
});

test("runtime log axis pads edge points and uses round decades for captured and changed ranges", () => {
  const report = JSON.parse(readFileSync(resolve(src, "../.api-samples/mining-report.json"), "utf8"));
  for (const times of [report.classification.evaluation.variants.map((v) => v.buildTimeMs), [5], [0, -5, 100, 1000]]) {
    const variants = times.map((time) => ({ ...report.classification.evaluation.variants[0], buildTimeMs: time }));
    const html = render("report/RuntimeChart", "RuntimeAnalysis", { variants, best: variants[0] });
    const axis = captured.find((item) => item.name === "XAxis").props;
    const positive = times.filter((time) => time > 0);
    assert.ok(axis.domain[0] <= Math.min(...positive) / 1.5);
    assert.ok(axis.domain[1] >= Math.max(...positive) * 1.5);
    assert.ok(axis.ticks.length > 0);
    for (const tick of axis.ticks) {
      assert.ok(Number.isInteger(Math.log10(tick)));
      assert.ok(tick >= axis.domain[0] && tick <= axis.domain[1]);
    }
    assert.equal(axis.tickFormatter(10), "10 ms");
    assert.equal(axis.tickFormatter(1000), "1 s");
    assert.equal(captured.filter((item) => item.name === "LabelList").length, 0);
    if (times[0] > 0) assert.match(html, /whitespace-nowrap[^>]*>Best:/);
  }
});

test("comparison value labels stop above twelve total bars", () => {
  const rows = Array.from({ length: 7 }, (_, index) => ({ model: `M${index}`, variant: "canonical", testF1: 0.4, testPrAuc: 0.5 }));
  render("report/ModelComparisonChart", "ModelComparisonChart", { rows: rows.slice(0, 6) });
  assert.equal(captured.filter((item) => item.name === "LabelList").length, 2);
  render("report/ModelComparisonChart", "ModelComparisonChart", { rows });
  assert.equal(captured.filter((item) => item.name === "LabelList").length, 0);
});

test("stacked histogram maxima keep full default and non-default colours", () => {
  render("charts/HistogramChart", "HistogramChart", {
    binEdges: [0, 1, 2], counts: [4, 10],
    series: [{ label: "No", counts: [3, 7] }, { label: "Yes", counts: [1, 3] }],
  });
  assert.deepEqual(captured.filter((item) => item.name === "Cell").map((item) => item.props.fill), [
    "hsl(var(--chart-neutral))", "hsl(var(--chart-neutral))", "hsl(var(--danger))", "hsl(var(--danger))",
  ]);
});

test("Figure 2 keeps the maximum default bar danger and labels the API baseline", () => {
  const report = JSON.parse(readFileSync(resolve(src, "../.api-samples/mining-report.json"), "utf8"));
  const defaultBy = JSON.parse(readFileSync(resolve(src, "../.api-samples/eda-default-by-PAY_1.json"), "utf8"));
  render("report/DataSections", "DataUnderstandingSection", { report, defaultBy, defaultDimension: "PAY_1" });
  const cells = captured.filter((item) => item.name === "Cell").slice(-defaultBy.length);
  const maximum = defaultBy.findIndex((row) => row.defaultRate === Math.max(...defaultBy.map((item) => item.defaultRate)));
  assert.equal(cells[maximum].props.fill, "hsl(var(--danger))");
  const line = captured.find((item) => item.name === "ReferenceLine");
  assert.equal(line.props.x, report.dataset.defaultRate);
  assert.match(line.props.label.value, /^Portfolio /);
  assert.equal(typeof captured.find((item) => item.name === "LabelList").props.content, "function");
});

test("sequence support maxima retain both semantic series colours", () => {
  render("charts/SequenceSupportChart", "SequenceSupportChart", { patterns: [
    { pattern: "LATE", supportDefault: .5, supportNonDefault: .1, supportRatio: 5 },
    { pattern: "COVERED", supportDefault: .1, supportNonDefault: .4, supportRatio: .25 },
  ] });
  assert.deepEqual(captured.filter((item) => item.name === "Cell").map((item) => item.props.fill), [
    "hsl(var(--danger))", "hsl(var(--danger))", "hsl(var(--chart-neutral))", "hsl(var(--chart-neutral))",
  ]);
  assert.ok(captured.filter((item) => item.name === "LabelList").every((item) => typeof item.props.content === "function"));
});

test("preparation charts label small datasets and highlight only primary series", () => {
  render("report/DataPreparationCharts", "DataPreparationCharts", {
    rewrites: [["EDUCATION", 5], ["MARRIAGE", 12]],
    outliers: [["LIMIT_BAL", { combinedCount: 21 }], ["AGE", { combinedCount: 8 }]],
  });
  assert.deepEqual(captured.filter((item) => item.name === "Cell").map((item) => item.props.fill), [
    "hsl(var(--primary))", "hsl(var(--primary-300))", "hsl(var(--chart-neutral))", "hsl(var(--chart-neutral))",
  ]);
  const labels = captured.filter((item) => item.name === "LabelList");
  assert.equal(labels.length, 2);
  for (const { props } of labels) {
    const html = renderToStaticMarkup(props.content({ x: 10, y: 20, width: 50, height: 20, value: 1200 }));
    assert.match(html, /<rect[^>]*fill="hsl\(var\(--card\)\)"/);
    assert.match(html, /1,200/);
    assert.match(html, /text-anchor="start"/);
  }
});
