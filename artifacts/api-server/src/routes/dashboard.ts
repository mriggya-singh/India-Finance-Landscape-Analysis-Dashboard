import { Router, type IRouter } from "express";
import { readFileSync } from "fs";
import { resolve } from "path";
import { fileURLToPath } from "url";
import { dirname } from "path";
import { runDataRefresh } from "../lib/data-fetcher.js";

// DATA_DIR: resolve relative to this file's location so it works regardless of cwd.
// In dev:  __filename → .../artifacts/api-server/src/routes/dashboard.ts  → ../../data
// In prod: __filename → .../artifacts/api-server/dist/index.mjs           → ../data
// We detect which level we're at by checking whether the path contains "/dist/".
const _thisFile = fileURLToPath(import.meta.url);
const _thisDir  = dirname(_thisFile);
const DATA_DIR  = _thisDir.includes("/dist")
  ? resolve(_thisDir, "..", "data")        // prod: dist/ → ../data
  : resolve(_thisDir, "..", "..", "data"); // dev: src/routes/ → ../../data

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

router.get("/bank/:slug", (req, res) => {
  const { slug } = req.params;
  const safeSlug = slug.replace(/[^a-z0-9-]/g, "");
  const data = loadJson(`bank_${safeSlug}.json`, null);
  if (!data) {
    res.status(404).json({ error: `Bank profile not found: ${safeSlug}` });
    return;
  }
  res.json(data);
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

export default router;
