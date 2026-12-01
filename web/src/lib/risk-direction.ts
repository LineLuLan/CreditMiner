/**
 * Intent: a risk chip describes default risk, not whether a delta is positive.
 * Status: complete; next: register new features here before colouring deltas.
 * Blockers: none; confidence: direction and baseline boundaries have node tests.
 */
export const RISK_DIRECTION = {
  defaultRate: "higher", avgUtilization: "higher", utilizationSep: "higher",
  billTrend: "higher", longestDelay: "higher", lateMonths: "higher",
  paymentRatio: "lower", creditLimit: "lower", age: "neutral",
} as const;

export type RiskFeature = keyof typeof RISK_DIRECTION;
export type RiskTone = "danger" | "neutral";

export function riskTone(feature: RiskFeature, delta: number | null | undefined): RiskTone {
  if (delta == null || !Number.isFinite(delta)) return "neutral";
  const direction = RISK_DIRECTION[feature];
  return (direction === "higher" && delta > 0) || (direction === "lower" && delta < 0) ? "danger" : "neutral";
}

export function multiplierTone(value: number | null | undefined, defaultOutcome = true): RiskTone {
  return defaultOutcome && value != null ? riskTone("defaultRate", value - 1) : "neutral";
}
