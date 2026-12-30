"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, ChevronLeft, ChevronRight, GitCompare, Heart, Maximize2, X } from "lucide-react";
import type { GalleryCategory, Vehicle, VehicleGeneration } from "@/types/archive";
import { useArchiveStore } from "@/store/archive-store";
import { cn, formatInrLakh, safeImageFallback } from "@/lib/utils";
import { VariantExplorer } from "@/components/vehicle/VariantExplorer";
import { ColourSelector } from "@/components/vehicle/ColourSelector";

interface RelatedVehicleSummary {
  id: string;
  name: string;
  manufacturerName: string;
  href: string;
  heroImageUrl: string;
  rawHeroImageUrl: string;
  heroImageAlt: string;
}

const GALLERY_TABS: GalleryCategory[] = ["Exterior", "Interior", "Technology", "Details"];

const STATUS_BADGES: Record<string, string> = {
  Active: "bg-emerald-50 text-emerald-800 border-emerald-200",
  "Newly Launched": "bg-sky-50 text-sky-900 border-sky-200",
  Upcoming: "bg-amber-50 text-amber-900 border-amber-300",
  Discontinued: "bg-rose-50 text-rose-800 border-rose-200",
  Historical: "bg-stone-100 text-stone-700 border-stone-300",
  "Fleet Only": "bg-indigo-50 text-indigo-800 border-indigo-200",
  "On Hold / Unconfirmed": "bg-stone-100 text-stone-700 border-stone-300",
};

export function VehicleDetailView({
  vehicle,
  generation,
  relatedVehicles = [],
}: {
  vehicle: Vehicle;
  generation: VehicleGeneration;
  relatedVehicles?: RelatedVehicleSummary[];
}) {
  const [variantIndex, setVariantIndex] = useState(() =>
    Math.max(0, generation.variants.findIndex((v) => v.isReferenceVariant))
  );
  const [galleryTab, setGalleryTab] = useState<GalleryCategory>("Exterior");
  const [assetIndex, setAssetIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [expanded, setExpanded] = useState<string[]>([
    "Engine",
    "Transmission",
    "Performance",
    "Dimensions",
    "Safety",
    "Infotainment",
    "Comfort",
  ]);
  const [failed, setFailed] = useState(false);

  const variant = generation.variants[variantIndex] ?? generation.variants[0];
  const favouriteKey = `${vehicle.manufacturerSlug}/${vehicle.slug}/${generation.modelYear}`;
  const compareKey = `${vehicle.manufacturerSlug}-${vehicle.slug}`;
  const { favourites, compareList, toggleFavourite, toggleCompare } = useArchiveStore();

  const imageAssets = useMemo(
    () => generation.assets.filter((a) => a.type === "image"),
    [generation.assets]
  );

  const categorized = useMemo(() => {
    const out: Record<GalleryCategory, typeof imageAssets> = {
      Exterior: [],
      Interior: [],
      Technology: [],
      Details: [],
    };
    for (const a of imageAssets) {
      const cat: GalleryCategory =
        a.galleryCategory ??
        (a.viewType === "Interior" || a.viewType === "Dashboard"
          ? "Interior"
          : a.viewType === "Wheels" || a.viewType === "Headlights" || a.viewType === "Taillights"
            ? "Details"
            : "Exterior");
      out[cat].push(a);
    }
    return out;
  }, [imageAssets]);

  const tabAssets = categorized[galleryTab];
  const asset = tabAssets[assetIndex] ?? tabAssets[0];

  // Keyboard navigation for full-screen lightbox
  useEffect(() => {
    if (!lightboxOpen || tabAssets.length === 0) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxOpen(false);
      if (e.key === "ArrowRight") setAssetIndex((i) => (i + 1) % tabAssets.length);
      if (e.key === "ArrowLeft") setAssetIndex((i) => (i - 1 + tabAssets.length) % tabAssets.length);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightboxOpen, tabAssets.length]);

  const categories = Array.from(new Set(variant.specifications.map((s) => s.category)));
  const toggleCategory = (category: string) =>
    setExpanded((cur) =>
      cur.includes(category) ? cur.filter((c) => c !== category) : [...cur, category]
    );

  const mileage = variant.mileageKmpl;
  const mileageLabel = mileage
    ? /km|kWh|kg/i.test(mileage)
      ? mileage
      : `${mileage} km/l`
    : "Not officially disclosed";

  const metrics = [
    [
      "Power",
      variant.powerPs
        ? `${variant.powerPs} PS`
        : variant.powerBhp
          ? `${variant.powerBhp} bhp`
          : "Not officially disclosed",
    ],
    ["Torque", variant.torqueNm ? `${variant.torqueNm} Nm` : "Not officially disclosed"],
    [variant.mileageType === "Range (ARAI)" ? "Claimed range" : "Efficiency", mileageLabel],
    ["Seats", variant.seatingCapacity ? String(variant.seatingCapacity) : "Not officially disclosed"],
  ];

  const related = relatedVehicles;

  const handleSelectColorAsset = (url: string) => {
    const idx = categorized.Exterior.findIndex((a) => a.url === url);
    if (idx >= 0) {
      setGalleryTab("Exterior");
      setAssetIndex(idx);
      setFailed(false);
    }
  };

  const isDiscontinued = vehicle.status === "Discontinued" || vehicle.status === "Historical";

  return (
    <main className="detail-editorial font-sans">
      <div className="detail-breadcrumb">
        <Link href="/explore">Archive</Link>
        <span>/</span>
        <Link href={`/manufacturers/${vehicle.manufacturerSlug}`}>
          {vehicle.manufacturerName}
        </Link>
        <span>/</span>
        <span>
          {vehicle.name} ({generation.modelYear})
        </span>
      </div>

      {/* Explicit status banner for discontinued / fleet / upcoming */}
      {vehicle.status !== "Active" && (
        <div
          className={cn(
            "mb-6 px-4 py-3 border text-sm flex flex-wrap items-center justify-between gap-2",
            STATUS_BADGES[vehicle.status] ?? "bg-stone-100 border-stone-200 text-stone-800"
          )}
        >
          <span>
            <strong>{vehicle.status}</strong>
            {vehicle.discontinuedDate ? ` (${vehicle.discontinuedDate})` : ""}
            {vehicle.status === "Discontinued" &&
              " — No longer sold new in the private retail market. Shown with last recorded details."}
            {vehicle.status === "Fleet Only" &&
              " — Available exclusively for commercial / fleet operators."}
            {vehicle.status === "Upcoming" &&
              " — Officially announced / previewed; not yet on retail sale as of 29 December 2026."}
          </span>
          {vehicle.replacedBySlug && (
            <Link
              href={`/cars/${vehicle.manufacturerSlug}/${vehicle.replacedBySlug}/2026`}
              className="underline font-semibold"
            >
              View replacement →
            </Link>
          )}
        </div>
      )}

      <div className="detail-layout">
        <div className="detail-visual">
          {/* Prominent Exterior / Interior / Technology / Details Toggle Buttons */}
          <div className="flex flex-wrap gap-2 mb-4" role="tablist" aria-label="Vehicle photo categories">
            {GALLERY_TABS.filter((tab) => tab === "Exterior" || tab === "Interior" || categorized[tab].length > 0).map((tab) => {
              const count = categorized[tab].length;
              const label = tab === "Exterior" ? "Exterior Photos" : tab === "Interior" ? "Interior Photos" : tab;
              return (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={galleryTab === tab}
                  onClick={() => {
                    setGalleryTab(tab);
                    setAssetIndex(0);
                    setFailed(false);
                  }}
                  className={cn(
                    "px-4 py-2 rounded-full text-sm font-semibold border transition-colors",
                    galleryTab === tab
                      ? "bg-[#b73529] border-[#b73529] text-white"
                      : count > 0
                        ? "bg-white border-[#20211d]/30 text-[#20211d] hover:border-[#20211d]"
                        : "bg-[#f0eee7] border-[#d4d1c7] text-[#6d7065] hover:border-[#20211d]"
                  )}
                >
                  {label} ({count})
                </button>
              );
            })}
          </div>

          <div className="detail-media">
            {tabAssets.length > 0 && asset ? (
              <div className="detail-media-stage relative group">
                <img
                  src={failed ? safeImageFallback(vehicle.name) : asset.url}
                  alt={asset.caption}
                  onError={() => setFailed(true)}
                />
                <button
                  type="button"
                  onClick={() => setLightboxOpen(true)}
                  className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#f7f5f0]/95 border border-[#c9c6bc] rounded-full text-xs font-medium text-[#20211d] hover:bg-[#20211d] hover:text-white transition-colors"
                  aria-label="Open full-screen image viewer"
                >
                  <Maximize2 className="h-3.5 w-3.5" />
                  Full screen
                </button>
              </div>
            ) : (
              <div className="detail-media-stage flex flex-col items-center justify-center p-8 text-center text-[#56584e]">
                <p className="font-semibold text-[#20211d]">
                  {galleryTab} images currently unavailable
                </p>
                <p className="text-sm mt-1.5 max-w-md">
                  Explore the manufacturer’s model page for additional views.
                </p>
                {vehicle.officialUrl && <a className="mt-3 underline" href={vehicle.officialUrl} target="_blank" rel="noopener noreferrer">Visit manufacturer</a>}
              </div>
            )}

            {asset && (
              <div className="detail-media-caption">
                <div>
                  <strong>
                    {galleryTab} · {asset.viewType}
                  </strong>
                  <p>
                    {asset.mediaKind ?? "Photograph"} · {asset.attributionAuthor ?? vehicle.manufacturerName} ({asset.licenseInformation})
                  </p>
                </div>
                {asset.sourceUrl && (
                  <a href={asset.sourceUrl} target="_blank" rel="noopener noreferrer">
                    Image source <ArrowUpRight size={15} />
                  </a>
                )}
              </div>
            )}
          </div>

          {tabAssets.length > 1 && (
            <div className="detail-thumbnails">
              {tabAssets.map((a, i) => (
                <button
                  key={a.id}
                  type="button"
                  aria-label={a.viewType}
                  aria-pressed={i === assetIndex}
                  onClick={() => {
                    setAssetIndex(i);
                    setFailed(false);
                  }}
                >
                  <img src={a.url} alt={a.caption} loading="lazy" />
                  <span>{a.viewType}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        <aside className="detail-intro">
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <p className="journal-kicker">
              <i /> {vehicle.manufacturerName} / {generation.modelYear}
            </p>
            <span
              className={cn(
                "px-2.5 py-0.5 rounded-full text-xs font-semibold border",
                STATUS_BADGES[vehicle.status] ?? "bg-stone-100 text-stone-700 border-stone-200"
              )}
            >
              {vehicle.status}
            </span>
          </div>

          <h1>{vehicle.name}</h1>
          <p className="detail-generation">{generation.name}</p>
          <p className="detail-summary">
            {generation.editorialSummary || vehicle.description}
          </p>

          <div className="detail-actions">
            <button type="button" onClick={() => toggleFavourite(favouriteKey)}>
              <Heart
                size={16}
                fill={favourites.includes(favouriteKey) ? "currentColor" : "none"}
              />
              {favourites.includes(favouriteKey) ? "Saved" : "Save"}
            </button>
            <button type="button" onClick={() => toggleCompare(compareKey)}>
              <GitCompare size={16} />
              {compareList.includes(compareKey) ? "In comparison" : "Compare"}
            </button>
          </div>

          <div className="detail-price">
            <small>
              {vehicle.marketPriceReference ? "Model starting price · " + vehicle.marketPriceReference.date : isDiscontinued ? "Last recorded ex-showroom" : variant.priceType}{" "}
              {variant.priceMinInr ? `· ${variant.priceCity}` : ""}
            </small>
            <strong>
              {vehicle.marketPriceReference ? formatInrLakh(vehicle.marketPriceReference.amount) : variant.priceMinInr
                ? formatInrLakh(variant.priceMinInr)
                : "Not officially disclosed"}
            </strong>
            <span>{vehicle.marketPriceReference?.source ? <a href={vehicle.marketPriceReference.source} target="_blank" rel="noopener noreferrer">Price reference ↗</a> : variant.name}</span>
          </div>

          <div className="detail-metrics">
            {metrics.map(([label, value]) => (
              <div key={label}>
                <small>{label}</small>
                <strong className="text-base">{value}</strong>
              </div>
            ))}
          </div>

          <p className="text-xs text-[#66685f] mt-4">
            Last verified: {vehicle.lastVerifiedDate ?? "2026-12-29"} · Ex-showroom prices exclude registration, insurance, and local taxes.
          </p>
        </aside>
      </div>

      {/* Variant Explorer (with side-by-side trim comparison) */}
      <VariantExplorer
        variants={generation.variants}
        selectedIndex={variantIndex}
        onSelectIndex={setVariantIndex}
        colors={generation.paintOptions}
        isDiscontinued={isDiscontinued}
      />

      {/* Specifications */}
      <section className="detail-section">
        <p className="journal-kicker">
          <i /> Technical dossier
        </p>
        <h2>Specifications</h2>
        {categories.length > 0 ? (
          <div className="spec-accordions">
            {categories.map((category) => (
              <div key={category}>
                <button
                  type="button"
                  aria-expanded={expanded.includes(category)}
                  onClick={() => toggleCategory(category)}
                >
                  {category}
                  <span>{expanded.includes(category) ? "−" : "+"}</span>
                </button>
                {expanded.includes(category) && (
                  <dl>
                    {variant.specifications
                      .filter((s) => s.category === category)
                      .map((s) => (
                        <div key={s.id}>
                          <dt>{s.name}</dt>
                          <dd>
                            {s.value}
                            {s.unit ? ` ${s.unit}` : ""}
                          </dd>
                        </div>
                      ))}
                  </dl>
                )}
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-4 text-sm text-[#56584e]">
            Detailed specification rows are not officially disclosed yet for this variant.
          </p>
        )}
      </section>

      {/* Interactive Colour Selector */}
      <ColourSelector
        colors={generation.paintOptions}
        variants={generation.variants}
        assets={imageAssets}
        selectedVariantId={variant?.id}
        onSelectColorAsset={handleSelectColorAsset}
      />

      {/* Generation & Sources */}
      <section className="detail-section detail-context">
        <div>
          <p className="journal-kicker">
            <i /> Generation
          </p>
          <h2>{generation.name}</h2>
          <p>{generation.platformArchitecture}</p>
          <p>{generation.faceliftInformation}</p>
          {generation.safetyRating && (
            <p className="mt-2 font-medium text-[#20211d]">
              {generation.safetyRating.authority} · {generation.safetyRating.testYear} ·{" "}
              {generation.safetyRating.adultScore}
            </p>
          )}
        </div>
        <div>
          <p className="journal-kicker">
            <i /> References
          </p>
          <h2>Sources</h2>
          {generation.sources.map((s, i) => (
            <p key={i} className="mb-1.5">
              {s.sourceUrl ? (
                <a href={s.sourceUrl} target="_blank" rel="noopener noreferrer">
                  {s.sourceName} ↗
                </a>
              ) : (
                s.sourceName
              )}
              <small> · {s.claimType ?? "Reference"}</small>
            </p>
          ))}
        </div>
      </section>

      {/* Related Vehicles */}
      {related.length > 0 && (
        <section className="detail-section">
          <p className="journal-kicker">
            <i /> Explore more
          </p>
          <h2>Related vehicles</h2>
          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {related.map((rv) => (
              <Link
                key={rv.id}
                href={rv.href}
                className="bg-white border border-[#d6d3ca] overflow-hidden group"
              >
                <div className="aspect-[16/10] bg-[#e9e6dd] overflow-hidden">
                  <img
                    src={rv.heroImageUrl}
                    alt={rv.heroImageAlt}
                    loading="lazy"
                    onError={(e) => {
                      const img = e.currentTarget;
                      if (img.src !== rv.rawHeroImageUrl) {
                        img.src = rv.rawHeroImageUrl;
                      }
                    }}
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                  />
                </div>
                <div className="p-4">
                  <p className="text-xs text-[#66685f]">{rv.manufacturerName}</p>
                  <p className="text-base font-semibold mt-0.5">{rv.name}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Full-Screen Lightbox Viewer */}
      {lightboxOpen && asset && (
        <div
          className="fixed inset-0 z-[120] bg-black/95 text-white flex flex-col justify-between p-5"
          role="dialog"
          aria-modal="true"
          aria-label="Full-screen image viewer"
        >
          <div className="flex items-center justify-between gap-4">
            <div className="text-sm">
              <strong>
                {vehicle.manufacturerName} {vehicle.name}
              </strong>{" "}
              · {galleryTab} · {asset.viewType} ({assetIndex + 1}/{tabAssets.length})
            </div>
            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              className="p-2 rounded-full bg-white/10 hover:bg-white/20"
              aria-label="Close full-screen viewer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="flex-1 flex items-center justify-center relative my-4 min-h-0">
            {tabAssets.length > 1 && (
              <button
                type="button"
                onClick={() => setAssetIndex((i) => (i - 1 + tabAssets.length) % tabAssets.length)}
                className="absolute left-2 p-3 rounded-full bg-white/10 hover:bg-white/20"
                aria-label="Previous image"
              >
                <ChevronLeft className="h-6 w-6" />
              </button>
            )}
            <img
              src={asset.url}
              alt={asset.caption}
              className="max-h-full max-w-full object-contain"
            />
            {tabAssets.length > 1 && (
              <button
                type="button"
                onClick={() => setAssetIndex((i) => (i + 1) % tabAssets.length)}
                className="absolute right-2 p-3 rounded-full bg-white/10 hover:bg-white/20"
                aria-label="Next image"
              >
                <ChevronRight className="h-6 w-6" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-white/80">
            <span>
              {asset.caption} · {asset.attributionAuthor ?? vehicle.manufacturerName} ({asset.licenseInformation})
            </span>
            {asset.sourceUrl && (
              <a
                href={asset.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="underline hover:text-white inline-flex items-center gap-1"
              >
                Open original source <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            )}
          </div>
        </div>
      )}
    </main>
  );
}
