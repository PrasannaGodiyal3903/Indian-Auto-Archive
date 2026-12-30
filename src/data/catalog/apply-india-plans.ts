import type { FuelType, Vehicle, VehicleVariant } from "@/types/archive";
import hyundaiPlans from "./hyundai-india-plans.json";

type Option = { engine: string; gearbox: string; trims: string[]; seats?: number };
type Plan = { source: string; options: Option[] };
const plans: Record<string, Plan> = hyundaiPlans;

// Manufacturer-rated figures from the linked India performance pages.
const outputs: Record<string, [number, number, number]> = {
  "venue|Kappa 1.2 l MPi petrol": [83, 113.8, 1197],
  "venue|Kappa 1.0 l Turbo GDi petrol": [120, 172, 998],
  "venue|U2 1.5 l CRDi diesel": [116, 250, 1493],
  "i20|1.2 l Kappa Petrol": [83, 113.8, 1197],
  "aura|1.2 Bi-fuel Kappa petrol with Hy-CNG MT": [69, 95.2, 1197],
  "creta|1.5 l Mpi Petrol": [115, 144, 1497],
  "creta|1.5 l U2 CRDi diesel": [116, 250, 1493],
  "creta|1.5 l turbo GDi petrol": [160, 253, 1482],
  "verna|1.5 l MPi petrol": [115, 143.8, 1497],
  "verna|1.5 l Turbo GDi Petrol": [160, 253, 1482],
  "grand-i10-nios|1.2 l Kappa petrol manual": [83, 113.8, 1197],
  "grand-i10-nios|1.2 Kappa Petrol AMT": [83, 113.8, 1197],
  "grand-i10-nios|1.2 l Bi-fuel Kappa petrol with Hy-CNG Duo MT": [69, 95.2, 1197],
  "aura|1.2 l Kappa petrol manual": [83, 113.8, 1197],
  "aura|1.2 l Kappa petrol AMT": [83, 113.8, 1197],
  "alcazar|1.5l Turbo GDi petrol": [160, 253, 1482],
  "alcazar|1.5l U2 CRDi diesel": [116, 250, 1493],
  "exter|1.2 Kappa petrol": [83, 113.8, 1197],
  "exter|1.2 l Bi-fuel Kappa petrol with CNG": [69, 95.2, 1197],
};
const gearNames: Record<string, string> = {
  IVT: "Intelligent variable transmission (IVT)", DCT: "7-speed dual-clutch automatic",
  AT: "6-speed automatic", AMT: "5-speed automated manual",
};
function gearbox(slug: string, option: Option) {
  if (option.gearbox === "MT") {
    const six = ["creta", "verna", "alcazar"].includes(slug) ||
      (slug === "venue" && !option.engine.includes("1.2"));
    return (six ? "6" : "5") + "-speed manual";
  }
  return gearNames[option.gearbox] ?? option.gearbox;
}

export function applyIndiaPlans(vehicle: Vehicle): Vehicle {
  if (vehicle.manufacturerSlug !== "hyundai" || vehicle.status !== "Active") return vehicle;
  const plan = plans[vehicle.slug];
  if (!plan) return vehicle;
  return { ...vehicle, generations: vehicle.generations.map((gen, generationIndex) => {
    if (generationIndex !== 0) return gen;
    const base = gen.variants[0];
    const source = { sourceName: "Hyundai India engine and trim plan", sourceUrl: plan.source,
      verificationDate: "2026-05-26", claimType: "Official" as const };
    const variants = plan.options.map((option, index): VehicleVariant => {
      const label = option.engine;
      const fuelType: FuelType = /CNG/i.test(label) ? "CNG" : /diesel/i.test(label) ? "Diesel" : /turbo/i.test(label) ? "Turbo Petrol" : "Petrol";
      const output = outputs[vehicle.slug + "|" + label];
      const transmission = gearbox(vehicle.slug, option);
      return { ...base, id: vehicle.id + "-india-" + index, name: label + " · " + transmission,
        trimLevel: option.trims.join(", "), availableTrims: option.trims,
        engineLabel: label, fuelType, transmission, seatingCapacity: option.seats ?? base.seatingCapacity,
        powerPs: output?.[0] ?? null, powerBhp: null, torqueNm: output?.[1] ?? null,
        displacementCc: output?.[2] ?? null, priceMinInr: null, priceMaxInr: null, priceType: "Unavailable",
        mileageKmpl: null, mileageType: "Unavailable", isReferenceVariant: index === 0,
        keyHighlights: [], specifications: [
          { id: vehicle.id + "-engine-" + index, category: "Engine", name: "Engine", value: label, attribution: source },
          { id: vehicle.id + "-gear-" + index, category: "Transmission", name: "Gearbox", value: transmission, attribution: source },
          { id: vehicle.id + "-trim-" + index, category: "Engine", name: "Available trims", value: option.trims.join(", "), attribution: source },
          ...(output ? [{ id: vehicle.id + "-output-" + index, category: "Engine" as const, name: "Manufacturer-rated output", value: output[0] + " PS / " + output[1] + " Nm", attribution: source }] : []),
        ] };
    });
    return { ...gen, variants, sources: [source, ...gen.sources.filter(s => s.sourceUrl !== plan.source)] };
  }) };
}


