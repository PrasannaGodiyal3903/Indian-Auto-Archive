import fs from "fs";
import { admin } from "@/lib/autosocial/auth";
import { redirect } from "next/navigation";
import path from "path";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, AlertTriangle, Clock, Database } from "lucide-react";

export const dynamic = "force-dynamic";

function readMarketFile(name: string) {
  const fp = path.join(process.cwd(), "src/data/market", name);
  if (!fs.existsSync(fp)) return null;
  try {
    return JSON.parse(fs.readFileSync(fp, "utf8"));
  } catch {
    return null;
  }
}

export default async function AdminMarketDataPage() {
  if(!await admin()) redirect("/admin/autosocial");
  const names = [
    "manufacturers.json",
    "vehicles.json",
    "variants.json",
    "prices.json",
    "launches.json",
    "discontinued.json",
    "galleries.json",
    "sources.json",
  ];
  const storeStats = names.map((n) => {
    const d = readMarketFile(n);
    return {
      name: n,
      count: Array.isArray(d) ? d.length : d ? Object.keys(d).length : 0,
    };
  });
  const proposed = readMarketFile("proposed-updates.json") ?? {
    lastRunAt: null,
    mode: "not-run",
    summary: { totalChecked: 0, reachable: 0, blocked: 0, unreachable: 0 },
    sourceChecks: [],
    proposedUpdates: [],
  };

  return (
    <main className="bg-[#f7f5f0] text-[#20211d] min-h-screen font-sans">
      <div className="max-w-[1400px] mx-auto px-5 md:px-10 py-10">
        <Link href="/launches" className="inline-flex items-center gap-1.5 text-sm text-[#56584e] hover:text-[#20211d]">
          <ArrowLeft className="h-4 w-4" />
          Back to Launches
        </Link>

        <header className="mt-4 pb-8 border-b border-[#d4d1c7]">
          <p className="text-[13px] font-semibold text-[#b73529]">Data Governance &amp; Pipeline</p>
          <h1 className="text-4xl md:text-5xl font-semibold tracking-[-0.03em] mt-2">
            Market Data Refresh Console
          </h1>
          <p className="text-[#56584e] mt-3 max-w-2xl">
            Verified market records live under <code className="bg-[#ece9e0] px-1.5 py-0.5 text-sm">src/data/market/</code>.
            Scheduled GitHub Actions runs propose updates without ever silently overwriting verified data.
          </p>
        </header>

        {/* Store File Counts */}
        <section className="py-8 border-b border-[#d4d1c7]">
          <h2 className="text-2xl font-semibold mb-4 flex items-center gap-2">
            <Database className="h-5 w-5 text-[#b73529]" />
            Normalized Market Store
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {storeStats.map((s) => (
              <div key={s.name} className="bg-white border border-[#d6d3ca] p-4">
                <p className="text-xs text-[#66685f]">{s.name}</p>
                <p className="text-3xl font-semibold mt-1 tabular-nums">{s.count}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Schedule & CLI */}
        <section className="py-8 border-b border-[#d4d1c7] grid md:grid-cols-2 gap-6">
          <div className="bg-white border border-[#d6d3ca] p-6">
            <h2 className="text-xl font-semibold flex items-center gap-2">
              <Clock className="h-5 w-5 text-[#b73529]" />
              Automated Schedule
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm text-[#4a4c43]">
              <li><strong>Daily (02:00 UTC):</strong> Automotive launch &amp; news discovery</li>
              <li><strong>Weekly (Mon 03:00 UTC):</strong> Manufacturer catalog, price &amp; variant checks</li>
              <li><strong>Monthly (1st 04:00 UTC):</strong> Full catalog, image &amp; gallery audit</li>
            </ul>
            <p className="mt-4 text-xs text-[#66685f]">
              Workflow: <code>.github/workflows/market-data-refresh.yml</code>
            </p>
          </div>
          <div className="bg-white border border-[#d6d3ca] p-6">
            <h2 className="text-xl font-semibold">Manual Refresh Command</h2>
            <p className="text-sm text-[#56584e] mt-2">
              Run locally (outside sandbox for external HTTPS access) to check live sources and generate proposals:
            </p>
            <pre className="mt-3 p-3 bg-[#ece9e0] text-xs overflow-x-auto">
              node scripts/market-refresh.mjs --mode=weekly
            </pre>
            <p className="mt-3 text-xs text-[#66685f]">
              Last run: <strong>{proposed.lastRunAt ?? "Not yet run"}</strong> (mode: {proposed.mode})
            </p>
          </div>
        </section>

        {/* Source Check Results */}
        <section className="py-8">
          <h2 className="text-2xl font-semibold mb-4">Source Reachability Log</h2>
          {proposed.sourceChecks?.length > 0 ? (
            <div className="bg-white border border-[#d6d3ca] divide-y divide-[#e5e2d9]">
              {proposed.sourceChecks.map((c: { id: string; name: string; url: string; status: string; httpStatus: number | null; error: string | null }) => (
                <div key={c.id} className="p-4 flex flex-wrap items-center justify-between gap-3 text-sm">
                  <div>
                    <p className="font-semibold">{c.name}</p>
                    <p className="text-xs text-[#66685f]">{c.url}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    {c.status === "reachable" ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-medium">
                        <CheckCircle2 className="h-3.5 w-3.5" /> HTTP {c.httpStatus}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-900 border border-amber-200 text-xs font-medium">
                        <AlertTriangle className="h-3.5 w-3.5" /> {c.status} {c.httpStatus ? `(HTTP ${c.httpStatus})` : ""}
                      </span>
                    )}
                    {c.error && <span className="text-xs text-[#66685f]">{c.error}</span>}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-[#56584e]">
              No refresh run log recorded yet. Run <code>node scripts/market-refresh.mjs --mode=daily</code> to populate live source checks.
            </p>
          )}
        </section>
      </div>
    </main>
  );
}
