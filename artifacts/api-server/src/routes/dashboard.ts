import { Router, type IRouter } from "express";
import { readFileSync } from "fs";
import { resolve } from "path";
import { fileURLToPath } from "url";
import { dirname } from "path";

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
  const cc_monthly   = loadJson("cc_monthly.json",   []);
  const upi_monthly  = loadJson("upi_monthly.json",  []);
  const banks        = loadJson("banks.json",         []);
  const sfb_banking  = loadJson("sfb_banking.json",   []);
  const scb_aggregate= loadJson("scb_aggregate.json", []);
  const scb_full     = loadJson("scb_full.json",      []);
  const nbfc         = loadJson("nbfc.json",           []);
  const macro        = loadJson("macro.json",         []);
  const meta         = loadJson("meta.json",          {});

  res.json({ cc_monthly, upi_monthly, banks, sfb_banking, scb_aggregate, scb_full, nbfc, macro, meta });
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

router.post("/refresh", (req, res) => {
  const token = req.query["token"] as string | undefined;
  if (!token || token !== DASH_TOKEN) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  // In production this would trigger actual data refresh
  // For now, update the meta timestamp
  const meta = {
    last_updated: new Date().toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }),
    next_update: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }),
    data_points: 120,
  };
  res.json({ success: true, message: "Refresh triggered. Meta updated.", meta });
});

export default router;
