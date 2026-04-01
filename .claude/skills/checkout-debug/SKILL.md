---
name: checkout-debug
description: Diagnose Shopify checkout drop-off. Use when checkout completion 
  rate is flagged or when investigating why sessions reached checkout but did 
  not purchase. Triggers on: "checkout dropped", "payment issue", "checkout 
  errors", "gateway", "new vs returning".
allowed-tools: Read, Bash
---

# Checkout debug

Read data/shopify/checkout_errors.csv and data/shopify/orders.csv.
If either file is missing, stop and say which file is needed.

## Step 1 — Error volume
Read checkout_errors.csv.
Filter to last 7 days.
Group by error_type, sum count.
Group by gateway, sum count.
Calculate: error rate = total errors / total checkout_initiated 
(get checkout_initiated from funnel_events.csv).

Flag if error rate exceeds 2% of checkouts.

Present as:

| Error type | Count | % of errors |
|------------|-------|-------------|

| Gateway | Count | % of errors |
|---------|-------|-------------|

## Step 2 — New vs returning split
Read orders.csv.
Filter to last 7 days vs prior 7 days.
Calculate CVR for new and returning separately:
- new_cvr = purchases where customer_type = "new" / sessions (estimated 60/40 
  split if not available)
- returning_cvr = purchases where customer_type = "returning" / sessions

If new CVR dropped but returning is stable:
→ Likely a top-of-funnel trust or friction issue (new visitors less committed)

If returning CVR dropped but new is stable:
→ Likely a product, price, or account issue (loyal customers pushing back)

If both dropped:
→ Likely a technical or UX issue affecting everyone

## Step 3 — Device split
Filter orders.csv by device.
Calculate CVR by device for last 7d vs prior 7d.
Flag if mobile CVR dropped > 15% WoW while desktop was stable.
Mobile-specific drop = layout/UX issue on checkout form.

## Output
Checkout diagnosis:
- Error rate: [x]% of checkouts — [flagged / normal]
- Top error: [error_type] via [gateway] — [count] occurrences
- Customer type: [new vs returning finding]
- Device: [mobile vs desktop finding]
- Most likely cause: [one sentence]
- Recommended action: [specific, not generic]
