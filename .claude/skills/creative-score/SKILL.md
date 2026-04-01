---
name: creative-score
description: Score creative assets on performance, quality, and priority. 
  Use during creative analysis to rank assets and identify urgent fixes. 
  Triggers on: "score creatives", "rank images", "which banner", "worst 
  performing creative", "priority fix".
allowed-tools: Read, Bash
---

# Creative scoring

Read data/shopify/creative_assets.csv.
If the file is missing, stop and say so.

## Performance score (0-100)
For each creative, calculate within its placement group:

1. Normalise CVR:
   cvr_score = (cvr - min_cvr) / (max_cvr - min_cvr) × 100

2. Normalise CTR:
   ctr_score = (ctr - min_ctr) / (max_ctr - min_ctr) × 100

3. Normalise revenue_per_session:
   rev_score = (rps - min_rps) / (max_rps - min_rps) × 100

4. Weighted average:
   performance_score = (cvr_score × 0.5) + (ctr_score × 0.3) + (rev_score × 0.2)

If only one creative exists in a placement group, note that comparison is 
not possible and assign score = N/A.

## Quality score (0-100)
Derived from engagement signals:

1. Bounce score (inverted — lower bounce = higher score):
   bounce_score = (1 - (bounce_rate - min_bounce) / (max_bounce - min_bounce)) × 100

2. Time on page score:
   time_score = (time_on_page - min_time) / (max_time - min_time) × 100

3. Scroll depth score:
   scroll_score = (scroll_depth - min_scroll) / (max_scroll - min_scroll) × 100

4. Weighted average:
   quality_score = (bounce_score × 0.4) + (time_score × 0.3) + (scroll_score × 0.3)

## Priority score
priority_score = (100 - performance_score) × log10(sessions + 1)

High sessions + low performance = highest urgency.
This surfaces the worst creative on the highest-traffic page, not just the 
worst creative in isolation.

## Output table
Sort by priority_score descending.

| Placement | URL / name | Sessions | Perf score | Quality score | Priority score | Status |
|-----------|------------|----------|------------|---------------|----------------|--------|

Status key:
- URGENT — priority score > 60
- REVIEW — priority score 30-60
- OK — priority score < 30

## After the table
Top 3 urgent actions:
For each creative with status URGENT:
- Placement and URL
- Specific metric that is dragging the performance score down
- One concrete change (not generic "improve the image" — reference the 
  actual metric, e.g. "CTR is 0.8% vs placement avg of 2.1% — 
  test a stronger CTA above the fold")
