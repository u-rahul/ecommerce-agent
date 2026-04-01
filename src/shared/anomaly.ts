// ── Types ─────────────────────────────────────────────────────────────────────

export interface AnomalyResult {
  metric:        string;
  current:       number;
  prior:         number;
  wowPct:        number | null;     // null if prior = 0
  stdDevsFromMean: number | null;   // null if insufficient data
  trendDays:     number | null;     // null if < 3 consecutive days
  flagged:       boolean;
  triggers:      string[];          // which tests fired
  status:        "RED" | "AMBER" | "GREEN";
}

export interface WoWThreshold {
  metric: string;
  pct?:   number;   // percentage change e.g. 10 = ±10%
  pp?:    number;   // absolute percentage point change e.g. 5 = +5pp
  above?: number;   // flag if value exceeds this absolute level
  below?: number;   // flag if value falls below this absolute level
  direction?: "increase" | "decrease" | "both";  // default: both
}

// ── Week over week ────────────────────────────────────────────────────────────

export function wowChange(current: number, prior: number): number | null {
  if (prior === 0) return null;
  return ((current - prior) / prior) * 100;
}

export function flagWoW(
  current: number,
  prior: number,
  threshold: WoWThreshold
): { flagged: boolean; trigger: string | null } {
  const change = wowChange(current, prior);

  if (change === null) {
    return { flagged: false, trigger: null };
  }

  // Absolute level threshold (e.g. buy_box_pct < 95)
  if (threshold.below !== undefined && current < threshold.below) {
    return {
      flagged: true,
      trigger: `${threshold.metric} = ${current.toFixed(1)} below threshold ${threshold.below}`,
    };
  }

  if (threshold.above !== undefined && current > threshold.above) {
    return {
      flagged: true,
      trigger: `${threshold.metric} = ${current.toFixed(1)} above threshold ${threshold.above}`,
    };
  }

  // Percentage point change (for rates like ACOS, CVR)
  if (threshold.pp !== undefined) {
    const ppChange = current - prior;
    const dir = threshold.direction ?? "both";
    if (
      (dir === "both"     && Math.abs(ppChange) > threshold.pp) ||
      (dir === "increase" && ppChange >  threshold.pp) ||
      (dir === "decrease" && ppChange < -threshold.pp)
    ) {
      return {
        flagged: true,
        trigger: `${threshold.metric} changed ${ppChange > 0 ? "+" : ""}${ppChange.toFixed(1)}pp (threshold ±${threshold.pp}pp)`,
      };
    }
  }

  // Percentage change (for counts like sessions, revenue)
  if (threshold.pct !== undefined) {
    const dir = threshold.direction ?? "both";
    if (
      (dir === "both"     && Math.abs(change) > threshold.pct) ||
      (dir === "increase" && change >  threshold.pct) ||
      (dir === "decrease" && change < -threshold.pct)
    ) {
      return {
        flagged: true,
        trigger: `${threshold.metric} changed ${change > 0 ? "+" : ""}${change.toFixed(1)}% WoW (threshold ±${threshold.pct}%)`,
      };
    }
  }

  return { flagged: false, trigger: null };
}

// ── Rolling standard deviation ────────────────────────────────────────────────

export function rollingStats(values: number[]): { mean: number; stdDev: number } {
  const mean = values.reduce((a, b) => a + b, 0) / values.length;
  const variance = values.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / values.length;
  return { mean, stdDev: Math.sqrt(variance) };
}

export function stdDevsFromMean(value: number, history: number[]): number | null {
  if (history.length < 14) return null;
  const window = history.slice(-30);
  const { mean, stdDev } = rollingStats(window);
  if (stdDev === 0) return null;
  return (value - mean) / stdDev;
}

export function flagStdDev(
  value: number,
  history: number[],
  threshold = 1.5
): { flagged: boolean; trigger: string | null; stdDevs: number | null } {
  const stdDevs = stdDevsFromMean(value, history);
  if (stdDevs === null) {
    return { flagged: false, trigger: null, stdDevs: null };
  }
  if (Math.abs(stdDevs) > threshold) {
    return {
      flagged: true,
      trigger: `${stdDevs.toFixed(2)} std devs from 30-day mean (threshold ±${threshold})`,
      stdDevs,
    };
  }
  return { flagged: false, trigger: null, stdDevs };
}

// ── Consecutive trend ─────────────────────────────────────────────────────────

export function consecutiveTrend(values: number[]): {
  days: number;
  direction: "decline" | "rise" | "none";
} {
  if (values.length < 2) return { days: 0, direction: "none" };

  let declineStreak = 1;
  let riseStreak    = 1;

  for (let i = values.length - 1; i > 0; i--) {
    if (values[i] < values[i - 1]) {
      declineStreak++;
      riseStreak = 1;
    } else if (values[i] > values[i - 1]) {
      riseStreak++;
      declineStreak = 1;
    } else {
      break;
    }
  }

  if (declineStreak >= 3) return { days: declineStreak, direction: "decline" };
  if (riseStreak    >= 3) return { days: riseStreak,    direction: "rise"    };
  return { days: 0, direction: "none" };
}

export function flagTrend(
  values: number[],
  metricName: string,
  minDays = 3
): { flagged: boolean; trigger: string | null; trendDays: number | null } {
  const { days, direction } = consecutiveTrend(values);
  if (days >= minDays && direction !== "none") {
    return {
      flagged: true,
      trigger: `${metricName} in ${direction} for ${days} consecutive days`,
      trendDays: days,
    };
  }
  return { flagged: false, trigger: null, trendDays: null };
}

// ── Combined anomaly check ────────────────────────────────────────────────────

export function checkAnomaly(params: {
  metric:    string;
  current:   number;
  prior:     number;
  history?:  number[];   // 30 days of daily values oldest→newest
  dailySeries?: number[]; // last 7 daily values oldest→newest
  threshold: WoWThreshold;
  redCriteria?: (current: number, prior: number, wowPct: number | null) => boolean;
}): AnomalyResult {
  const { metric, current, prior, history, dailySeries, threshold, redCriteria } = params;
  const triggers: string[] = [];

  // Test 1 — WoW
  const wow = flagWoW(current, prior, threshold);
  if (wow.flagged && wow.trigger) triggers.push(wow.trigger);

  // Test 2 — Rolling stddev (only if WoW flagged, per rules/thresholds.md)
  let stdDevs: number | null = null;
  if (wow.flagged && history) {
    const sd = flagStdDev(current, history);
    stdDevs = sd.stdDevs;
    if (sd.flagged && sd.trigger) triggers.push(sd.trigger);
  }

  // Test 3 — Consecutive trend
  let trendDays: number | null = null;
  if (dailySeries) {
    const tr = flagTrend(dailySeries, metric);
    trendDays = tr.trendDays;
    if (tr.flagged && tr.trigger) triggers.push(tr.trigger);
  }

  const flagged = triggers.length > 0;
  const wowPct  = wowChange(current, prior);

  // Status classification
  let status: "RED" | "AMBER" | "GREEN" = "GREEN";
  if (flagged) {
    status = redCriteria?.(current, prior, wowPct) ? "RED" : "AMBER";
  }

  return { metric, current, prior, wowPct, stdDevsFromMean: stdDevs, trendDays, flagged, triggers, status };
}
