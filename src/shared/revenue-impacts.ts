import type { AnomalyResult } from "./anomaly.js";

// ── Types ─────────────────────────────────────────────────────────────────────

export interface ImpactEstimate {
  metric:              string;
  status:              "RED" | "AMBER" | "GREEN";
  weeklyRevenueAtRisk: number;
  calculationBasis:    string;
  priority:            number;   // 1 = highest
}

export interface PortfolioSummary {
  totalWeeklyAtRisk:  number;
  items:              ImpactEstimate[];
  commonThemes:       string[];
}

// ── Revenue at risk estimator ─────────────────────────────────────────────────

/**
 * Estimates weekly revenue at risk from a flagged metric.
 *
 * Formula:
 *   revenue_at_risk = baseline_weekly_revenue × |wow_pct / 100|
 *
 * For efficiency issues (ACOS up, not revenue down) we estimate the wasted
 * spend instead:
 *   wasted_spend = total_spend × (current_acos - target_acos) / current_acos
 */
export function estimateRevenueAtRisk(params: {
  anomaly:               AnomalyResult;
  baselineWeeklyRevenue: number;
  totalWeeklySpend?:     number;   // required for efficiency issues
  targetAcos?:           number;   // required for efficiency issues
}): ImpactEstimate {
  const { anomaly, baselineWeeklyRevenue, totalWeeklySpend, targetAcos } = params;

  // Efficiency issue — estimate wasted spend rather than lost revenue
  if (
    anomaly.metric.toLowerCase().includes("acos") &&
    totalWeeklySpend !== undefined &&
    targetAcos !== undefined &&
    anomaly.current > targetAcos
  ) {
    const wastedFraction = (anomaly.current - targetAcos) / anomaly.current;
    const weeklyWaste    = totalWeeklySpend * wastedFraction;
    return {
      metric:              anomaly.metric,
      status:              anomaly.status,
      weeklyRevenueAtRisk: round(weeklyWaste),
      calculationBasis:    `$${round(totalWeeklySpend)} weekly spend × ${(wastedFraction * 100).toFixed(1)}% above target ACOS`,
      priority:            0,   // assigned later by ranker
    };
  }

  // Standard revenue decline
  const wowFraction = anomaly.wowPct !== null ? Math.abs(anomaly.wowPct) / 100 : 0;
  const atRisk      = baselineWeeklyRevenue * wowFraction;

  return {
    metric:              anomaly.metric,
    status:              anomaly.status,
    weeklyRevenueAtRisk: round(atRisk),
    calculationBasis:    `$${round(baselineWeeklyRevenue)} baseline × ${(wowFraction * 100).toFixed(1)}% decline`,
    priority:            0,
  };
}

// ── Priority ranker ───────────────────────────────────────────────────────────

/**
 * Ranks issues by:
 *   1. Status (RED before AMBER before GREEN)
 *   2. Weekly revenue at risk descending
 *
 * Assigns priority 1 = most urgent.
 */
export function rankByImpact(estimates: ImpactEstimate[]): ImpactEstimate[] {
  const statusOrder = { RED: 0, AMBER: 1, GREEN: 2 };

  const ranked = [...estimates].sort((a, b) => {
    const statusDiff = statusOrder[a.status] - statusOrder[b.status];
    if (statusDiff !== 0) return statusDiff;
    return b.weeklyRevenueAtRisk - a.weeklyRevenueAtRisk;
  });

  return ranked.map((item, i) => ({ ...item, priority: i + 1 }));
}

// ── Portfolio summary ─────────────────────────────────────────────────────────

export function buildPortfolioSummary(
  estimates: ImpactEstimate[],
  themeDetectors?: Array<{
    label:   string;
    matches: (item: ImpactEstimate) => boolean;
    minCount: number;
  }>
): PortfolioSummary {
  const ranked = rankByImpact(estimates);
  const total  = ranked.reduce((sum, e) => sum + e.weeklyRevenueAtRisk, 0);

  const themes: string[] = [];
  if (themeDetectors) {
    for (const detector of themeDetectors) {
      const matches = ranked.filter(detector.matches);
      if (matches.length >= detector.minCount) {
        themes.push(
          `${matches.length} issues flagged for ${detector.label} — ${matches.map((m) => m.metric).join(", ")}`
        );
      }
    }
  }

  return {
    totalWeeklyAtRisk: round(total),
    items:             ranked,
    commonThemes:      themes,
  };
}

// ── Formatting helpers ────────────────────────────────────────────────────────

export function formatImpactTable(summary: PortfolioSummary): string {
  const rows = summary.items.map(
    (item) =>
      `${item.priority}. ${item.metric} — $${item.weeklyRevenueAtRisk.toLocaleString()}/week — ${item.status}`
  );

  return [
    "Priority ranking by revenue at risk:",
    ...rows,
    "",
    `Total revenue at risk this week: $${summary.totalWeeklyAtRisk.toLocaleString()}`,
  ].join("\n");
}

// ── Utility ───────────────────────────────────────────────────────────────────

function round(n: number): number {
  return Math.round(n);
}
