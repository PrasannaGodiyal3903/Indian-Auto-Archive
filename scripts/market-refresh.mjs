/**
 * Automated Indian Auto Archive Market Refresh Pipeline (Phase 8).
 * Checks configured Tier-1/Tier-2 automotive sources and writes proposed updates
 * to src/data/market/proposed-updates.json WITHOUT overwriting verified records.
 *
 * Usage:
 *   node scripts/market-refresh.mjs --mode=daily
 *   node scripts/market-refresh.mjs --mode=weekly
 *   node scripts/market-refresh.mjs --mode=monthly
 */
import fs from "fs";
import path from "path";

const modeArg = process.argv.find((a) => a.startsWith("--mode="));
const mode = modeArg ? modeArg.split("=")[1] : "daily";
const now = new Date().toISOString();

const MARKET_DIR = path.join(process.cwd(), "src/data/market");
fs.mkdirSync(MARKET_DIR, { recursive: true });

const SOURCES_TO_CHECK = [
  { id: "honda-in", tier: 1, name: "Honda Cars India", url: "https://www.hondacarindia.com/", scope: "catalog" },
  { id: "mahindra-in", tier: 1, name: "Mahindra Auto", url: "https://auto.mahindra.com/", scope: "catalog" },
  { id: "tata-in", tier: 1, name: "Tata Motors Passenger Vehicles", url: "https://cars.tatamotors.com/", scope: "catalog" },
  { id: "maruti-in", tier: 1, name: "Maruti Suzuki India", url: "https://www.marutisuzuki.com/", scope: "catalog" },
  { id: "vinfast-in", tier: 1, name: "VinFast India", url: "https://vinfastauto.in/", scope: "catalog" },
  { id: "hyundai-in", tier: 1, name: "Hyundai Motor India", url: "https://www.hyundai.com/in/en/find-a-car", scope: "catalog" },
  { id: "kia-in", tier: 1, name: "Kia India", url: "https://www.kia.com/in/", scope: "catalog" },
  { id: "mg-in", tier: 1, name: "JSW MG Motor India", url: "https://www.mgmotor.co.in/", scope: "catalog" },
  { id: "autocar-rss", tier: 2, name: "Autocar India", url: "https://www.autocarindia.com/car-news", scope: "launches" },
  { id: "carwale-in", tier: 2, name: "CarWale", url: "https://www.carwale.com/new-cars/", scope: "prices" },
  { id: "cardekho-in", tier: 2, name: "CarDekho", url: "https://www.cardekho.com/upcomingcars", scope: "launches" },
  { id: "v3cars-in", tier: 2, name: "V3Cars", url: "https://www.v3cars.com/", scope: "launches" },
];

async function probeSource(src) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12000);
  try {
    const res = await fetch(src.url, {
      method: "GET",
      redirect: "follow",
      signal: controller.signal,
      headers: {
        "User-Agent": "IndianAutoArchive-RefreshBot/1.0 (https://github.com/indian-auto-archive)",
      },
    });
    const text = await res.text();
    const wafBlocked =
      res.status === 403 ||
      res.status === 429 ||
      /access denied|captcha|cloudflare|bot protection/i.test(text.slice(0, 5000));
    return {
      ...src,
      checkedAt: now,
      status: wafBlocked ? "blocked" : res.ok ? "reachable" : "error",
      httpStatus: res.status,
      finalUrl: res.url,
      bytes: text.length,
      error: wafBlocked ? "WAF/bot challenge detected — manual/alternate source review required" : null,
    };
  } catch (err) {
    return {
      ...src,
      checkedAt: now,
      status: "unreachable",
      httpStatus: null,
      finalUrl: null,
      bytes: 0,
      error: err?.name === "AbortError" ? "Timeout after 12s" : String(err?.message || err),
    };
  } finally {
    clearTimeout(timeout);
  }
}

async function run() {
  const selected =
    mode === "daily"
      ? SOURCES_TO_CHECK.filter((s) => s.scope === "launches" || s.scope === "prices")
      : SOURCES_TO_CHECK;

  const checks = [];
  for (const src of selected) {
    checks.push(await probeSource(src));
  }

  const reachable = checks.filter((c) => c.status === "reachable").length;
  const blocked = checks.filter((c) => c.status === "blocked").length;
  const unreachable = checks.filter((c) => c.status === "unreachable" || c.status === "error").length;

  const payload = {
    mode,
    lastRunAt: now,
    policy: "Proposed updates only — verified records in src/data/market/ are never overwritten automatically.",
    summary: { totalChecked: checks.length, reachable, blocked, unreachable },
    sourceChecks: checks,
    proposedUpdates: [],
  };

  const outPath = path.join(MARKET_DIR, "proposed-updates.json");
  fs.writeFileSync(outPath, JSON.stringify(payload, null, 2) + "\n");
  console.log(JSON.stringify(payload.summary, null, 2));
}

run();
