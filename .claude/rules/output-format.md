# Output format

All three agents follow this exact structure for their final output.
Do not add sections. Do not remove sections. Do not reorder.

## 1 — Executive summary
Exactly 3 lines.
Line 1: What is healthy (metrics within range).
Line 2: What is not (flagged metrics, one sentence).
Line 3: The single most important action right now.

Example:
> Sessions, AOV, and checkout completion are within normal range.
> ATC rate dropped 18% WoW driven by 3 out-of-stock SKUs accounting for 
> 31% of PDP traffic.
> Restock or redirect traffic from those SKUs before the weekend.

## 2 — Metric waterfall
A single table covering every metric in the snapshot.
Flagged rows marked with ⚠.

| Metric | Current | Prior | Change | Status |
|--------|---------|-------|--------|--------|
| Sessions | 12,400 | 13,800 | -10.1% | ⚠ |
| PDP view rate | 68% | 67% | +1.5% | ✓ |
| ATC rate | 8.2% | 10.0% | -18.0% | ⚠ |
| ... | | | | |

Rules for the waterfall:
- Show every metric from Step 1, not just flagged ones
- Use percentage points (pp) for rate changes, % for count changes
- Round all rates to 1 decimal place
- Round revenue and spend to nearest whole dollar
- Current and prior columns must show the same unit (both % or both count)

## 3 — Issue cards
One card per flagged metric. Ordered by revenue impact descending.
Do not combine two issues into one card.

Format:

---
Issue: [metric name]
Status: RED / AMBER
Drop: [magnitude — e.g. "-18pp WoW" or "-$4,200 vs prior week"]
Root cause: [one specific sentence. Not "traffic may have dropped". 
            "Paid search sessions fell 34% after CPCs rose from $1.20 
            to $1.89 on Thursday."]
Evidence: [the exact numbers — file, column, values]

Action — Immediate: [do today, specific]
Action — This week: [short-term fix]
Action — This month: [structural fix]

Revenue at risk: $[x] per week if unaddressed
---

Rules for issue cards:
- Root cause must be specific. If you cannot be specific, write 
  "Root cause unclear — [what data is missing to confirm]"
- Evidence must reference the actual data file and column
- Revenue at risk = estimated weekly revenue × decline rate
- Immediate action must be something that can be done without 
  engineering (copy change, bid adjustment, restock order, etc.)
  unless the issue is technical, in which case say so explicitly

## 4 — Priority ranking
A single ranked list after all issue cards.

Priority ranking by revenue at risk:
1. [Issue name] — $[x]/week — RED
2. [Issue name] — $[x]/week — AMBER
3. ...

Total revenue at risk this week: $[x]

## 5 — Common themes (optional)
Only include if 2 or more issues share a root cause pattern.
One sentence per theme.

Example:
> 3 SKUs flagged for inventory — consider raising reorder threshold 
> from 7 to 14 days of cover.
> 2 placements flagged for mobile CVR — audit checkout form on 375px viewport.

## Tone rules
- No hedging. "ATC dropped because of X" not "ATC may have dropped due to X"
- No generic advice. Every action must be specific to the data found
- No preamble. Start with the executive summary, nothing before it
- Numbers always before words. "$4,200 revenue at risk" not 
  "significant revenue at risk of around four thousand dollars"
- If data is insufficient to draw a conclusion, say exactly what is 
  missing. Do not fill the gap with assumptions

