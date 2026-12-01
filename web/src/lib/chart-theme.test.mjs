import assert from "node:assert/strict";
import test from "node:test";
import { modelColor, variantStroke, modelPoint } from "./chart-theme.ts";

test("runtime points and their legend preserve area, variant outlines and the best ring", () => {
  const point = modelPoint({ cx: 12, cy: 12, size: Math.PI * 9, payload: { algo: "RANDOMFOREST", variant: "cost", bestLabel: "Best" } });
  const [area, variant, best] = point.props.children;
  assert.equal(area.props.r, 3);
  assert.equal(area.props.fill, modelColor("RANDOMFOREST"));
  assert.equal(variant.props.strokeDasharray, "2 3");
  assert.equal(variant.props.fill, "none");
  assert.equal(best.props.stroke, "hsl(var(--foreground))");
  assert.ok(best.props.r > variant.props.r);
});

test("model hue is fixed across order, aliases and variant; dash identifies variant", () => {
  for (const [algorithm, token] of [["DECISIONTREE", 1], ["J48", 1], ["Random forest", 2], ["RANDOMFOREST", 2], ["NAIVEBAYES", 3], ["LOGISTIC", 4]]) {
    assert.equal(modelColor(algorithm), `hsl(var(--chart-${token}))`);
  }
  assert.equal(modelColor("unknown"), "hsl(var(--chart-5))");
  assert.equal(variantStroke("baseline"), "");
  assert.equal(variantStroke("SMOTE"), "6 3");
  assert.equal(variantStroke("cost"), "2 3");
});
import { CHART_SEMANTIC, CLUSTER_COLORS, clusterColor, personaColor, personaIdentityColor, BAR_RADIUS, HORIZONTAL_BAR_RADIUS, valueLabelProps, valueLabelContent, baselineLabelContent, portfolioBaselineLabel, highlightTint, funnelArea, CHART_GRID_PROPS } from "./chart-theme.ts";

test("semantic chart tokens have a single canonical meaning", () => {
  assert.deepEqual(CHART_SEMANTIC, {
    danger: "hsl(var(--danger))",
    warning: "hsl(var(--warning))",
    success: "hsl(var(--success))",
    neutral: "hsl(var(--chart-neutral))",
    neutral2: "hsl(var(--chart-neutral-2))",
    baseline: "hsl(var(--chart-baseline))",
    primary: "hsl(var(--primary))",
  });
  assert.deepEqual(CLUSTER_COLORS, [CHART_SEMANTIC.primary, "hsl(var(--primary-300))", "hsl(var(--primary-200))", CHART_SEMANTIC.neutral]);
});

test("wave 8 chart anatomy shares labels, highlights and a noninteractive area", () => {
  assert.deepEqual(BAR_RADIUS, [6, 6, 0, 0]);
  assert.deepEqual(HORIZONTAL_BAR_RADIUS, [0, 6, 6, 0]);
  assert.equal(valueLabelProps().position, "top");
  assert.equal(valueLabelProps(true).position, "right");
  assert.equal(valueLabelProps().fontSize, 12);
  assert.equal(highlightTint(CHART_SEMANTIC.primary), "hsl(var(--primary-300))");
  assert.equal(highlightTint(CHART_SEMANTIC.danger), CHART_SEMANTIC.danger);
  assert.equal(highlightTint(CHART_SEMANTIC.neutral), CHART_SEMANTIC.neutral);
  assert.equal(highlightTint(CHART_SEMANTIC.warning), CHART_SEMANTIC.warning);
  const area = funnelArea({ dataKey: "rate" });
  assert.equal(area.props.dataKey, "rate");
  assert.equal(area.props.fill, "hsl(var(--primary-100))");
  assert.equal(area.props.stroke, "none");
  assert.equal(area.props.tooltipType, "none");
  assert.equal(CHART_GRID_PROPS.vertical, false);
});

test("bar labels shield formatted text from chart lines in both orientations", () => {
  for (const horizontal of [true, false]) {
    const render = valueLabelContent({ horizontal, formatter: (value) => `${value}%` });
    const element = render({ x: 20, y: 40, width: 80, height: 20, value: 25 });
    assert.equal(element.type, "g");
    const [rect, text] = element.props.children;
    assert.equal(rect.type, "rect");
    assert.equal(rect.props.fill, "hsl(var(--card))");
    assert.equal(rect.props.rx, 3);
    assert.equal(text.type, "text");
    assert.equal(text.props.children, "25%");
    assert.equal(text.props.fontSize, 12);
    assert.equal(text.props.fill, "hsl(var(--muted-foreground))");
    assert.ok(horizontal ? rect.props.x > 100 : rect.props.y + rect.props.height < 40);
    assert.equal(render({ x: 0, y: 0, width: 0, height: 0, value: null }), null);
  }
});

test("portfolio baseline owns an API-derived muted label", () => {
  const label = portfolioBaselineLabel(0.25);
  assert.equal(label.value, "Portfolio 25.0%");
  assert.equal(label.position, "top");
  assert.equal(portfolioBaselineLabel(0.25, "vertical").position, "top");
  assert.equal(portfolioBaselineLabel(0.25, "horizontal").position, "insideTopRight");
  assert.equal(label.fontSize, 11);
  assert.equal(label.fill, "hsl(var(--muted-foreground))");
  for (const orientation of ["vertical", "horizontal"]) {
    const label = portfolioBaselineLabel(0.25, orientation);
    const content = label.content;
    const element = content({ viewBox: { x: 20, y: 40, width: 80, height: 0 }, position: label.position });
    assert.equal(element.type, "g");
    assert.equal(element.props.children.length, 2);
    assert.equal(element.props.className.includes("hidden sm:block"), orientation === "horizontal",
      "only horizontal baseline labels hide below sm; dashed ReferenceLines are unaffected");
    const [rect, text] = element.props.children;
    assert.equal(rect.type, "rect");
    assert.equal(rect.props.fill, "hsl(var(--card))");
    assert.equal(rect.props.rx, 3);
    assert.equal(text.type, "text");
    assert.equal(text.props.children, "Portfolio 25.0%");
    assert.equal(text.props.fontSize, 11);
    assert.equal(text.props.fill, "hsl(var(--muted-foreground))");
    assert.equal(rect.props.width, "Portfolio 25.0%".length * 7 + 4);
    assert.ok(orientation === "vertical" ? rect.props.y + rect.props.height < 40 : rect.props.x + rect.props.width <= 100);
  }
  assert.equal(baselineLabelContent("Portfolio 25.0%")({}), null);
});

test("persona risk boundaries preserve four distinct semantic colours", () => {
  assert.equal(personaColor(1.75), CHART_SEMANTIC.danger);
  assert.equal(personaColor(1.749), CHART_SEMANTIC.warning);
  assert.equal(personaColor(1.15), CHART_SEMANTIC.warning);
  assert.equal(personaColor(1.149), CHART_SEMANTIC.neutral);
  assert.equal(personaColor(0.5, true), CHART_SEMANTIC.neutral2);
  assert.equal(personaColor(2, true), CHART_SEMANTIC.danger);
  assert.equal(clusterColor(0.1, 0.22, true), CHART_SEMANTIC.neutral2);
  assert.equal(clusterColor(0.3, 0.22), CHART_SEMANTIC.warning);
  assert.equal(clusterColor(0.3, 0), CHART_SEMANTIC.neutral);
  for (const missing of [undefined, null, NaN, Infinity, -Infinity]) {
    assert.equal(personaColor(missing, true), CHART_SEMANTIC.neutral);
  }
});

test("cluster colours follow observed default rate rather than cluster ID", () => {
  assert.equal(clusterColor(0.4, 0.22), CHART_SEMANTIC.danger);
  assert.equal(clusterColor(0.1, 0.22), CHART_SEMANTIC.neutral);
  assert.equal(clusterColor(0.22, 0.22), CHART_SEMANTIC.neutral);
  assert.equal(clusterColor(0, 0.22), CHART_SEMANTIC.neutral);
  for (const missing of [undefined, null, NaN, Infinity, -Infinity]) {
    assert.equal(clusterColor(missing, 0.22), CHART_SEMANTIC.neutral);
    assert.equal(clusterColor(0.22, missing), CHART_SEMANTIC.neutral);
  }
});

test("persona identity stays distinct without changing risk chip semantics", () => {
  assert.equal(personaIdentityColor("Persistent delayers", 2.9), CHART_SEMANTIC.danger);
  assert.equal(personaIdentityColor("Occasional delayers", 1.7), CHART_SEMANTIC.warning);
  assert.equal(personaIdentityColor("Transactors", 0.5), CHART_SEMANTIC.primary);
  assert.equal(personaIdentityColor("Revolvers, never late", 0.5), CHART_SEMANTIC.neutral);
  assert.equal(personaIdentityColor("Unknown", 2), CHART_SEMANTIC.danger);
  assert.equal(personaIdentityColor(undefined), CHART_SEMANTIC.neutral);
});
