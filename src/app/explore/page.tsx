"use client";

import { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Search, SlidersHorizontal, X } from "lucide-react";
import {
 BODY_CATEGORIES,
 MANUFACTURERS,
 PRICE_SEGMENTS,
 filterAndSortVehicles,
} from "@/data";
import { VehicleCard } from "@/components/vehicle/VehicleCard";
import type { FilterState } from "@/types/archive";

const FUEL_OPTIONS = ["All", "Petrol", "Turbo Petrol", "Diesel", "CNG", "Electric", "Hybrid"];
const TRANSMISSION_OPTIONS = ["All", "Manual", "iMT", "DCT", "Automatic", "CVT"];
const SORT_OPTIONS: { value: FilterState["sort"]; label: string }[] = [
  { value: "featured", label: "Featured" },
  { value: "recent", label: "Recently Added" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
  { value: "power-desc", label: "Power: High to Low" },
  { value: "alpha", label: "Alphabetical" },
];

function ExploreContent() {
 const searchParams = useSearchParams();
 const [query, setQuery] = useState(searchParams.get("q") ?? "");
 const [manufacturer, setManufacturer] = useState(searchParams.get("manufacturer") ?? "All");
 const [bodyType, setBodyType] = useState(searchParams.get("bodyType") ?? "All");
 const [fuelType, setFuelType] = useState("All");
 const [transmission, setTransmission] = useState("All");
 const [priceSegment, setPriceSegment] = useState("All");
 const [seating, setSeating] = useState("All");
 const [sort, setSort] = useState<FilterState["sort"]>("featured");

 const results = useMemo(
    () =>
 filterAndSortVehicles({
 query,
 manufacturer,
 bodyType,
 fuelType,
 transmission,
 priceSegment,
 seating,
 sort,
      }),
 [query, manufacturer, bodyType, fuelType, transmission, priceSegment, seating, sort]
  );

 const resetFilters = () => {
 setQuery("");
 setManufacturer("All");
 setBodyType("All");
 setFuelType("All");
 setTransmission("All");
 setPriceSegment("All");
 setSeating("All");
 setSort("featured");
  };

 return (
    <div className="bg-obsidian pt-24 pb-20 min-h-screen">
      <div className="max-w-[1440px] mx-auto px-5 md:px-10">
        {/* Header */}
        <div className="pb-10 border-b border-hairline">
          <p className="eyebrow-accent mb-3">Archive Catalog</p>
          <h1 className="font-display text-4xl md:text-6xl font-medium tracking-tight text-ink-primary">
 Explore Automobiles
          </h1>
          <p className="text-sm md:text-base text-ink-secondary mt-3 max-w-2xl">
 Browse Indian-market models by manufacturer, body style, fuel, transmission and seating.
          </p>
        </div>

        {/* Filter Bar */}
        <div className="py-6 border-b border-hairline space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
            <div className="md:col-span-5 relative">
              <Search className="h-4 w-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
 type="text"
 value={query}
 onChange={(e) => setQuery(e.target.value)}
 placeholder="Search model, variant, engine, fuel..."
 className="w-full pl-10 pr-4 py-2.5 bg-surface border border-hairline focus:border-crimson focus:outline-none text-sm text-ink-primary placeholder:text-ink-muted"
 />
            </div>

            <select
 value={manufacturer}
 onChange={(e) => setManufacturer(e.target.value)}
 className="md:col-span-2 px-3 py-2.5 bg-surface border border-hairline text-xs text-ink-primary focus:border-crimson focus:outline-none"
 aria-label="Filter by manufacturer"
            >
              <option value="All">All Manufacturers</option>
              {MANUFACTURERS.map((m) => (
                <option key={m.slug} value={m.slug}>
                  {m.name}
                </option>
              ))}
            </select>

            <select
 value={bodyType}
 onChange={(e) => setBodyType(e.target.value)}
 className="md:col-span-2 px-3 py-2.5 bg-surface border border-hairline text-xs text-ink-primary focus:border-crimson focus:outline-none"
 aria-label="Filter by body style"
            >
              <option value="All">All Body Styles</option>
              {BODY_CATEGORIES.map((c) => (
                <option key={c.bodyType} value={c.bodyType}>
                  {c.name}
                </option>
              ))}
            </select>

            <select
 value={sort}
 onChange={(e) => setSort(e.target.value as FilterState["sort"])}
 className="md:col-span-3 px-3 py-2.5 bg-surface border border-hairline text-xs text-ink-primary focus:border-crimson focus:outline-none"
 aria-label="Sort results"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
 Sort: {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <SlidersHorizontal className="h-3.5 w-3.5 text-ink-muted" />
            <select
 value={fuelType}
 onChange={(e) => setFuelType(e.target.value)}
 className="px-3 py-1.5 bg-graphite border border-hairline text-xs text-ink-secondary focus:border-crimson focus:outline-none"
 aria-label="Filter by fuel type"
            >
              {FUEL_OPTIONS.map((f) => (
                <option key={f} value={f}>
 Fuel: {f}
                </option>
              ))}
            </select>
            <select
 value={transmission}
 onChange={(e) => setTransmission(e.target.value)}
 className="px-3 py-1.5 bg-graphite border border-hairline text-xs text-ink-secondary focus:border-crimson focus:outline-none"
 aria-label="Filter by transmission"
            >
              {TRANSMISSION_OPTIONS.map((t) => (
                <option key={t} value={t}>
 Gearbox: {t}
                </option>
              ))}
            </select>
            <select
 value={priceSegment}
 onChange={(e) => setPriceSegment(e.target.value)}
 className="px-3 py-1.5 bg-graphite border border-hairline text-xs text-ink-secondary focus:border-crimson focus:outline-none"
 aria-label="Filter by price segment"
            >
              {PRICE_SEGMENTS.map((ps) => (
                <option key={ps.value} value={ps.value}>
                  {ps.label}
                </option>
              ))}
            </select>
            <select
 value={seating}
 onChange={(e) => setSeating(e.target.value)}
 className="px-3 py-1.5 bg-graphite border border-hairline text-xs text-ink-secondary focus:border-crimson focus:outline-none"
 aria-label="Filter by seating capacity"
            >
              <option value="All">Seats: Any</option>
              <option value="4">4-Seater</option>
              <option value="5">5-Seater</option>
            </select>
            <button
 type="button"
 onClick={resetFilters}
 className="ml-auto inline-flex items-center gap-1.5 text-xs tracking-normal text-ink-secondary hover:text-crimson"
            >
              <X className="h-3 w-3" />
 Reset Filters
            </button>
          </div>
        </div>

        {/* Results Grid */}
        <div className="pt-8">
          <p className="text-xs tracking-normal text-ink-muted mb-6">
 Showing {results.length} verified {results.length === 1 ? "entry" : "entries"}
          </p>

          {results.length === 0 ? (
            <div className="p-16 bg-graphite border border-hairline text-center space-y-4">
              <p className="font-display text-2xl text-ink-primary">
 No matching verified dossiers yet
              </p>
              <p className="text-sm text-ink-secondary max-w-md mx-auto">
 The archive enforces strict verification and does not display fabricated placeholder listings. Clear filters to browse currently documented vehicles.
              </p>
              <button
 type="button"
 onClick={resetFilters}
 className="px-5 py-2.5 bg-crimson text-white text-xs tracking-normal"
              >
 Clear All Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {results.map((v) => (
                <VehicleCard key={v.id} vehicle={v} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function ExplorePage() {
 return (
    <Suspense fallback={<div className="min-h-screen bg-obsidian pt-32 px-10 text-ink-muted text-xs">Loading archive catalog...</div>}>
      <ExploreContent />
    </Suspense>
  );
}
