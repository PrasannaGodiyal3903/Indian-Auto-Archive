"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Manufacturer, MarketLaunchRecord, Vehicle } from "@/types/archive";
import { VehicleCard } from "@/components/vehicle/VehicleCard";
import { cardThumbUrl, cn, formatInrLakh } from "@/lib/utils";

const STATUS_TABS = ["Active Retail", "Upcoming", "Discontinued", "Fleet Only", "Historical", "All"] as const;

export function ManufacturerProfile({
  manufacturer,
  vehicles,
  launches,
  officialUrl,
}: {
  manufacturer: Manufacturer;
  vehicles: Vehicle[];
  launches: MarketLaunchRecord[];
  officialUrl?: string;
}) {
  const defaultTab = vehicles.some((v) => v.status === "Active" || v.status === "Newly Launched")
    ? "Active Retail"
    : vehicles.some((v) => v.status === "Historical")
      ? "Historical"
      : "All";

  const [statusTab, setStatusTab] = useState<string>(defaultTab);
  const [fuelFilter, setFuelFilter] = useState<string>("All");
  const [bodyFilter, setBodyFilter] = useState<string>("All");
  const [priceFilter, setPriceFilter] = useState<string>("All");

  const fuels = useMemo(() => {
    const set = new Set<string>();
    vehicles.forEach((v) => v.generations[0]?.variants.forEach((vr) => set.add(vr.fuelType)));
    return ["All", ...Array.from(set)];
  }, [vehicles]);

  const bodies = useMemo(() => {
    return ["All", ...Array.from(new Set(vehicles.map((v) => v.bodyType)))];
  }, [vehicles]);

  const counts = useMemo(
    () => ({
      "Active Retail": vehicles.filter((v) => v.status === "Active" || v.status === "Newly Launched").length,
      Upcoming: vehicles.filter((v) => v.status === "Upcoming").length,
      Discontinued: vehicles.filter((v) => v.status === "Discontinued").length,
      "Fleet Only": vehicles.filter((v) => v.status === "Fleet Only").length,
      Historical: vehicles.filter((v) => v.status === "Historical").length,
      All: vehicles.length,
    }),
    [vehicles]
  );

  const filtered = useMemo(() => {
    return vehicles.filter((v) => {
      if (statusTab === "Active Retail" && v.status !== "Active" && v.status !== "Newly Launched") return false;
      if (statusTab !== "Active Retail" && statusTab !== "All" && v.status !== statusTab) return false;
      if (fuelFilter !== "All" && !v.generations[0]?.variants.some((vr) => vr.fuelType === fuelFilter)) return false;
      if (bodyFilter !== "All" && v.bodyType !== bodyFilter) return false;
      if (priceFilter !== "All") {
        const minP = v.marketPriceReference?.amount ?? v.generations[0]?.variants.find((vr) => vr.priceMinInr != null)?.priceMinInr ?? null;
        if (minP == null) return false;
        if (priceFilter === "under-10" && minP >= 1000000) return false;
        if (priceFilter === "10-25" && (minP < 1000000 || minP > 2500000)) return false;
        if (priceFilter === "25-60" && (minP < 2500000 || minP > 6000000)) return false;
        if (priceFilter === "60-plus" && minP < 6000000) return false;
      }
      return true;
    });
  }, [vehicles, statusTab, fuelFilter, bodyFilter, priceFilter]);

  const retailPrices = useMemo(() => {
    const prices = vehicles
      .filter((v) => v.status === "Active" || v.status === "Newly Launched")
      .flatMap((v) => v.marketPriceReference ? [v.marketPriceReference.amount] : v.generations[0]?.variants.map((vr) => vr.priceMinInr) ?? [])
      .filter((p): p is number => p != null && p > 0);
    if (!prices.length) return null;
    return { min: Math.min(...prices), max: Math.max(...prices) };
  }, [vehicles]);

  const cover =
    vehicles.find((v) => (v.status === "Active" || v.status === "Newly Launched") && v.photoMatchStatus === "exact-current") ??
    vehicles.find((v) => (v.status === "Active" || v.status === "Newly Launched") && v.photoMatchStatus === "global-equivalent") ??
    vehicles.find((v) => !v.heroImageUrl.startsWith("data:"));

  return (
    <main className="bg-[#f7f5f0] text-[#20211d] pt-6 pb-20 min-h-screen font-sans">
      <div className="manufacturer-editorial">
        <Link href="/manufacturers" className="detail-breadcrumb">
          ← Manufacturer directory
        </Link>

        <div className="manufacturer-lead">
          <div>
            <p className="journal-kicker">
              <i /> {manufacturer.country} · India entry {manufacturer.indiaEntryYear}
            </p>
            <h1>{manufacturer.name}</h1>
            <p>{manufacturer.description}</p>
            {officialUrl && (
              <a
                href={officialUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 mt-4 text-sm font-semibold text-[#b73529] hover:underline"
              >
                Official India website <ArrowUpRight className="h-4 w-4" />
              </a>
            )}
          </div>

          {cover && (
            <Link
              href={`/cars/${cover.manufacturerSlug}/${cover.slug}/${cover.generations[0].modelYear}`}
              className="manufacturer-cover"
            >
              <img src={cardThumbUrl(cover.heroImageUrl)} alt={cover.heroImageAlt} />
              <span>
                {cover.name} · {cover.status} ↗
              </span>
            </Link>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-8 mb-6">
          <div className="bg-white border border-[#d6d3ca] p-5">
            <p className="text-xs font-medium text-[#66685f]">Active Retail</p>
            <p className="text-2xl font-semibold mt-1 tabular-nums">{counts["Active Retail"]}</p>
          </div>
          <div className="bg-white border border-[#d6d3ca] p-5 min-w-0">
            <p className="text-xs font-medium text-[#66685f]">Price Range (Ex-showroom)</p>
            <p className="text-base font-semibold mt-1.5 leading-snug">
              {retailPrices ? `${formatInrLakh(retailPrices.min)} – ${formatInrLakh(retailPrices.max)}` : "Not disclosed"}
            </p>
          </div>
          <div className="bg-white border border-[#d6d3ca] p-5 min-w-0">
            <p className="text-xs font-medium text-[#66685f]">Powertrains</p>
            <p className="text-sm font-medium mt-1.5 text-[#3e4038] leading-snug">
              {fuels.slice(1).join(", ") || "Historical"}
            </p>
          </div>
        </div>

        {/* Status Tabs (never mixes active & discontinued by default) */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-b border-[#d4d1c7] pb-5">
          <div className="flex flex-wrap gap-2">
            {STATUS_TABS.map((tab) => {
              const count = counts[tab];
              if (count === 0 && tab !== "Active Retail" && tab !== "All") return null;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setStatusTab(tab)}
                  className={cn(
                    "px-4 py-2 rounded-full text-sm font-medium border transition-colors",
                    statusTab === tab
                      ? "bg-[#20211d] border-[#20211d] text-[#f7f5f0]"
                      : "bg-white border-[#d4d1c7] text-[#4d4f46] hover:border-[#20211d]"
                  )}
                >
                  {tab} ({count})
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap gap-2">
            <select
              value={fuelFilter}
              onChange={(e) => setFuelFilter(e.target.value)}
              className="px-3 py-2 bg-white border border-[#d4d1c7] rounded-full text-xs font-medium text-[#20211d]"
              aria-label="Filter by fuel type"
            >
              {fuels.map((f) => (
                <option key={f} value={f}>
                  {f === "All" ? "All fuels" : f}
                </option>
              ))}
            </select>
            <select
              value={bodyFilter}
              onChange={(e) => setBodyFilter(e.target.value)}
              className="px-3 py-2 bg-white border border-[#d4d1c7] rounded-full text-xs font-medium text-[#20211d]"
              aria-label="Filter by body style"
            >
              {bodies.map((b) => (
                <option key={b} value={b}>
                  {b === "All" ? "All body styles" : b}
                </option>
              ))}
            </select>
            <select
              value={priceFilter}
              onChange={(e) => setPriceFilter(e.target.value)}
              className="px-3 py-2 bg-white border border-[#d4d1c7] rounded-full text-xs font-medium text-[#20211d]"
              aria-label="Filter by price segment"
            >
              <option value="All">All prices</option>
              <option value="under-10">Under ₹10 Lakh</option>
              <option value="10-25">₹10 – ₹25 Lakh</option>
              <option value="25-60">₹25 – ₹60 Lakh</option>
              <option value="60-plus">₹60 Lakh+</option>
            </select>
          </div>
        </div>

        <h2 className="manufacturer-heading">
          {statusTab} lineup <small>({filtered.length})</small>
        </h2>

        {filtered.length > 0 ? (
          <div className="manufacturer-grid">
            {filtered.map((v) => (
              <VehicleCard key={v.id} vehicle={v} />
            ))}
          </div>
        ) : (
          <p className="text-[#56584e] py-8">No models match the selected filters.</p>
        )}

        {/* Recent Brand Launches & Announcements */}
        {launches.length > 0 && (
          <section className="mt-16 pt-8 border-t border-[#c8c5ba]">
            <p className="journal-kicker">
              <i /> Latest updates
            </p>
            <h2 className="text-3xl font-semibold tracking-[-0.025em] mt-2 mb-6">
              Recent {manufacturer.name} announcements
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {launches.map((l) => (
                <div key={l.id} className="bg-white border border-[#d6d3ca] p-5">
                  <div className="flex items-center justify-between gap-2 text-xs text-[#66685f]">
                    <span className="font-semibold text-[#b73529]">{l.category}</span>
                    <span>{l.launchDate ?? l.expectedLaunchDate ?? l.announcementDate}</span>
                  </div>
                  <h3 className="text-xl font-semibold mt-1">{l.modelName}</h3>
                  <p className="text-sm text-[#52544b] mt-2 leading-relaxed">{l.summary}</p>
                  <div className="mt-3 flex items-center justify-between text-xs">
                    <span className="font-medium">{l.startingPriceLabel}</span>
                    <Link href="/launches" className="inline-flex items-center gap-1 underline">
                      Launches hub <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
