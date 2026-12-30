"use client";

import { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Clock, ExternalLink } from "lucide-react";
import { DECADES, HISTORICAL_MILESTONES } from "@/data";
import { cn } from "@/lib/utils";

function HistoryContent() {
 const searchParams = useSearchParams();
 const [decade, setDecade] = useState<string>(
 searchParams.get("decade") ?? "All"
  );
 const [manufacturer, setManufacturer] = useState<string>("All");

 const manufacturers = useMemo(() => {
 const names = Array.from(
 new Set(HISTORICAL_MILESTONES.map((h) => h.manufacturerName))
    ).sort();
 return ["All", ...names];
  }, []);

 const items = useMemo(() => {
 return HISTORICAL_MILESTONES.filter((h) => {
 if (decade !== "All" && h.decade !== decade) return false;
 if (manufacturer !== "All" && h.manufacturerName !== manufacturer) return false;
 return true;
    }).sort((a, b) => a.year - b.year);
  }, [decade, manufacturer]);

 return (
    <div className="bg-obsidian pt-24 pb-20 min-h-screen">
      <div className="max-w-[1440px] mx-auto px-5 md:px-10">
        {/* Header */}
        <div className="pb-10 border-b border-hairline">
          <p className="eyebrow-accent mb-3">2022 – Present · Currently On Sale</p>
          <h1 className="font-display text-4xl md:text-6xl font-medium tracking-tight text-ink-primary">
 Current Lineup Launches
          </h1>
          <p className="text-sm md:text-base text-ink-secondary mt-3 max-w-2xl">
 Recent generation launches and major facelifts of automobiles currently sold across India — zero discontinued or legacy models, backed by real Wikimedia Commons photography.
          </p>
        </div>

        {/* Filters */}
        <div className="py-6 border-b border-hairline flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            {DECADES.map((d) => (
              <button
 key={d}
 type="button"
 onClick={() => setDecade(d)}
 className={cn(
                  "px-3.5 py-2 border text-xs tracking-normal transition-colors",
 decade === d
                    ? "bg-crimson border-crimson text-white"
 : "bg-surface border-hairline text-ink-secondary hover:text-ink-primary"
                )}
              >
                {d}
              </button>
            ))}
          </div>

          <select
 value={manufacturer}
 onChange={(e) => setManufacturer(e.target.value)}
 className="px-3.5 py-2 bg-surface border border-hairline text-xs text-ink-primary focus:border-crimson focus:outline-none"
 aria-label="Filter historical archive by manufacturer"
          >
            {manufacturers.map((m) => (
              <option key={m} value={m}>
 Manufacturer: {m}
              </option>
            ))}
          </select>
        </div>

        {/* Timeline */}
        <div className="pt-12 relative">
          <div className="hidden md:block absolute left-[120px] top-12 bottom-0 w-px bg-hairline" />

          <div className="space-y-8">
            {items.map((item) => (
              <article
 key={item.id}
 className="relative grid md:grid-cols-[120px_1fr] gap-6 md:gap-10"
              >
                {/* Year marker */}
                <div className="flex md:flex-col md:items-end md:pr-6 pt-1 gap-3 md:gap-1">
                  <span className="font-display text-3xl font-medium text-crimson tabular-nums">
                    {item.year}
                  </span>
                  <span className="text-xs tracking-normal text-ink-muted">
                    {item.decade}
                  </span>
                </div>

                {/* Dot on timeline */}
                <span className="hidden md:block absolute left-[116px] top-3 h-2.5 w-2.5 rounded-full bg-crimson ring-4 ring-obsidian" />

                {/* Card */}
                <div className="bg-surface border border-hairline overflow-hidden grid lg:grid-cols-12">
                  {item.imageUrl && (
                    <div className="lg:col-span-4 relative min-h-[200px] bg-obsidian overflow-hidden">
                      <img
 src={item.imageUrl}
 alt={`${item.manufacturerName} ${item.modelName}`}
 className="w-full h-full object-cover"
 />
                    </div>
                  )}
                  <div
 className={cn(
                      "p-6 md:p-8 flex flex-col justify-between gap-4",
 item.imageUrl ? "lg:col-span-8" : "lg:col-span-12"
                    )}
                  >
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-xs tracking-[0.2em] text-ink-secondary">
                          {item.manufacturerName} · {item.bodyType}
                        </p>
                        <span className="inline-flex items-center gap-1.5 text-xs text-ink-muted">
                          <Clock className="h-3 w-3 text-crimson" />
                          {item.productionPeriod}
                        </span>
                      </div>

                      <h2 className="font-display text-2xl md:text-3xl font-medium text-ink-primary mt-2">
                        {item.modelName}
                      </h2>

                      <p className="text-sm text-ink-secondary mt-3 leading-relaxed max-w-3xl">
                        {item.historicalContext}
                      </p>

                      <div className="mt-5 grid sm:grid-cols-2 gap-4 pt-4 border-t border-hairline">
                        <div>
                          <p className="text-xs tracking-normal text-ink-muted">
 Powertrain Information
                          </p>
                          <p className="text-xs text-ink-primary mt-1 leading-relaxed">
                            {item.engineInfo}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs tracking-normal text-ink-muted">
 Generations
                          </p>
                          <p className="text-xs text-ink-primary mt-1 leading-relaxed">
                            {item.generationsSummary}
                          </p>
                        </div>
                      </div>

                      <ul className="mt-4 grid sm:grid-cols-3 gap-2 text-xs text-ink-secondary">
                        {item.notableFeatures.map((feat) => (
                          <li key={feat} className="flex items-start gap-2">
                            <span className="h-1 w-1 bg-crimson mt-1.5 shrink-0" />
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="pt-4 border-t border-hairline flex flex-wrap items-center justify-between gap-2 text-xs text-ink-muted">
                      <span>{item.imageCredit}</span>
                      {item.sourceUrl && (
                        <a
 href={item.sourceUrl}
 target="_blank"
 rel="noopener noreferrer"
 className="inline-flex items-center gap-1.5 text-ink-secondary hover:text-crimson"
                        >
                          <span>Historical Reference</span>
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function HistoryPage() {
 return (
    <Suspense
 fallback={
        <div className="min-h-screen bg-obsidian pt-32 px-10 text-xs text-ink-muted">
 Loading heritage timeline...
        </div>
      }
    >
      <HistoryContent />
    </Suspense>
  );
}
