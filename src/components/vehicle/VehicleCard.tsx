"use client";

import Link from "next/link";
import { ArrowUpRight, GitCompare, Heart } from "lucide-react";
import type { Vehicle } from "@/types/archive";
import { getPrimaryVariant, getVehicleHref, getVehicleSlugKey } from "@/lib/vehicle-helpers";
import { useArchiveStore } from "@/store/archive-store";
import { cn, cardThumbUrl, formatInrLakh, formatPriceRange, safeImageFallback } from "@/lib/utils";
import { useEffect, useState } from "react";

interface VehicleCardProps {
 vehicle: Vehicle;
 showCompare?: boolean;
}

export function VehicleCard({ vehicle, showCompare = true }: VehicleCardProps) {
 const [mounted, setMounted] = useState(false);
 const [imgSrc, setImgSrc] = useState(vehicle.heroImageUrl);

 const primary = getPrimaryVariant(vehicle);
 const gen = vehicle.generations[0];
 const favKey = `${vehicle.manufacturerSlug}/${vehicle.slug}/${gen.modelYear}`;
 const slugKey = getVehicleSlugKey(vehicle);

 const favourites = useArchiveStore((s) => s.favourites);
 const compareList = useArchiveStore((s) => s.compareList);
 const toggleFavourite = useArchiveStore((s) => s.toggleFavourite);
 const toggleCompare = useArchiveStore((s) => s.toggleCompare);

 useEffect(() => setMounted(true), []);

 const isFav = mounted && favourites.includes(favKey);
 const isCmp = mounted && compareList.includes(slugKey);

 return (
    <article className="archive-vehicle-card group flex flex-col">
      {/* Studio Image */}
      <Link
 href={getVehicleHref(vehicle)}
 className="archive-card-image relative aspect-[16/10] w-full overflow-hidden block"
      >
        <img
 src={cardThumbUrl(imgSrc)}
 alt={vehicle.photoMatchStatus === "pending-photo" ? `Exterior photo pending for ${vehicle.name}` : vehicle.heroImageAlt}
 loading="lazy"
 decoding="async"
 onError={() => {
   if (imgSrc.includes("/thumbs/")) setImgSrc(vehicle.heroImageUrl);
   else setImgSrc(safeImageFallback(`${vehicle.manufacturerName} ${vehicle.name}`));
 }}
 className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
 />

        {/* Status / Year / Photo Match Tag */}
        <div className="absolute top-3 left-3 flex flex-wrap items-center gap-1.5">
          <span className="px-2.5 py-1 bg-[#f7f5f0]/95 backdrop-blur-sm border border-[#d4d1c7] text-xs font-medium tracking-normal text-[#20211d] tabular-nums">
            {gen.modelYear}
          </span>
          {vehicle.photoMatchStatus === "pre-facelift-reference" && (
            <span className="px-2 py-1 bg-amber-50/95 border border-amber-300 text-xs font-medium tracking-normal text-amber-900">
              Pre-Facelift Ref
            </span>
          )}
          {vehicle.photoMatchStatus === "global-equivalent" && (
            <span className="px-2 py-1 bg-sky-50/95 border border-sky-300 text-xs font-medium tracking-normal text-sky-900">
              Global Twin
            </span>
          )}
          {vehicle.status !== "Active" && (
            <span className="px-2.5 py-1 bg-[#b73529]/95 border border-[#b73529] text-xs font-medium tracking-normal text-white">
              {vehicle.status}
            </span>
          )}
        </div>
      </Link>

      {/* Content */}
      <div className="archive-card-content flex-1 flex flex-col">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs tracking-normal text-ink-secondary">
              {vehicle.manufacturerName}
            </p>
            <Link href={getVehicleHref(vehicle)}>
              <h3 className="font-display text-xl font-medium tracking-tight text-ink-primary mt-1 transition-colors">
                {vehicle.name}
              </h3>
            </Link>
          </div>
          <button
 type="button"
 onClick={() => toggleFavourite(favKey)}
 className={cn(
              "p-2 border transition-colors shrink-0",
 isFav
                ? "border-crimson/60 bg-crimson-muted text-crimson"
 : "border-hairline text-ink-muted hover:text-ink-primary hover:border-hairline-strong"
            )}
 aria-label={isFav ? "Remove from favourites" : "Add to favourites"}
          >
            <Heart className={cn("h-3.5 w-3.5", isFav && "fill-current")} />
          </button>
        </div>

        {/* Spec strip */}
        <div className="mt-4 pt-4 border-t border-hairline grid grid-cols-3 gap-3 text-xs">
          <div>
            <p className="text-xs tracking-normal text-ink-muted">
 Body
            </p>
            <p className="text-ink-primary mt-0.5 truncate">{vehicle.bodyType}</p>
          </div>
          <div>
            <p className="text-xs tracking-normal text-ink-muted">
 Fuel
            </p>
            <p className="text-ink-primary mt-0.5 truncate">{primary.fuelType}</p>
          </div>
          <div>
            <p className="text-xs tracking-normal text-ink-muted">
 Power
            </p>
            <p className="text-ink-primary mt-0.5 tabular-nums">
              {primary.powerPs ? `${primary.powerPs} PS` : primary.powerBhp ? `${primary.powerBhp} bhp` : "N/A"}
            </p>
          </div>
        </div>

        {/* Price + Actions */}
        <div className="mt-auto pt-5 flex items-end justify-between gap-3">
          <div>
            <p className="text-xs tracking-normal text-ink-muted">
              {primary.priceType} · {primary.priceDate}
            </p>
            <p className="font-display text-base font-medium text-ink-primary tabular-nums mt-0.5">
              {primary.priceMinInr != null
                ? formatPriceRange(primary.priceMinInr, primary.priceMaxInr)
                : vehicle.marketPriceReference
                  ? "From " + formatInrLakh(vehicle.marketPriceReference.amount)
                  : "Price not verified"}
            </p>
            {vehicle.marketPriceReference && primary.priceMinInr == null && <p className="text-xs text-ink-muted">{vehicle.marketPriceReference.date}</p>}
          </div>

          <div className="flex items-center gap-2">
            {showCompare && (
              <button
 type="button"
 onClick={() => toggleCompare(slugKey)}
 className={cn(
                  "p-2 border transition-colors",
 isCmp
                    ? "border-crimson bg-crimson-muted text-crimson"
 : "border-hairline text-ink-secondary hover:text-ink-primary hover:border-hairline-strong"
                )}
 title={isCmp ? "Remove from comparison" : "Add to comparison"}
 aria-label={isCmp ? "Remove from comparison" : "Add to comparison"}
              >
                <GitCompare className="h-3.5 w-3.5" />
              </button>
            )}
            <Link
              href={getVehicleHref(vehicle)}
              className="inline-flex items-center gap-1.5 px-3 py-2 border border-hairline hover:border-crimson hover:bg-crimson hover:text-white text-xs font-medium tracking-normal text-ink-primary transition-colors"
            >
              <span>Inspect</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
