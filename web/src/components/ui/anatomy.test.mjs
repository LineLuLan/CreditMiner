import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync, existsSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const React = require("react");
const { renderToStaticMarkup } = require("react-dom/server");
const ts = require("typescript");
const root = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const cache = new Map();
let pathname = "/insights";
function load(file) {
  if (cache.has(file)) return cache.get(file);
  const { outputText } = ts.transpileModule(readFileSync(file, "utf8"), { compilerOptions: {
    module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true,
  } });
  const loaded = { exports: {} };
  const localRequire = (id) => {
    if (id === "next/navigation") return { usePathname: () => pathname };
    if (id === "@/components/layout/MobileNav") return { MobileNav: () => null };
    if (id === "@/components/layout/ThemeToggle") return { ThemeToggle: () => null };
    if (!id.startsWith("@/") && !id.startsWith(".")) return require(id);
    const path = id.startsWith("@/") ? resolve(root, id.slice(2)) : resolve(dirname(file), id);
    const target = [`${path}.ts`, `${path}.tsx`].find(existsSync);
    assert.ok(target, `Cannot resolve ${id}`);
    return load(target);
  };
  new Function("module", "exports", "require", outputText)(loaded, loaded.exports, localRequire);
  cache.set(file, loaded.exports);
  return loaded.exports;
}
const ui = (name) => load(resolve(root, `components/ui/${name}.tsx`));
const render = (Component, props) => renderToStaticMarkup(React.createElement(Component, props));

test("cards have a soft shadow without a hairline and use the compact padding scale", () => {
  const { Card, CardHeader, CardContent, CardFooter } = ui("card");
  const card = render(Card, { children: "Evidence" });
  assert.match(card, /rounded-lg bg-card text-card-foreground shadow-card/);
  assert.doesNotMatch(card, /\bborder\b|\bring\b/);
  assert.match(render(CardHeader, {}), /p-5 pb-2/);
  assert.match(render(CardContent, {}), /p-5 pt-0/);
  assert.match(render(CardFooter, {}), /p-5 pt-0/);
  assert.match(render(ui("metric-mini").MetricMini, { value: "12", label: "Count" }), /p-4/);
});

test("KPI anatomy is content height with the footnote directly after the chip", () => {
  const { KpiCard } = ui("kpi-card");
  for (const variant of ["default", "hero"]) {
    const markup = render(KpiCard, { variant, icon: React.createElement("svg"), label: "Rate", value: "42%", delta: { text: "2x base", tone: "danger" }, footnote: "Source" });
    assert.match(markup, /data-kpi-card=""/);
    assert.match(markup, /self-start[^\"]*gap-2/);
    assert.match(markup, variant === "hero" ? /\bp-6\b/ : /\bp-5\b/);
    assert.doesNotMatch(markup, /h-full|mt-auto|flex-1|sm:p-7/);
    assert.ok(markup.indexOf("Rate") < markup.indexOf("42%"));
    assert.ok(markup.indexOf("42%") < markup.indexOf("2x base"));
    assert.ok(markup.indexOf("2x base") < markup.indexOf("Source"));
  }
});

test("mobile header has no title; nested breadcrumbs live above the page title", () => {
  const { Header } = load(resolve(root, "components/layout/Header.tsx"));
  const { PageHeader } = ui("page-header");
  for (const route of ["/", "/insights", "/clusters", "/rules"]) {
    pathname = route;
    assert.doesNotMatch(render(Header, { title: "Page" }), /aria-label="Breadcrumb"/);
  }
  pathname = "/report/paper";
  assert.match(render(Header, {}), /h-12[^\"]*md:hidden/);
  assert.doesNotMatch(render(Header, {}), /<h1|Breadcrumb/);
  const markup = render(PageHeader, { title: "Paper" });
  assert.match(markup, /aria-label="Breadcrumb"/);
  assert.ok(markup.indexOf("Breadcrumb") < markup.indexOf("<h1"));
  assert.match(markup, /md:inline-flex/);
});

test("compact KPI density is opt-in and preserves chip and footnote sizing", () => {
  const { KpiCard } = ui("kpi-card");
  for (const variant of ["default", "hero"]) {
    const props = { variant, icon: React.createElement("svg"), label: "Rate", value: "42%", delta: { text: "2x base", tone: "danger" }, footnote: "Source" };
    assert.equal(render(KpiCard, props), render(KpiCard, { ...props, density: "default" }));
    const compact = render(KpiCard, { ...props, density: "compact" });
    assert.match(compact, /gap-1\.5 p-4/);
    assert.match(compact, /h-9 w-9/);
    assert.match(compact, /text-\[12px\]/);
    assert.match(compact, /text-\[28px\]/);
    for (const pattern of [/<span[^>]*data-risk-tone[^>]*>.*?<\/span>/, /<div class="text-xs leading-5[^>]*>Source<\/div>/]) {
      assert.equal(compact.match(pattern)?.[0], render(KpiCard, props).match(pattern)?.[0]);
    }
  }
});

test("KPI variants retain legacy hints and show delta direction without relying on colour", () => {
  const { KpiCard } = ui("kpi-card");
  const { KPICard } = load(resolve(root, "components/charts/KPICard.tsx"));
  assert.equal(KPICard, KpiCard);
  const hero = render(KpiCard, { variant: "hero", label: "Rate", value: "42%", delta: { text: "2x base", tone: "neutral" }, info: "Evidence" });
  assert.match(hero, /kpi-hero/);
  assert.match(hero, /bg-hero-foreground\/15/);
  assert.match(hero, /Metric information/);
  assert.match(hero, /2x base/);
  const legacy = render(KPICard, { label: "Count", value: "123", hint: "Source", trend: "down" });
  assert.match(legacy, /Source/);
  assert.match(legacy, /arrow-down-right/);
  assert.doesNotMatch(legacy, /kpi-hero/);
});

test("gauge renders unavailable readings and explains target independently of colour", () => {
  const { Gauge } = ui("gauge");
  assert.match(render(Gauge, { value: null, label: "Defaults" }), /n\/a/);
  const markup = render(Gauge, { value: 61.5, target: 30.5, label: "Defaults", caption: "Client share marker", valueLabel: "61.5%" });
  assert.match(markup, /target 30.5/);
  assert.match(markup, /61.5%/);
  assert.match(markup, /Client share marker/);
  assert.match(markup, /<line/);
});

test("gauge has one visible headline and an independently labelled marker", () => {
  const { Gauge } = ui("gauge");
  const markup = render(Gauge, { value: 60, target: 30, label: "Default concentration", valueLabel: "60%", targetLabel: "30% of clients" });
  assert.match(markup, /aria-label="Default concentration:/);
  assert.doesNotMatch(markup, />Default concentration</);
  assert.equal((markup.match(/60%/g) ?? []).length, 1);
  assert.equal((markup.match(/30% of clients/g) ?? []).length, 1);
});

test("shared metrics, chips and legends keep values and labels together", () => {
  const { MetricMini } = ui("metric-mini");
  assert.match(render(MetricMini, { value: "3.3x base", label: "highest group" }), /kpi-value whitespace-nowrap/);
  assert.match(render(MetricMini, { value: "3.3x base", label: "highest group" }), /Highest group/);
  assert.match(render(ui("soft-chip").SoftChip, { children: "3.3x base" }), /whitespace-nowrap/);
  const legend = render(ui("segmented-bar").LegendGrid, { segments: [{ label: "Non-default", share: 0.75, color: "hsl(var(--primary))" }] });
  assert.match(legend, /auto-fit/);
  assert.match(legend, /<dt[^>]*whitespace-nowrap/);
});

test("KPI labels are sentence case and risk deltas cannot turn green", () => {
  const { KpiCard } = ui("kpi-card");
  const markup = render(KpiCard, { label: "default rate", value: "25%", delta: { text: "2x base", tone: "danger" } });
  assert.match(markup, />Default rate</);
  assert.match(markup, /bg-danger/);
  assert.doesNotMatch(markup, /success/);
});

test("KPI text wraps at word boundaries without splitting numbers", () => {
  const markup = render(ui("kpi-card").KpiCard, { label: "Range", value: "NT$50,000 to NT$240,000" });
  assert.match(markup, /kpi-value[^\"]*min-w-0[^\"]*max-w-full[^\"]*break-normal/);
  assert.doesNotMatch(markup, /break-words|break-all/);
});

test("segmented bar and legend expose exact evidence with a visible missing remainder", () => {
  const { SegmentedBar, LegendGrid } = ui("segmented-bar");
  const segments = [{ label: "Cohort A", share: 0.25, color: "hsl(var(--primary))" }];
  const bar = render(SegmentedBar, { segments });
  assert.match(bar, /Cohort A: 25.0%/);
  assert.match(bar, /width:25%/);
  assert.match(render(LegendGrid, { segments }), /25.0%/);
});

test("single-column persona legend preserves shares and API traits", () => {
  const personas = JSON.parse(readFileSync(resolve(root, "../.api-samples/clusters.json"), "utf8"));
  const segments = personas.map((persona) => ({ label: persona.displayName, share: persona.shareOfClients, description: persona.tagline, color: "currentColor" }));
  const markup = render(ui("segmented-bar").LegendGrid, { segments, columns: 1 });
  assert.match(markup, /grid-cols-1/);
  assert.doesNotMatch(markup, /auto-fit/);
  for (const persona of personas) assert.ok(markup.includes(persona.tagline));
});

test("soft chips have all five semantic tones; outlined controls preserve disabled behavior", () => {
  const { SoftChip } = ui("soft-chip");
  for (const tone of ["primary", "danger", "warning", "neutral", "success"]) {
    assert.match(render(SoftChip, { tone, children: "Evidence" }), /Evidence/);
  }
  const { OutlineIconButton } = ui("button");
  const button = render(OutlineIconButton, { icon: React.createElement("svg"), disabled: true, children: "Expand all" });
  assert.match(button, /disabled=""/);
  assert.ok(button.indexOf("<svg") < button.indexOf("Expand all"));
});

test("outlined disclosure controls preserve native summary semantics and icon", () => {
  const { OutlineIconButton } = ui("button");
  const markup = render(OutlineIconButton, {
    asChild: true, icon: React.createElement("svg", { "aria-hidden": true }),
    children: React.createElement("summary", null, "Evidence"),
  });
  assert.match(markup, /^<summary[^>]*class="[^"]*border-input/);
  assert.match(markup, /<svg aria-hidden="true"><\/svg>Evidence<\/summary>$/);
  assert.doesNotMatch(markup, /<button|asChild=/);
});
