---
name: anomaly-detect
description: Detect anomalies in any metric column. Use when comparing current 
  vs prior period, checking WoW change, identifying declining trends, or 
  flagging metrics outside normal range. Triggers on: "flag", "detect", 
  "anomaly", "what dropped", "what changed".
allowed-tools: Read, Bash
---

# Anomaly detection

Given a set of metric values, apply these three tests in order.
Flag a metric if it fails ANY one of the three.

## Test 1 — Week over week change
Calculate: (current_7d - prior_7d) / prior_7d × 100
Flag if absolute change exceeds ±10%.

## Test 2 — Rolling standard deviation
Calculate the 30-day rolling average and standard deviation for the metric.
Flag if current value is more than 1.5 standard deviations from the rolling mean.
If fewer than 14 days of data are available, skip this test and note it.

## Test 3 — Consecutive trend
Check the last 7 daily values.
Flag if there is a consistent decline or incline for 3 or more consecutive days.

## Output
Return a flag table:

| Metric | Current | Prior | WoW % | Std devs from mean | Trend | Flagged |
|--------|---------|-------|--------|-------------------|-------|---------|

For each flagged metric, one line:
FLAGGED: [metric name] — [which test triggered] — [magnitude]

If nothing is flagged:
NOT FLAGGED: [metric name] — within normal range

## Rules
- Never flag a metric that only fails because of a data gap or missing value
- If WoW change is large but rolling average confirms it is seasonal, note it 
  but do not flag
- Always show the calculation, not just the conclusion
