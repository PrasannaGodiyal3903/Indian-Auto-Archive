import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";

export async function GET() {
  const dir = path.join(process.cwd(), "src/data/market");
  const readJson = (file: string, fallback: unknown) => {
    const fp = path.join(dir, file);
    if (!fs.existsSync(fp)) return fallback;
    try {
      return JSON.parse(fs.readFileSync(fp, "utf8"));
    } catch {
      return fallback;
    }
  };

  const proposed = readJson("proposed-updates.json", {
    mode: "none",
    lastRunAt: null,
    summary: { totalChecked: 0, reachable: 0, blocked: 0, unreachable: 0 },
    sourceChecks: [],
    proposedUpdates: [],
  });

  const files = [
    "manufacturers.json",
    "vehicles.json",
    "variants.json",
    "prices.json",
    "launches.json",
    "discontinued.json",
    "galleries.json",
    "sources.json",
  ].map((name) => {
    const data = readJson(name, []);
    return {
      name,
      exists: fs.existsSync(path.join(dir, name)),
      count: Array.isArray(data) ? data.length : Object.keys(data as object).length,
    };
  });

  return NextResponse.json({ marketStore: files, proposed });
}
