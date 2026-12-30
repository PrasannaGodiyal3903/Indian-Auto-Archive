"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Clock, Search, X } from "lucide-react";
import { useArchiveStore } from "@/store/archive-store";
import { formatInrLakh } from "@/lib/utils";

interface SearchVehicleItem {
  id: string;
  name: string;
  manufacturerName: string;
  bodyType: string;
  modelYear: number;
  fuelType: string;
  priceMinInr: number | null;
  heroImageUrl: string;
  rawHeroImageUrl: string;
  heroImageAlt: string;
  status: string;
  href: string;
}

interface SearchManufacturerItem {
  id: string;
  name: string;
  slug: string;
  originGroup: string;
  activeInIndia: boolean;
}

interface SearchMilestoneItem {
  id: string;
  manufacturerName: string;
  modelName: string;
  year: number;
  decade: string;
  productionPeriod: string;
}

interface SearchPayload {
  vehicles: SearchVehicleItem[];
  manufacturers: SearchManufacturerItem[];
  milestones: SearchMilestoneItem[];
}

const EMPTY_RESULTS: SearchPayload = {
  vehicles: [],
  manufacturers: [],
  milestones: [],
};

export function GlobalSearchOverlay() {
  const searchOpen = useArchiveStore((s) => s.searchOpen);
  const setSearchOpen = useArchiveStore((s) => s.setSearchOpen);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchPayload>(EMPTY_RESULTS);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (searchOpen) {
      setTimeout(() => inputRef.current?.focus(), 40);
    } else {
      setQuery("");
    }
  }, [searchOpen]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && searchOpen) setSearchOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [searchOpen, setSearchOpen]);

  useEffect(() => {
    if (!searchOpen) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(query.trim())}`, {
          signal: controller.signal,
        });
        if (!res.ok) return;
        const data = (await res.json()) as SearchPayload;
        setResults(data);
      } catch {
        // Ignore aborted requests
      } finally {
        setLoading(false);
      }
    }, query ? 150 : 0);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, searchOpen]);

  return (
    <AnimatePresence>
      {searchOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-[100] bg-obsidian/88 backdrop-blur-md flex items-start justify-center pt-20 md:pt-28 px-4"
          onClick={() => setSearchOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Global Archive Search"
        >
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="w-full max-w-3xl bg-white text-[#20211d] border border-[#d4d1c7] shadow-2xl overflow-hidden rounded-sm"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Input Bar */}
            <div className="flex items-center gap-3 px-5 py-4 border-b border-[#e5e2d9]">
              <Search className="h-4 w-4 text-[#b73529] shrink-0" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search Tata Punch, Mahindra XEV 9e, BYD Seal, Swift, Virtus, Honda Alpha..."
                className="flex-1 bg-transparent text-base text-[#20211d] placeholder:text-[#787a70] focus:outline-none"
              />
              {loading && (
                <span className="text-xs text-[#787a70] shrink-0">Searching…</span>
              )}
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="p-1.5 text-[#5b5d53] hover:text-[#20211d]"
                aria-label="Close search"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Results */}
            <div className="max-h-[65vh] overflow-y-auto divide-y divide-[#e5e2d9]">
              {/* Vehicles */}
              <div className="p-5 space-y-3">
                <p className="text-xs font-semibold text-[#66685f]">
                  Automobiles ({results.vehicles.length})
                </p>
                {results.vehicles.length === 0 ? (
                  <p className="text-sm text-[#66685f] py-2">
                    {loading
                      ? "Loading matching vehicles..."
                      : `No matching vehicles found for “${query}”.`}
                  </p>
                ) : (
                  <div className="grid gap-1.5">
                    {results.vehicles.map((v) => (
                      <Link
                        key={v.id}
                        href={v.href}
                        onClick={() => setSearchOpen(false)}
                        className="group flex items-center justify-between gap-4 px-3 py-2.5 hover:bg-[#f7f5f0] border border-transparent hover:border-[#d6d3ca] transition-colors"
                      >
                        <div className="flex items-center gap-4 min-w-0">
                          <div className="w-16 h-10 bg-[#e9e6dd] overflow-hidden shrink-0 border border-[#d6d3ca]">
                            <img
                              src={v.heroImageUrl}
                              alt={v.heroImageAlt}
                              onError={(e) => {
                                const img = e.currentTarget;
                                if (img.src !== v.rawHeroImageUrl) {
                                  img.src = v.rawHeroImageUrl;
                                }
                              }}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-[#20211d] truncate">
                              {v.manufacturerName} {v.name}
                              <span className="text-[#787a70] text-xs ml-2">
                                {v.modelYear}
                              </span>
                            </p>
                            <p className="text-xs text-[#5e6056] truncate">
                              {v.bodyType} · {v.fuelType} ·{" "}
                              {v.priceMinInr ? formatInrLakh(v.priceMinInr) : "Price pending"}
                            </p>
                          </div>
                        </div>
                        <ArrowUpRight className="h-4 w-4 text-[#787a70] group-hover:text-[#b73529] shrink-0" />
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              {/* Manufacturers */}
              {results.manufacturers.length > 0 && (
                <div className="p-5 space-y-3">
                  <p className="text-xs font-semibold text-[#66685f]">
                    Manufacturers ({results.manufacturers.length})
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {results.manufacturers.map((m) => (
                      <Link
                        key={m.id}
                        href={`/manufacturers/${m.slug}`}
                        onClick={() => setSearchOpen(false)}
                        className="px-3 py-1.5 bg-[#f7f5f0] border border-[#d6d3ca] hover:border-[#b73529] text-xs font-medium text-[#20211d] transition-colors"
                      >
                        {m.name}
                        <span className="text-[#6d7065] ml-1.5">{m.originGroup}</span>
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {/* Historical Icons */}
              {results.milestones.length > 0 && (
                <div className="p-5 space-y-3">
                  <p className="text-xs font-semibold text-[#66685f]">
                    Automotive History ({results.milestones.length})
                  </p>
                  <div className="grid sm:grid-cols-2 gap-2">
                    {results.milestones.map((h) => (
                      <Link
                        key={h.id}
                        href={`/history?decade=${encodeURIComponent(h.decade)}`}
                        onClick={() => setSearchOpen(false)}
                        className="flex items-center gap-3 px-3 py-2 bg-[#f7f5f0] border border-[#e5e2d9] hover:border-[#b73529] transition-colors"
                      >
                        <Clock className="h-3.5 w-3.5 text-[#b73529] shrink-0" />
                        <div className="min-w-0">
                          <p className="text-xs font-medium text-[#20211d] truncate">
                            {h.manufacturerName} {h.modelName}
                          </p>
                          <p className="text-xs text-[#66685f]">
                            {h.year} · {h.productionPeriod}
                          </p>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
