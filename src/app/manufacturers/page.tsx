"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { MANUFACTURERS, ORIGIN_GROUPS, VEHICLES } from "@/data";
import { cn, cardThumbUrl } from "@/lib/utils";

function getManufacturerCover(slug: string) {
 const brandVehicles = VEHICLES.filter((v) => v.manufacturerSlug === slug);
 const retail = brandVehicles.filter(
    (v) => v.status === "Active" || v.status === "Newly Launched"
  );
 const pool = retail.length > 0 ? retail : brandVehicles;
 // Prefer exact-current or verified global-equivalent high-res photo over SVG placeholder
 const realPhoto = pool.find(
    (v) =>
      v.photoMatchStatus === "exact-current" &&
      !v.heroImageUrl.startsWith("data:")
  );
 const globalPhoto = pool.find(
    (v) =>
      v.photoMatchStatus === "global-equivalent" &&
      !v.heroImageUrl.startsWith("data:")
  );
 const fallbackReal = pool.find((v) => !v.heroImageUrl.startsWith("data:"));
 return {
    cover: realPhoto ?? globalPhoto ?? fallbackReal ?? null,
    count: retail.length > 0 ? retail.length : brandVehicles.length,
    totalCount: brandVehicles.length,
  };
}

export default function ManufacturersPage() {
 const [origin, setOrigin] = useState<string>("All");
 const [showHistorical, setShowHistorical] = useState(false);

 const activeOnly = useMemo(
    () => MANUFACTURERS.filter((m) => m.activeInIndia),
 []
  );
 const historicalOnly = useMemo(
    () => MANUFACTURERS.filter((m) => !m.activeInIndia),
 []
  );

 const baseList = showHistorical ? historicalOnly : activeOnly;
 const filtered =
 origin === "All"
      ? baseList
 : baseList.filter((m) => m.originGroup === origin);

 return (
    <main className="bg-[#f7f5f0] text-[#20211d] min-h-screen font-sans">
      <div className="max-w-[1600px] mx-auto px-5 md:px-10 lg:px-16 pb-24">
        {/* Editorial Header */}
        <header className="pt-4 pb-10 border-b border-[#d4d1c7]">
          <p className="text-[13px] font-semibold text-[#b73529] mb-3">
 Manufacturer Directory · Reference Date: 29 December 2026
          </p>
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div>
              <h1 className="text-4xl sm:text-5xl md:text-6xl font-semibold tracking-[-0.03em] leading-[1.04] text-[#20211d]">
 {showHistorical ? "Historical & Transitioning" : "Marques of India"}
              </h1>
              <p className="text-base md:text-lg text-[#56584e] mt-4 max-w-2xl leading-relaxed">
 {showHistorical
   ? "Exited, historical, and EV-transitioning marques retained strictly outside the active retail lineup."
   : "Explore passenger car, SUV, electric, hybrid, luxury, and supercar manufacturers currently retailing across India."}
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setShowHistorical(false)}
                className={cn(
                  "px-4 py-2 rounded-full text-sm font-medium border transition-colors",
                  !showHistorical
                    ? "bg-[#20211d] border-[#20211d] text-[#f7f5f0]"
                    : "bg-white border-[#d4d1c7] text-[#4d4f46]"
                )}
              >
                Active ({activeOnly.length})
              </button>
              <button
                type="button"
                onClick={() => setShowHistorical(true)}
                className={cn(
                  "px-4 py-2 rounded-full text-sm font-medium border transition-colors",
                  showHistorical
                    ? "bg-[#20211d] border-[#20211d] text-[#f7f5f0]"
                    : "bg-white border-[#d4d1c7] text-[#4d4f46]"
                )}
              >
                Historical ({historicalOnly.length})
              </button>
            </div>
          </div>
        </header>

        {/* Clean Origin Filter Tabs */}
        <nav
 className="py-6 flex flex-wrap gap-2 border-b border-[#d4d1c7]"
 aria-label="Filter manufacturers by region"
        >
          {ORIGIN_GROUPS.map((group) => (
            <button
 key={group}
 type="button"
 onClick={() => setOrigin(group)}
 className={cn(
                "px-4 py-2 rounded-full text-sm font-medium transition-colors border",
 origin === group
                  ? "bg-[#20211d] border-[#20211d] text-[#f7f5f0]"
 : "bg-white border-[#d4d1c7] text-[#4d4f46] hover:border-[#20211d] hover:text-[#20211d]"
              )}
            >
              {group}
            </button>
          ))}
        </nav>

        {/* Editorial Visual Directory Grid */}
        <div className="pt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
          {filtered.map((mfr) => {
 const { cover, count } = getManufacturerCover(mfr.slug);
 return (
              <Link
 key={mfr.id}
 href={`/manufacturers/${mfr.slug}`}
 className="group flex flex-col border-b border-[#c9c6bc] pb-7 transition-colors"
              >
                {/* Representative Real Vehicle Image */}
                <div className="relative aspect-[16/10] w-full bg-[#e8e5dc] overflow-hidden mb-5">
                  {cover ? (
                    <img
 src={cardThumbUrl(cover.heroImageUrl)}
 alt={`${mfr.name} ${cover.name}`}
 loading="lazy"
 decoding="async"
 className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
 />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center bg-[#ece9e0] text-[#5e6057] p-6 text-center">
                      <span className="text-2xl font-semibold tracking-[-0.02em] text-[#20211d]">
                        {mfr.name}
                      </span>
                      <span className="text-sm mt-1.5">
 Photography pending
                      </span>
                    </div>
                  )}
                </div>

                {/* Clean Typography & Hierarchy */}
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <h2 className="text-2xl md:text-[26px] font-semibold tracking-[-0.02em] text-[#20211d] group-hover:text-[#b73529] transition-colors">
                      {mfr.name}
                    </h2>
                    <p className="text-sm font-medium text-[#64665c] mt-1">
                      {mfr.country} · {count} {count === 1 ? "model" : "models"}
                    </p>
                  </div>
                  <ArrowUpRight
 className="h-5 w-5 text-[#64665c] group-hover:text-[#b73529] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0 mt-1"
 strokeWidth={1.6}
 />
                </div>

                <p className="text-[15px] text-[#52544b] mt-3 leading-relaxed line-clamp-2">
                  {mfr.description}
                </p>

                {mfr.notableModels.length > 0 && (
                  <p className="text-sm text-[#686a60] mt-4 truncate">
                    {mfr.notableModels.slice(0, 4).join(" · ")}
                  </p>
                )}
              </Link>
            );
          })}
        </div>
      </div>
    </main>
  );
}
