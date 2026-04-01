---
name: root-cause
description: Drill down from a flagged metric to its root cause using a 
  structured causal tree. Use after anomaly-detect has flagged something. 
  Triggers on: "why did X drop", "what caused", "diagnose", "investigate", 
  "drill down".
allowed-tools: Read, Bash
---

# Root cause drill-down

You receive a flagged metric. Work through the causal tree below.
Stop at the level where you find a specific, evidenced cause.
Do not speculate beyond what the data shows.

## Causal tree

Level 1 — Is it a TRAFFIC problem?
→ Are sessions or impressions down WoW?
→ If yes: go to Level 1a. If no: go to Level 2.

Level 1a — Which traffic source?
→ Break by source/medium (Shopify) or paid vs organic (Amazon)
→ Identify the single largest contributing decline in absolute terms
→ State: "[source] dropped [n] sessions / [n] impressions, accounting for 
   [x]% of total decline"
→ Stop here if traffic explains the full metric drop. Otherwise continue.

Level 2 — Is it a CTR problem?
→ Are impressions stable but clicks or PDP views down?
→ If yes: flag as CTR issue. Note: price change, badge loss, image issue.
→ If no: go to Level 3.

Level 3 — Is it a CONVERSION problem?
→ Are clicks / sessions stable but CVR down?
→ If yes: check in order —
   1. Inventory / stock (days of cover < 7, out of stock SKUs)
   2. Buy Box loss (Amazon) or checkout errors (Shopify)
   3. Price vs prior period
   4. New vs returning customer mix shift
→ State which of these is evidenced by the data.
→ If no: go to Level 4.

Level 4 — Is it an EFFICIENCY problem?
→ Is revenue stable but ACOS / CAC up?
→ If yes: the spend is inefficient, not the funnel.
   → Point to negative-harvest skill for Amazon.
   → For Shopify, check spend by source in sessions.csv.

## Output format per flagged metric
Root cause: [Level found] — [specific cause]
Evidence: [exact numbers from the data that prove it]
Confidence: High / Medium / Low
Low confidence note: [what additional data would confirm it]
