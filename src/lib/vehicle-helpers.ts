import type { Vehicle } from "@/types/archive";

export function getVehicleSlugKey(vehicle: Vehicle): string {
  return `${vehicle.manufacturerSlug}-${vehicle.slug}`;
}

export function getPrimaryVariant(vehicle: Vehicle) {
  const gen = vehicle.generations[0];
  return gen.variants.find((v) => v.isReferenceVariant) ?? gen.variants[0];
}

export function getVehicleHref(vehicle: Vehicle, modelYear?: number): string {
  const yr = modelYear ?? vehicle.generations[0]?.modelYear ?? vehicle.introductionYear;
  return `/cars/${vehicle.manufacturerSlug}/${vehicle.slug}/${yr}`;
}
