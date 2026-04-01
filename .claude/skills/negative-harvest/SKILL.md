---
name: negative-harvest
description: Find Amazon search terms that are spending without converting. 
  Use during Amazon efficiency diagnosis or when ACOS is elevated. Triggers 
  on: "wasted spend", "negative keywords", "search terms bleeding", 
  "irrelevant terms", "auto campaign waste".
allowed-tools: Read, Bash
---

# Negative keyword harvest

Read data/amazon/search_terms.csv and data/amazon/ad_campaigns.csv.
If either file is missing, stop and say which file is needed.

## Step 1 — Zero-order terms
Read search_terms.csv.
Filter rows where: orders = 0 AND spend > 0.
Sort by spend descending.
These are your confirmed waste terms — spending, never converting.

Calculate: total wasted spend = sum of spend where orders = 0.
Calculate: wasted spend as % of total spend.

Present top 20 by spend:

| Search term | Spend | Clicks | Orders | ACOS |
|-------------|-------|--------|--------|------|
| ...         | $x    | n      | 0      | ∞    |

## Step 2 — High ACOS terms
From search_terms.csv, filter rows where:
- orders > 0 (converting, but inefficiently)
- acos > 2 × target ACOS

Target ACOS = average ACOS of top 5 SKUs by revenue from sku_performance.csv.

Present as separate table — these need bid reduction, not negation.

| Search term | Spend | Orders | ACOS | Target ACOS | Action |
|-------------|-------|--------|------|-------------|--------|

## Step 3 — Auto campaign audit
Read ad_campaigns.csv.
Filter where campaign_type = "auto".
For each auto campaign, calculate ACOS.
Flag any auto campaign where ACOS > 2 × target ACOS.

Auto campaigns bleeding into irrelevant terms are the most common source of 
efficiency loss. Flag the campaign name and estimated weekly waste.

## Step 4 — Branded term check
From search_terms.csv, identify any search_term that contains the brand name 
(Claude will infer brand name from sku_name in sku_performance.csv).
If branded terms are in Sponsored Product campaigns, flag them — branded 
traffic often converts organically and paid bidding on it inflates ACOS.

## Output
Negative harvest summary:
- Total wasted spend (zero-order terms): $[x] ([y]% of total spend)
- Recommended negatives: [count] terms — add to exact negative list today
- High ACOS terms: [count] terms — reduce bids by [x]% this week
- Auto campaigns flagged: [count] — review search term report and add negatives
- Branded term waste: $[x] — consider pausing if organic rank is strong

Full term lists above. Export and action in Ads console.
