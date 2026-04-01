# Thresholds

These are the flag conditions applied by anomaly-detect across all three agents.
Do not change these per-agent. If a threshold needs to be adjusted for a 
specific store or account, override in CLAUDE.local.md.

## Week over week (WoW)
Primary trigger for all metrics.
Flag if absolute WoW change exceeds:

| Metric                    | Threshold |
|---------------------------|-----------|
| Sessions                  | ±10%      |
| PDP view rate             | ±10%      |
| ATC rate                  | ±10%      |
| Cart-to-checkout rate     | ±10%      |
| Checkout completion rate  | ±10%      |
| Overall CVR               | ±10%      |
| AOV                       | ±10%      |
| Revenue                   | ±15%      |
| SKU revenue (Amazon)      | ±15%      |
| ACOS                      | +5pp      |
| CVR / unit session %      | -2pp      |
| BSR rank                  | ±20%      |
| Buy Box %                 | < 95%     |
| Inventory days of cover   | < 7 days  |
| Creative CVR              | -20% vs placement avg |
| Creative bounce rate      | +15% vs placement avg |
| Creative CTR              | -25% vs placement avg |
| Checkout error rate       | > 2% of checkouts     |

## Rolling standard deviation
Secondary trigger. Applied where 14+ days of data are available.
Flag if current value is more than 1.5 standard deviations from 30-day 
rolling mean.

Applies to: sessions, CVR, ATC rate, revenue, ACOS.
Does not apply to: inventory, Buy Box %, error rate (too volatile for rolling avg).

## Consecutive trend
Tertiary trigger. Applied to daily data only.
Flag if a metric declines or rises consistently for 3 or more consecutive days.

Applies to: sessions, CVR, ATC rate, revenue, BSR rank.

## Priority classification
After flagging, classify each issue:

RED — any of:
- Revenue decline > 25% WoW
- Checkout error rate > 5%
- Inventory days of cover < 3
- Buy Box % < 80%
- CVR decline > 5pp

AMBER — any of:
- Revenue decline 15-25% WoW
- Any metric breaching WoW threshold but not RED criteria
- 3-day consecutive trend on any metric
- Checkout error rate 2-5%

GREEN — within all thresholds. No action required.

## Rules
- Apply WoW test first. Only run rolling stddev and trend tests on flagged metrics.
- If a metric is missing entirely from the data file, do not flag it — note 
  it as unavailable.
- If the prior period has zero value (division by zero), skip WoW test for 
  that metric and note it.
- Never lower a threshold to generate more findings. If nothing is flagged, 
  say so.
