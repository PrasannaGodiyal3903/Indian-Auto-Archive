"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Calendar, Clock } from "lucide-react";
import { LAUNCH_CATEGORIES, MARKET_LAUNCHES, VEHICLES } from "@/data";
import { cn } from "@/lib/utils";

const STATUS_STYLES: Record<string, string> = {
  Launched: "bg-emerald-50 text-emerald-800 border-emerald-200",
  Announced: "bg-sky-50 text-sky-800 border-sky-200",
  Upcoming: "bg-amber-50 text-amber-800 border-amber-200",
  "Deliveries Pending": "bg-sky-50 text-sky-800 border-sky-200",
  Discontinued: "bg-rose-50 text-rose-800 border-rose-200",
  "Price Revised": "bg-indigo-50 text-indigo-800 border-indigo-200",
};

export default function LaunchesPage() {
  const [category, setCategory] = useState<string>("All");

  const filtered = useMemo(() => {
    if (category === "All") return MARKET_LAUNCHES;
    return MARKET_LAUNCHES.filter(
      (l) => l.category === category || l.categories?.includes(category as typeof l.category)
    );
  }, [category]);

  const linkedVehicle = (mfrSlug: string, vSlug?: string) => {
    if (!vSlug) return null;
    return VEHICLES.find((v) => v.manufacturerSlug === mfrSlug && v.slug === vSlug) ?? null;
  };

  return (
    <main className="bg-[#f7f5f0] text-[#20211d] min-h-screen font-sans">
      <div className="max-w-[1600px] mx-auto px-5 md:px-10 lg:px-16 pb-24">
        <header className="pt-6 pb-10 border-b border-[#d4d1c7]">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-[13px] font-semibold text-[#b73529] mb-2">
                Indian Automotive Launch Tracker
              </p>
              <h1 className="text-4xl sm:text-5xl md:text-6xl font-semibold tracking-[-0.03em] leading-[1.04]">
                Launches &amp; Market Updates
              </h1>
              <p className="text-base md:text-lg text-[#56584e] mt-3 max-w-2xl leading-relaxed">
                Verified launches, announcements, facelifts, new variants, price revisions, and discontinuations across India. Reference date: 29 December 2026.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Link
                href="/history"
                className="px-4 py-2 rounded-full bg-white border border-[#d4d1c7] text-sm font-medium hover:border-[#20211d] transition-colors"
              >
                Historical Archive
              </Link>
              <Link
                href="/admin/market-data"
                className="px-4 py-2 rounded-full bg-[#20211d] text-[#f7f5f0] text-sm font-medium hover:bg-[#b73529] transition-colors"
              >
                Data Pipeline Status
              </Link>
            </div>
          </div>
        </header>

        {/* 9-Category Filter Pills */}
        <nav
          className="py-6 flex flex-wrap gap-2 border-b border-[#d4d1c7]"
          aria-label="Filter launches by category"
        >
          {["All", ...LAUNCH_CATEGORIES].map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={cn(
                "px-4 py-2 rounded-full text-sm font-medium border transition-colors",
                category === cat
                  ? "bg-[#20211d] border-[#20211d] text-[#f7f5f0]"
                  : "bg-white border-[#d4d1c7] text-[#4d4f46] hover:border-[#20211d] hover:text-[#20211d]"
              )}
            >
              {cat}
            </button>
          ))}
        </nav>

        <p className="text-sm text-[#64665c] pt-6">
          Showing {filtered.length} verified {filtered.length === 1 ? "record" : "records"}
        </p>

        {/* Launch Cards */}
        <div className="pt-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
          {filtered.map((item) => {
            const veh = linkedVehicle(item.manufacturerSlug, item.vehicleSlug);
            const coverUrl =
              item.imageUrl ?? (veh && !veh.heroImageUrl.startsWith("data:") ? veh.heroImageUrl : null);

            return (
              <article
                key={item.id}
                className="bg-white border border-[#d6d3ca] overflow-hidden flex flex-col"
              >
                {coverUrl && (
                  <div className="relative aspect-[16/9] bg-[#e9e6dd] overflow-hidden">
                    <img
                      src={coverUrl}
                      alt={`${item.manufacturer} ${item.modelName}`}
                      loading="lazy"
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}

                <div className="p-6 flex-1 flex flex-col">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                    <span
                      className={cn(
                        "px-2.5 py-0.5 rounded-full text-xs font-semibold border",
                        STATUS_STYLES[item.launchStatus] ?? "bg-stone-100 text-stone-700 border-stone-200"
                      )}
                    >
                      {item.launchStatus}
                    </span>
                    <span className="text-xs font-medium text-[#66685f]">
                      {item.category}
                    </span>
                  </div>

                  <p className="text-xs font-semibold text-[#b73529]">
                    {item.manufacturer}
                  </p>
                  <h2 className="text-2xl font-semibold tracking-[-0.02em] mt-0.5">
                    {item.modelName}
                  </h2>

                  <p className="text-sm font-medium text-[#20211d] mt-2">
                    {item.startingPriceLabel ?? "Not officially disclosed"}
                  </p>
                  <p className="text-sm text-[#56584e] mt-1">{item.powertrain}</p>

                  <p className="text-[15px] text-[#45473f] leading-relaxed mt-3">
                    {item.summary}
                  </p>

                  {/* Separated event dates */}
                  <div className="mt-4 pt-4 border-t border-[#e5e2d9] grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
                    {item.announcementDate && (
                      <div>
                        <p className="text-[#6d7065]">Announced</p>
                        <p className="font-medium text-[#20211d] mt-0.5">{item.announcementDate}</p>
                      </div>
                    )}
                    {item.revealDate && (
                      <div>
                        <p className="text-[#6d7065]">Revealed</p>
                        <p className="font-medium text-[#20211d] mt-0.5">{item.revealDate}</p>
                      </div>
                    )}
                    {item.bookingStartDate && (
                      <div>
                        <p className="text-[#6d7065]">Bookings</p>
                        <p className="font-medium text-[#20211d] mt-0.5">{item.bookingStartDate}</p>
                      </div>
                    )}
                    {item.launchDate && (
                      <div>
                        <p className="text-[#6d7065]">{item.launchStatus === "Discontinued" ? "Discontinued" : "Launch"}</p>
                        <p className="font-medium text-[#20211d] mt-0.5">{item.launchDate}</p>
                      </div>
                    )}
                    {item.expectedLaunchDate && (
                      <div>
                        <p className="text-[#6d7065]">Expected Launch</p>
                        <p className="font-medium text-[#20211d] mt-0.5">{item.expectedLaunchDate}</p>
                      </div>
                    )}
                    {item.deliveryStartDate && (
                      <div>
                        <p className="text-[#6d7065]">Deliveries</p>
                        <p className="font-medium text-[#20211d] mt-0.5">{item.deliveryStartDate}</p>
                      </div>
                    )}
                  </div>

                  {item.keySpecs.length > 0 && (
                    <ul className="mt-4 space-y-1 text-sm text-[#4e5047]">
                      {item.keySpecs.slice(0, 4).map((sp) => (
                        <li key={sp} className="flex items-start gap-2">
                          <span className="text-[#b73529] mt-1">•</span>
                          <span>{sp}</span>
                        </li>
                      ))}
                    </ul>
                  )}

                  <div className="mt-auto pt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#e5e2d9]">
                    <div className="flex flex-wrap items-center gap-3 text-xs text-[#66685f]">
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5" />
                        Verified {item.lastVerifiedDate}
                      </span>
                      {item.sourceLinks.slice(0, 2).map((src) => (
                        <a
                          key={src.title}
                          href={src.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="underline hover:text-[#b73529] inline-flex items-center gap-0.5"
                        >
                          {src.title.split("—")[0].trim()}
                          <ArrowUpRight className="h-3 w-3" />
                        </a>
                      ))}
                    </div>

                    {veh && (
                      <Link
                        href={`/cars/${veh.manufacturerSlug}/${veh.slug}/${veh.generations[0].modelYear}`}
                        className="inline-flex items-center gap-1 text-sm font-semibold text-[#b73529] hover:underline"
                      >
                        View vehicle
                        <ArrowUpRight className="h-4 w-4" />
                      </Link>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        <div className="mt-12 p-5 bg-[#eceae2] border border-[#d4d1c7] flex flex-wrap items-center justify-between gap-4 text-sm text-[#4d4f46]">
          <span className="inline-flex items-center gap-2">
            <Clock className="h-4 w-4 text-[#b73529]" />
            Automated discovery workflow scheduled daily (news/launches), weekly (catalog/prices), and monthly (full audit).
          </span>
          <Link href="/admin/market-data" className="font-semibold text-[#20211d] underline">
            Inspect refresh pipeline
          </Link>
        </div>
      </div>
    </main>
  );
}
