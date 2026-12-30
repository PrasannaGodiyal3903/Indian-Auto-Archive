import { MANUFACTURERS } from "./manufacturers";
import { VEHICLES } from "./vehicles";
import { HISTORICAL_MILESTONES } from "./history";
import { EDITORIAL_STORIES } from "./editorial";
import type { FilterState, Manufacturer, Vehicle } from "@/types/archive";

export { MANUFACTURERS, ORIGIN_GROUPS, BODY_CATEGORIES, PRICE_SEGMENTS } from "./manufacturers";
export { VEHICLES } from "./vehicles";
export { HISTORICAL_MILESTONES, DECADES } from "./history";
export { EDITORIAL_STORIES } from "./editorial";
export { MARKET_LAUNCHES, LAUNCH_CATEGORIES, getLaunchesByCategory } from "./launches";

export function isActiveRetailStatus(status: Vehicle["status"]): boolean {
  return status === "Active" || status === "Newly Launched";
}

export function getVehicleByRoute(
  manufacturerSlug: string,
  modelSlug: string,
  year?: number
): { vehicle: Vehicle; generationIndex: number } | null {
  const vehicle = VEHICLES.find(
    (v) =>
      v.manufacturerSlug === manufacturerSlug.toLowerCase() &&
      v.slug === modelSlug.toLowerCase()
  );
  if (!vehicle) return null;
  if (year == null) return { vehicle, generationIndex: 0 };
  const idx = vehicle.generations.findIndex((g) => g.modelYear === year);
  return idx >= 0 ? { vehicle, generationIndex: idx } : null;
}

export function getManufacturerBySlug(slug: string): Manufacturer | undefined {
  return MANUFACTURERS.find((m) => m.slug === slug.toLowerCase());
}

export function getVehicleSlugKey(vehicle: Vehicle): string {
  return `${vehicle.manufacturerSlug}-${vehicle.slug}`;
}

export function getVehicleBySlugKey(slugKey: string): Vehicle | undefined {
  return VEHICLES.find((v) => `${v.manufacturerSlug}-${v.slug}` === slugKey);
}

export function getPrimaryVariant(vehicle: Vehicle) {
  const gen = vehicle.generations[0];
  return (
    gen.variants.find((v) => v.isReferenceVariant) ?? gen.variants[0]
  );
}

export function getVehicleHref(vehicle: Vehicle, modelYear?: number): string {
  const yr = modelYear ?? vehicle.generations[0]?.modelYear ?? vehicle.introductionYear;
  return `/cars/${vehicle.manufacturerSlug}/${vehicle.slug}/${yr}`;
}

export function filterAndSortVehicles(filters: Partial<FilterState> & { status?: string }): Vehicle[] {
  const q = (filters.query ?? "").trim().toLowerCase();
  const statusFilter = filters.status ?? "retail";

  let list = VEHICLES.filter((vehicle) => {
    if (statusFilter === "retail") {
      if (!isActiveRetailStatus(vehicle.status)) return false;
    } else if (statusFilter !== "All" && vehicle.status !== statusFilter) {
      return false;
    }
    const gen = vehicle.generations[0];
    const primary = getPrimaryVariant(vehicle);

    if (q) {
      const searchable = [
        vehicle.name,
        vehicle.manufacturerName,
        vehicle.bodyType,
        vehicle.segment,
        gen.name,
        gen.generationCode,
        ...gen.variants.flatMap((v) => [
          v.name,
          v.trimLevel,
          v.engineLabel,
          v.fuelType,
          v.transmission,
        ]),
      ]
        .join(" ")
        .toLowerCase();
      if (!searchable.includes(q)) return false;
    }

    if (
      filters.manufacturer &&
      filters.manufacturer !== "All" &&
      vehicle.manufacturerSlug !== filters.manufacturer
    ) {
      return false;
    }

    if (filters.bodyType && filters.bodyType !== "All") {
      const matchesPrimary = vehicle.bodyType === filters.bodyType;
      const matchesSecondary = vehicle.secondaryCategories?.includes(
        filters.bodyType as Vehicle["bodyType"]
      );
      if (!matchesPrimary && !matchesSecondary) return false;
    }

    if (filters.fuelType && filters.fuelType !== "All") {
      const hasFuel = gen.variants.some((v) => v.fuelType === filters.fuelType);
      if (!hasFuel) return false;
    }

    if (filters.transmission && filters.transmission !== "All") {
      const t = filters.transmission.toLowerCase();
      const hasTrans = gen.variants.some((v) =>
        v.transmission.toLowerCase().includes(t)
      );
      if (!hasTrans) return false;
    }

    if (filters.seating && filters.seating !== "All") {
      const s = Number(filters.seating);
      if (primary.seatingCapacity !== s) return false;
    }

    if (filters.priceSegment && filters.priceSegment !== "All") {
      const p = primary.priceMinInr;
      if (p == null) return false;
      if (filters.priceSegment === "under-10" && p >= 1000000) return false;
      if (filters.priceSegment === "10-20" && (p < 1000000 || p >= 2000000)) return false;
      if (filters.priceSegment === "20-50" && (p < 2000000 || p >= 5000000)) return false;
      if (filters.priceSegment === "50-100" && (p < 5000000 || p >= 10000000)) return false;
      if (filters.priceSegment === "over-100" && p < 10000000) return false;
    }

    if (filters.minPrice != null && primary.priceMinInr != null) {
      if (primary.priceMinInr < filters.minPrice) return false;
    }

    if (filters.maxPrice != null && primary.priceMinInr != null) {
      if (primary.priceMinInr > filters.maxPrice) return false;
    }

    return true;
  });

  switch (filters.sort) {
    case "price-asc":
      list = [...list].sort(
        (a, b) =>
          (getPrimaryVariant(a).priceMinInr ?? Number.MAX_SAFE_INTEGER) -
          (getPrimaryVariant(b).priceMinInr ?? Number.MAX_SAFE_INTEGER)
      );
      break;
    case "price-desc":
      list = [...list].sort(
        (a, b) =>
          (getPrimaryVariant(b).priceMinInr ?? 0) -
          (getPrimaryVariant(a).priceMinInr ?? 0)
      );
      break;
    case "power-desc":
      list = [...list].sort(
        (a, b) =>
          (getPrimaryVariant(b).powerBhp ?? 0) -
          (getPrimaryVariant(a).powerBhp ?? 0)
      );
      break;
    case "recent":
      list = [...list].sort(
        (a, b) => (a.recentlyAddedRank ?? 99) - (b.recentlyAddedRank ?? 99)
      );
      break;
    case "alpha":
      list = [...list].sort((a, b) =>
        `${a.manufacturerName} ${a.name}`.localeCompare(
          `${b.manufacturerName} ${b.name}`
        )
      );
      break;
    default:
      list = [...list].sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured));
  }

  return list;
}

export function globalSearch(query: string) {
  const q = query.trim().toLowerCase();
  if (!q) {
    return {
      vehicles: VEHICLES.slice(0, 4),
      manufacturers: MANUFACTURERS.slice(0, 6),
      milestones: HISTORICAL_MILESTONES.slice(0, 4),
    };
  }
  return {
    vehicles: filterAndSortVehicles({ query: q }),
    manufacturers: MANUFACTURERS.filter(
      (m) =>
        m.name.toLowerCase().includes(q) ||
        m.country.toLowerCase().includes(q) ||
        m.originGroup.toLowerCase().includes(q) ||
        m.notableModels.some((model) => model.toLowerCase().includes(q))
    ),
    milestones: HISTORICAL_MILESTONES.filter(
      (h) =>
        h.modelName.toLowerCase().includes(q) ||
        h.manufacturerName.toLowerCase().includes(q) ||
        String(h.year).includes(q) ||
        h.engineInfo.toLowerCase().includes(q)
    ),
  };
}

export function getArchiveStats() {
  const totalVariants = VEHICLES.reduce(
    (sum, v) =>
      sum + v.generations.reduce((gSum, g) => gSum + g.variants.length, 0),
    0
  );
  return {
    manufacturers: MANUFACTURERS.length,
    vehicles: VEHICLES.length,
    variants: totalVariants,
    historicalIcons: HISTORICAL_MILESTONES.length,
    stories: EDITORIAL_STORIES.length,
  };
}
