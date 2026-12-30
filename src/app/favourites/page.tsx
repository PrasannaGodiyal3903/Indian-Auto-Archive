"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Heart } from "lucide-react";
import { VEHICLES } from "@/data";
import { useArchiveStore } from "@/store/archive-store";
import { VehicleCard } from "@/components/vehicle/VehicleCard";

export default function FavouritesPage() {
 const [mounted, setMounted] = useState(false);
 const favourites = useArchiveStore((s) => s.favourites);

 useEffect(() => setMounted(true), []);

 const savedVehicles = VEHICLES.filter((v) =>
 v.generations.some((g) =>
 favourites.includes(`${v.manufacturerSlug}/${v.slug}/${g.modelYear}`)
    )
  );

 return (
    <div className="bg-obsidian pt-24 pb-20 min-h-screen">
      <div className="max-w-[1440px] mx-auto px-5 md:px-10">
        <div className="pb-10 border-b border-hairline">
          <p className="eyebrow-accent mb-3">Personal Garage</p>
          <h1 className="font-display text-4xl md:text-6xl font-medium tracking-tight text-ink-primary">
 Saved Favourites
          </h1>
          <p className="text-sm text-ink-secondary mt-3">
 Stored locally in your browser so your bookmarked vehicles remain ready for inspection and comparison.
          </p>
        </div>

        <div className="pt-10">
          {!mounted ? (
            <p className="text-xs text-ink-muted">Loading saved garage...</p>
          ) : savedVehicles.length === 0 ? (
            <div className="p-16 bg-graphite border border-hairline text-center space-y-4">
              <Heart className="h-8 w-8 text-crimson/60 mx-auto" />
              <p className="font-display text-2xl text-ink-primary">Your garage is empty</p>
              <p className="text-sm text-ink-secondary">
 Bookmark any vehicle across the archive to keep its verified dossier handy.
              </p>
              <Link
 href="/explore"
 className="inline-block px-5 py-2.5 bg-crimson text-white text-xs tracking-normal"
              >
 Explore Archive
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {savedVehicles.map((v) => (
                <VehicleCard key={v.id} vehicle={v} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
