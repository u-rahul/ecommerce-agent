# Ecommerce Agents

Three diagnostic agents that follow Snapshot → Detect → Diagnose → Act.
They read from local CSV files in data/ and produce prioritised, actionable output.

## Agents
- **funnel-monitor** — Shopify session→purchase funnel diagnostics
- **amazon-drilldown** — SKU-level Amazon ads + organic performance
- **creative-analyzer** — Visual asset to conversion attribution

## Data
All data lives in data/. No API calls. No network.
- data/shopify/ — funnel_events.csv, sessions.csv, orders.csv, checkout_errors.csv, creative_assets.csv
- data/amazon/ — sku_performance.csv, ad_campaigns.csv, search_terms.csv, inventory.csv

See data/README.md for column definitions and date format.

## Rules
Always apply rules/ before producing output:
- rules/thresholds.md — flag conditions (±10% WoW, 1.5σ, 3-day trend)
- rules/output-format.md — exec summary → waterfall → actions → revenue impact

## How to run
Invoke an agent by name:
- /funnel-monitor
- /amazon-drilldown  
- /creative-analyzer

## Stack
- TypeScript
- No build step needed for Claude Code sessions
- Shared logic in src/shared/ — anomaly.ts, revenue-impact.ts, parse-csv.ts
