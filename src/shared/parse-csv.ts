import fs from "fs";
import path from "path";

// ── Generic CSV parser ────────────────────────────────────────────────────────

function parseCSV(filePath: string): Record<string, string>[] {
  const abs = path.resolve(filePath);
  if (!fs.existsSync(abs)) {
    throw new Error(`File not found: ${abs}`);
  }

  const raw = fs.readFileSync(abs, "utf-8").trim();
  const lines = raw.split("\n").filter((l) => l.trim() !== "");

  if (lines.length < 2) {
    throw new Error(`File has no data rows: ${abs}`);
  }

  const headers = lines[0].split(",").map((h) => h.trim());

  return lines.slice(1).map((line, i) => {
    const values = line.split(",").map((v) => v.trim());
    if (values.length !== headers.length) {
      throw new Error(
        `Row ${i + 2} has ${values.length} columns, expected ${headers.length}: ${line}`
      );
    }
    return Object.fromEntries(headers.map((h, j) => [h, values[j]]));
  });
}

// ── Typed row interfaces ──────────────────────────────────────────────────────

export interface SessionRow {
  date: string;
  source: string;
  medium: string;
  sessions: number;
}

export interface FunnelEventRow {
  date: string;
  pdp_views: number;
  atc: number;
  checkout_initiated: number;
  purchases: number;
}

export interface OrderRow {
  order_id: string;
  sku: string;
  revenue: number;
  aov: number;
  device: string;
  customer_type: string;
}

export interface CheckoutErrorRow {
  date: string;
  error_type: string;
  gateway: string;
  count: number;
}

export interface CreativeAssetRow {
  url: string;
  placement: string;
  type: string;
  dimensions: string;
  last_modified: string;
  bounce_rate: number;
  time_on_page: number;
  scroll_depth: number;
  ctr: number;
  cvr: number;
  revenue_per_session: number;
  device: string;
  sessions: number;
}

export interface SkuPerformanceRow {
  asin: string;
  sku_name: string;
  revenue: number;
  revenue_prior: number;
  sessions: number;
  sessions_prior: number;
  cvr: number;
  cvr_prior: number;
  buy_box_pct: number;
  bsr: number;
  bsr_prior: number;
  impressions: number;
  clicks: number;
  ctr: number;
  cpc: number;
  spend: number;
  acos: number;
  acos_prior: number;
  inventory_days: number;
}

export interface AdCampaignRow {
  campaign: string;
  ad_group: string;
  asin: string;
  impressions: number;
  clicks: number;
  spend: number;
  orders: number;
  acos: number;
  campaign_type: string;
}

export interface SearchTermRow {
  search_term: string;
  asin: string;
  impressions: number;
  clicks: number;
  spend: number;
  orders: number;
  acos: number;
}

export interface InventoryRow {
  asin: string;
  units_available: number;
  days_of_cover: number;
}

// ── Typed loaders ─────────────────────────────────────────────────────────────

function num(val: string, col: string, row: number): number {
  const n = parseFloat(val);
  if (isNaN(n)) {
    throw new Error(`Expected number in column "${col}" at row ${row}, got "${val}"`);
  }
  return n;
}

export function loadSessions(filePath = "data/shopify/sessions.csv"): SessionRow[] {
  return parseCSV(filePath).map((r, i) => ({
    date:    r.date,
    source:  r.source,
    medium:  r.medium,
    sessions: num(r.sessions, "sessions", i + 2),
  }));
}

export function loadFunnelEvents(filePath = "data/shopify/funnel_events.csv"): FunnelEventRow[] {
  return parseCSV(filePath).map((r, i) => ({
    date:                r.date,
    pdp_views:           num(r.pdp_views,           "pdp_views",           i + 2),
    atc:                 num(r.atc,                 "atc",                 i + 2),
    checkout_initiated:  num(r.checkout_initiated,  "checkout_initiated",  i + 2),
    purchases:           num(r.purchases,           "purchases",           i + 2),
  }));
}

export function loadOrders(filePath = "data/shopify/orders.csv"): OrderRow[] {
  return parseCSV(filePath).map((r, i) => ({
    order_id:      r.order_id,
    sku:           r.sku,
    revenue:       num(r.revenue, "revenue", i + 2),
    aov:           num(r.aov,     "aov",     i + 2),
    device:        r.device,
    customer_type: r.customer_type,
  }));
}

export function loadCheckoutErrors(filePath = "data/shopify/checkout_errors.csv"): CheckoutErrorRow[] {
  return parseCSV(filePath).map((r, i) => ({
    date:       r.date,
    error_type: r.error_type,
    gateway:    r.gateway,
    count:      num(r.count, "count", i + 2),
  }));
}

export function loadCreativeAssets(filePath = "data/shopify/creative_assets.csv"): CreativeAssetRow[] {
  return parseCSV(filePath).map((r, i) => ({
    url:                r.url,
    placement:          r.placement,
    type:               r.type,
    dimensions:         r.dimensions,
    last_modified:      r.last_modified,
    bounce_rate:        num(r.bounce_rate,        "bounce_rate",        i + 2),
    time_on_page:       num(r.time_on_page,       "time_on_page",       i + 2),
    scroll_depth:       num(r.scroll_depth,       "scroll_depth",       i + 2),
    ctr:                num(r.ctr,                "ctr",                i + 2),
    cvr:                num(r.cvr,                "cvr",                i + 2),
    revenue_per_session: num(r.revenue_per_session, "revenue_per_session", i + 2),
    device:             r.device,
    sessions:           num(r.sessions,           "sessions",           i + 2),
  }));
}

export function loadSkuPerformance(filePath = "data/amazon/sku_performance.csv"): SkuPerformanceRow[] {
  return parseCSV(filePath).map((r, i) => ({
    asin:           r.asin,
    sku_name:       r.sku_name,
    revenue:        num(r.revenue,        "revenue",        i + 2),
    revenue_prior:  num(r.revenue_prior,  "revenue_prior",  i + 2),
    sessions:       num(r.sessions,       "sessions",       i + 2),
    sessions_prior: num(r.sessions_prior, "sessions_prior", i + 2),
    cvr:            num(r.cvr,            "cvr",            i + 2),
    cvr_prior:      num(r.cvr_prior,      "cvr_prior",      i + 2),
    buy_box_pct:    num(r.buy_box_pct,    "buy_box_pct",    i + 2),
    bsr:            num(r.bsr,            "bsr",            i + 2),
    bsr_prior:      num(r.bsr_prior,      "bsr_prior",      i + 2),
    impressions:    num(r.impressions,    "impressions",    i + 2),
    clicks:         num(r.clicks,         "clicks",         i + 2),
    ctr:            num(r.ctr,            "ctr",            i + 2),
    cpc:            num(r.cpc,            "cpc",            i + 2),
    spend:          num(r.spend,          "spend",          i + 2),
    acos:           num(r.acos,           "acos",           i + 2),
    acos_prior:     num(r.acos_prior,     "acos_prior",     i + 2),
    inventory_days: num(r.inventory_days, "inventory_days", i + 2),
  }));
}

export function loadAdCampaigns(filePath = "data/amazon/ad_campaigns.csv"): AdCampaignRow[] {
  return parseCSV(filePath).map((r, i) => ({
    campaign:      r.campaign,
    ad_group:      r.ad_group,
    asin:          r.asin,
    impressions:   num(r.impressions, "impressions", i + 2),
    clicks:        num(r.clicks,      "clicks",      i + 2),
    spend:         num(r.spend,       "spend",       i + 2),
    orders:        num(r.orders,      "orders",      i + 2),
    acos:          num(r.acos,        "acos",        i + 2),
    campaign_type: r.campaign_type,
  }));
}

export function loadSearchTerms(filePath = "data/amazon/search_terms.csv"): SearchTermRow[] {
  return parseCSV(filePath).map((r, i) => ({
    search_term: r.search_term,
    asin:        r.asin,
    impressions: num(r.impressions, "impressions", i + 2),
    clicks:      num(r.clicks,      "clicks",      i + 2),
    spend:       num(r.spend,       "spend",       i + 2),
    orders:      num(r.orders,      "orders",      i + 2),
    acos:        num(r.acos,        "acos",        i + 2),
  }));
}

export function loadInventory(filePath = "data/amazon/inventory.csv"): InventoryRow[] {
  return parseCSV(filePath).map((r, i) => ({
    asin:            r.asin,
    units_available: num(r.units_available, "units_available", i + 2),
    days_of_cover:   num(r.days_of_cover,   "days_of_cover",   i + 2),
  }));
}
