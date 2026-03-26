import { Router, type IRouter } from "express";
import { readFileSync } from "fs";
import { resolve } from "path";
import { fileURLToPath } from "url";
import { dirname } from "path";
import { runDataRefresh } from "../lib/data-fetcher.js";
import { fetchAllNews, loadCachedNews } from "../lib/news-fetcher.js";

const _thisFile = fileURLToPath(import.meta.url);
const _thisDir  = dirname(_thisFile);
const DATA_DIR  = _thisDir.includes("/dist")
  ? resolve(_thisDir, "..", "data")
  : resolve(_thisDir, "..", "..", "data");

const DASH_TOKEN = process.env["DASH_TOKEN"] ?? "dev-token";

function loadJson(filename: string, fallback: unknown = null): unknown {
  try {
    const raw = readFileSync(resolve(DATA_DIR, filename), "utf-8");
    return JSON.parse(raw);
  } catch (err) {
    console.error(`[dashboard] Failed to load ${filename} from ${DATA_DIR}:`, (err as Error).message);
    return fallback;
  }
}

const router: IRouter = Router();

router.get("/data", (_req, res) => {
  const cc_monthly      = loadJson("cc_monthly.json",      []);
  const upi_monthly     = loadJson("upi_monthly.json",     []);
  const banks           = loadJson("banks.json",           []);
  const sfb_banking     = loadJson("sfb_banking.json",     []);
  const scb_aggregate   = loadJson("scb_aggregate.json",   []);
  const scb_full        = loadJson("scb_full.json",        []);
  const nbfc            = loadJson("nbfc.json",            []);
  const macro           = loadJson("macro.json",           []);
  const dc_ppi          = loadJson("dc_ppi.json",          {});
  const macro_tailwinds = loadJson("macro_tailwinds.json", {});
  const meta            = loadJson("meta.json",            {});

  res.json({ cc_monthly, upi_monthly, banks, sfb_banking, scb_aggregate, scb_full, nbfc, macro, dc_ppi, macro_tailwinds, meta });
});

// Slug aliases: maps alternate slugs → canonical key in bank_profiles.json
const SLUG_ALIASES: Record<string, string> = {
  "state-bank-of-india": "sbi",
  "bank-of-baroda": "bob",
  "punjab-national-bank": "pnb",
  "union-bank-of-india": "union-bank",
  "kotak-mahindra-bank": "kotak-bank",
  "kotak-mahindra": "kotak-bank",
  "idfc-first-bank": "idfc-first",
  "au-sfb-univ": "au-sfb",
  "au-small-finance-bank-universal-bank": "au-sfb",
  "indusind": "indusind-bank",
  "shriram-transport": "shriram-finance",
  "chola-finance": "cholamandalam",
  "cifc": "cholamandalam",
};

router.get("/bank/:slug", (req, res) => {
  const { slug } = req.params;
  const rawSlug = slug.replace(/[^a-z0-9-]/g, "");
  const safeSlug = SLUG_ALIASES[rawSlug] ?? rawSlug;

  // 1. Try individual file first (e.g. bank_hdfc-bank.json — highly detailed)
  const individual = loadJson(`bank_${safeSlug}.json`, null);
  if (individual) {
    res.json(individual);
    return;
  }

  // 2. Fall back to bank_profiles.json
  const profiles = loadJson("bank_profiles.json", {}) as Record<string, unknown>;
  const profile = profiles[safeSlug];
  if (profile) {
    res.json(profile);
    return;
  }

  res.status(404).json({ error: `Bank profile not found: ${safeSlug}` });
});

// GET /api/news — returns filtered news articles
router.get("/news", (req, res) => {
  const { tag, bank, limit } = req.query as Record<string, string | undefined>;
  const cached = loadCachedNews();

  let articles = cached.articles;

  if (tag && tag !== "All") {
    articles = articles.filter(a => a.category === tag);
  }

  if (bank) {
    const bankName = bank.split("-").map((w: string) => w[0]?.toUpperCase() + w.slice(1)).join(" ");
    articles = articles.filter(a =>
      a.bank_tags.some((t: string) => t.toLowerCase().includes(bank.toLowerCase()) || bankName.toLowerCase().includes(t.toLowerCase()))
    );
    // If fewer than desired, fill with top Regulation or Payments articles
    if (articles.length < 5) {
      const filler = cached.articles
        .filter(a => (a.category === "Regulation" || a.category === "Payments") && !articles.find(x => x.id === a.id))
        .slice(0, 5 - articles.length);
      articles = [...articles, ...filler];
    }
  }

  if (limit) {
    const n = parseInt(limit, 10);
    if (!isNaN(n) && n > 0) articles = articles.slice(0, n);
  }

  res.json({
    articles,
    last_fetched: cached.last_fetched,
    total: articles.length,
  });
});

// GET /trigger-news-update — manual refresh
router.get("/trigger-news-update", async (_req, res) => {
  try {
    console.log("[news] Manual refresh triggered…");
    const result = await fetchAllNews();
    res.json({ status: "ok", fetched: result.total, last_fetched: result.last_fetched });
  } catch (err) {
    console.error("[news] Manual refresh failed:", err);
    res.status(500).json({ status: "error", error: (err as Error).message });
  }
});

router.get("/status", (_req, res) => {
  const meta = loadJson("meta.json") as Record<string, unknown> | null;
  res.json(
    meta ?? {
      last_updated: "Unknown",
      next_update: "Unknown",
      data_points: 0,
    },
  );
});

router.post("/refresh", async (req, res) => {
  const token = req.query["token"] as string | undefined;
  if (!token || token !== DASH_TOKEN) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  try {
    console.log("[dashboard] /api/refresh triggered — fetching live data from NPCI & RBI...");
    const report = await runDataRefresh();

    console.log(
      `[dashboard] Refresh complete: ${report.updates.length} update(s), ` +
      `${report.warnings.length} warning(s), ${report.errors.length} error(s).`,
    );

    res.json({
      success: report.success,
      message: report.success
        ? `Refresh complete. ${report.updates.length} data point(s) updated from official sources.`
        : `Refresh finished with errors. Check the errors array for details.`,
      timestamp: report.timestamp,
      sources: report.sources,
      updates: report.updates,
      warnings: report.warnings,
      errors: report.errors,
    });
  } catch (err) {
    console.error("[dashboard] Refresh failed:", err);
    res.status(500).json({
      success: false,
      message: "Internal error during refresh.",
      error: (err as Error).message,
    });
  }
});

// Seed news on startup (async, non-blocking)
setTimeout(() => {
  const cached = loadCachedNews();
  if (cached.total === 0) {
    console.log("[news] Seeding news.json on startup…");
    fetchAllNews().catch(err => console.error("[news] Seed failed:", err));
  }
  // Schedule 6-hourly refresh
  setInterval(() => {
    console.log("[news] Scheduled 6-hour refresh…");
    fetchAllNews().catch(err => console.error("[news] Scheduled refresh failed:", err));
  }, 6 * 60 * 60 * 1000);
}, 5000);

export default router;
