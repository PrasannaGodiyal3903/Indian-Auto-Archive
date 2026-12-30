import type { BodyType, FuelType, Vehicle, VehicleStatus, VehicleVariant } from "@/types/archive";

const TODAY = "2026-12-29";

type SpecRow = {
  id: string;
  category: "Engine" | "Transmission" | "Performance" | "Dimensions" | "Safety" | "Infotainment" | "Comfort";
  name: string;
  value: string;
  unit?: string;
};

function makeVehicle(opts: {
  id: string;
  mfrId: string;
  mfrSlug: string;
  mfrName: string;
  name: string;
  slug: string;
  bodyType: BodyType;
  segment: string;
  introYear: number;
  status: VehicleStatus;
  availabilityCategory?: Vehicle["availabilityCategory"];
  discontinuedYear?: number | null;
  discontinuedDate?: string | null;
  replacedBySlug?: string;
  replacesSlug?: string;
  tagline: string;
  description: string;
  modelYear: number;
  genName: string;
  genCode: string;
  platform?: string;
  officialUrl?: string;
  sourceName: string;
  sourceUrl: string;
  variants: Partial<VehicleVariant>[];
  specs?: SpecRow[];
  isHistoricalIcon?: boolean;
}): Vehicle {
  const defaultVariant = (v: Partial<VehicleVariant>, idx: number): VehicleVariant => ({
    id: v.id ?? `${opts.id}-var-${idx}`,
    name: v.name ?? "Standard",
    trimLevel: v.trimLevel ?? v.name ?? "Standard",
    modelYear: opts.modelYear,
    engineLabel: v.engineLabel ?? "Not officially disclosed",
    fuelType: (v.fuelType ?? "Petrol") as FuelType,
    transmission: v.transmission ?? "Not officially disclosed",
    driveType: v.driveType ?? "Not officially disclosed",
    priceMinInr: v.priceMinInr ?? null,
    priceMaxInr: v.priceMaxInr ?? v.priceMinInr ?? null,
    priceType: v.priceType ?? (v.priceMinInr ? "Ex-showroom" : "Unavailable"),
    priceCity: v.priceCity ?? (v.priceMinInr ? "India (Ex-showroom)" : "Not officially disclosed"),
    priceDate: v.priceDate ?? TODAY,
    powerBhp: v.powerBhp ?? null,
    powerPs: v.powerPs ?? null,
    torqueNm: v.torqueNm ?? null,
    displacementCc: v.displacementCc ?? null,
    mileageKmpl: v.mileageKmpl ?? null,
    mileageType: v.mileageType ?? (v.mileageKmpl ? "Range (ARAI)" : "Unavailable"),
    zeroToHundredSec: v.zeroToHundredSec ?? null,
    topSpeedKmph: v.topSpeedKmph ?? null,
    kerbWeightKg: v.kerbWeightKg ?? null,
    seatingCapacity: v.seatingCapacity ?? 5,
    bootSpaceL: v.bootSpaceL ?? null,
    groundClearanceMm: v.groundClearanceMm ?? null,
    isReferenceVariant: idx === 0,
    keyHighlights: v.keyHighlights ?? [],
    specifications: v.specifications ?? opts.specs ?? [],
  });

  return {
    id: opts.id,
    manufacturerId: opts.mfrId,
    manufacturerSlug: opts.mfrSlug,
    manufacturerName: opts.mfrName,
    name: opts.name,
    slug: opts.slug,
    bodyType: opts.bodyType,
    segment: opts.segment,
    introductionYear: opts.introYear,
    discontinuedYear: opts.discontinuedYear ?? null,
    discontinuedDate: opts.discontinuedDate ?? null,
    status: opts.status,
    availabilityCategory: opts.availabilityCategory ?? (opts.status === "Fleet Only" ? "Commercial / Fleet" : opts.status === "Upcoming" ? "Announced" : opts.status === "Discontinued" || opts.status === "Historical" ? "Not On Sale" : "Private Retail"),
    officialUrl: opts.officialUrl ?? opts.sourceUrl,
    lastVerifiedDate: TODAY,
    replacedBySlug: opts.replacedBySlug,
    replacesSlug: opts.replacesSlug,
    tagline: opts.tagline,
    description: opts.description,
    isFeatured: opts.status === "Newly Launched",
    isHistoricalIcon: opts.isHistoricalIcon ?? false,
    heroImageUrl: "",
    heroImageAlt: `${opts.mfrName} ${opts.name}`,
    heroImageCredit: "Verified photograph pending",
    photoMatchStatus: "pending-photo",
    generations: [
      {
        id: `gen-${opts.id}-${opts.modelYear}`,
        name: opts.genName,
        generationCode: opts.genCode,
        modelYear: opts.modelYear,
        startYear: opts.introYear,
        endYear: opts.discontinuedYear ?? null,
        faceliftInformation: opts.description,
        platformArchitecture: opts.platform ?? "Not officially disclosed",
        editorialSummary: opts.tagline,
        hasVerified3DModel: false,
        model3DNote: "3D Showroom is currently a work in progress.",
        paintOptions: [],
        assets: [],
        sources: [
          {
            sourceName: opts.sourceName,
            sourceUrl: opts.sourceUrl,
            verificationDate: TODAY,
            claimType: "Official",
          },
        ],
        variants: opts.variants.map((v, i) => defaultVariant(v, i)),
      },
    ],
  };
}

export const OVERHAUL_2026_VEHICLES: Vehicle[] = [
  // === DECEMBER 2026 NEW LAUNCHES & SEPARATIONS ===
  makeVehicle({
    id: "veh-honda-alpha",
    mfrId: "mfr-honda",
    mfrSlug: "honda",
    mfrName: "Honda",
    name: "Alpha",
    slug: "alpha",
    bodyType: "Electric Vehicle",
    segment: "Midsize Electric SUV",
    introYear: 2026,
    status: "Newly Launched",
    tagline: "Honda's first battery-electric SUV for India — 51.3 kWh, 502 km ARAI range, and BaaS option.",
    description:
      "Launched December 2, 2026 and built at Honda's Tapukara, Rajasthan plant for domestic sales and export. Available outright (₹18.99–20.99 lakh) or with Battery-as-a-Service (₹10.89 lakh + ₹3.89/km). Deliveries start January 2027.",
    modelYear: 2026,
    genName: "First Generation (India BEV)",
    genCode: "Tapukara BEV",
    sourceName: "Honda Cars India — Official Launch Release",
    sourceUrl: "https://www.hondacarindia.com/",
    specs: [
      { id: "ha-e1", category: "Engine", name: "Battery Capacity", value: "51.3", unit: "kWh" },
      { id: "ha-p1", category: "Performance", name: "Claimed Range (ARAI)", value: "502", unit: "km" },
      { id: "ha-p2", category: "Performance", name: "DC Fast Charging (15–80%)", value: "~32 min (90 kW DC)" },
      { id: "ha-s1", category: "Safety", name: "Airbags & ADAS", value: "6 Airbags, Level-2 ADAS, 360° Camera, VSA, All-wheel Discs" },
      { id: "ha-i1", category: "Infotainment", name: "Touchscreen", value: "12.9-inch Wireless CarPlay / Android Auto" },
    ],
    variants: [
      { name: "Core", fuelType: "Electric", transmission: "1-Speed Automatic", driveType: "FWD", engineLabel: "51.3 kWh Electric Motor", powerBhp: 162.26, powerPs: 163, torqueNm: 196, priceMinInr: 1899000, priceMaxInr: 1899000, mileageKmpl: "502 km", keyHighlights: ["Also available via BaaS at ₹10.89 L + ₹3.89/km", "6 airbags standard"] },
      { name: "Pro", fuelType: "Electric", transmission: "1-Speed Automatic", driveType: "FWD", engineLabel: "51.3 kWh Electric Motor", powerBhp: 162.26, powerPs: 163, torqueNm: 196, priceMinInr: null, mileageKmpl: "502 km", keyHighlights: ["12.9-inch infotainment", "Connected tech"] },
      { name: "Ultra", fuelType: "Electric", transmission: "1-Speed Automatic", driveType: "FWD", engineLabel: "51.3 kWh Electric Motor", powerBhp: 162.26, powerPs: 163, torqueNm: 196, priceMinInr: 2099000, priceMaxInr: 2099000, mileageKmpl: "502 km", keyHighlights: ["18-inch alloys", "Foldable boot table", "Ventilated front seats"] },
    ],
  }),
  makeVehicle({
    id: "veh-jsw-combat",
    mfrId: "mfr-jsw-motors",
    mfrSlug: "jsw-motors",
    mfrName: "JSW Motors",
    name: "Combat",
    slug: "combat",
    bodyType: "Hybrid Vehicle",
    segment: "Plug-in Hybrid Adventure SUV",
    introYear: 2026,
    status: "Newly Launched",
    tagline: "India's first locally manufactured dual-motor PHEV SUV — 354 bhp, 590 Nm, 1,100+ km combined range.",
    description:
      "Debut vehicle from JSW Motors (standalone from JSW MG Motor India), built in Chhatrapati Sambhajinagar, Maharashtra. Pairs a 1.5L turbo-petrol with dual electric motors and an 18.4 kWh LFP battery. Related to the Chery Jetour T2 globally.",
    modelYear: 2026,
    genName: "First Generation (India PHEV)",
    genCode: "Chhatrapati Sambhajinagar PHEV",
    sourceName: "Autocar India — JSW Combat Launch",
    sourceUrl: "https://www.autocarindia.com/",
    specs: [
      { id: "jc-e1", category: "Engine", name: "Powertrain", value: "1.5L Turbo Petrol + Dual Electric Motors + 18.4 kWh LFP" },
      { id: "jc-p1", category: "Performance", name: "EV-Only Range (ARAI)", value: "89", unit: "km" },
      { id: "jc-p2", category: "Performance", name: "Combined Claimed Range", value: "1,100+", unit: "km" },
      { id: "jc-d1", category: "Dimensions", name: "Ground Clearance / Boot", value: "205 mm / 580 L" },
      { id: "jc-s1", category: "Safety", name: "Safety Suite", value: "6 Airbags, Level-2+ ADAS, 540° Camera" },
    ],
    variants: [
      { name: "JX5", fuelType: "Hybrid", transmission: "Dedicated Hybrid Automatic", driveType: "FWD", engineLabel: "1.5T PHEV (18.4 kWh LFP)", powerBhp: 354, torqueNm: 590, priceMinInr: 4099000, priceMaxInr: 4099000, mileageKmpl: "89 km EV (ARAI)", groundClearanceMm: 205, bootSpaceL: 580, keyHighlights: ["20-inch alloy wheels", "Sony audio & panoramic sunroof"] },
      { name: "JX7", fuelType: "Hybrid", transmission: "Dedicated Hybrid Automatic", driveType: "FWD", engineLabel: "1.5T PHEV (18.4 kWh LFP)", powerBhp: 354, torqueNm: 590, priceMinInr: 4299000, priceMaxInr: 4299000, mileageKmpl: "89 km EV (ARAI)", groundClearanceMm: 205, bootSpaceL: 580, keyHighlights: ["Top-spec trim", "Level-2+ ADAS & ventilated seats"] },
    ],
  }),
  makeVehicle({
    id: "veh-tata-xpres-t-ev",
    mfrId: "mfr-tata",
    mfrSlug: "tata",
    mfrName: "Tata Motors",
    name: "Xpres-T EV",
    slug: "xpres-t-ev",
    bodyType: "Electric Vehicle",
    segment: "Commercial / Fleet Electric Sedan",
    introYear: 2021,
    status: "Fleet Only",
    availabilityCategory: "Commercial / Fleet",
    replacesSlug: "tigor",
    tagline: "Dedicated fleet and commercial electric sedan derived from the Tigor architecture.",
    description:
      "Offered exclusively to fleet, cab-aggregator, corporate, and government operators under Tata's Xpres commercial sub-brand — strictly separated from the discontinued private Tigor and the new private Tata Aeris.",
    modelYear: 2026,
    genName: "Xpres Fleet Lineup",
    genCode: "M1 Commercial EV",
    sourceName: "Tata Motors Fleet — Xpres-T EV",
    sourceUrl: "https://www.tatamotors.com/",
    specs: [
      { id: "xt-e1", category: "Engine", name: "Battery Options", value: "24 kWh / 32 kWh Lithium-ion" },
      { id: "xt-p1", category: "Performance", name: "Claimed Range", value: "213 km (24 kWh) / 315–391 km (32 kWh)" },
      { id: "xt-d1", category: "Dimensions", name: "Ground Clearance", value: "170", unit: "mm" },
      { id: "xt-s1", category: "Safety", name: "Standard Safety", value: "Dual Airbags, ABS + EBD, Rear Parking Sensors" },
    ],
    variants: [
      { name: "24 kWh Fleet", fuelType: "Electric", transmission: "1-Speed Automatic", driveType: "FWD", engineLabel: "24 kWh Commercial EV", powerBhp: 41, torqueNm: 114, priceMinInr: 1304000, priceMaxInr: 1304000, priceType: "Ex-showroom", priceCity: "New Delhi (Fleet)", mileageKmpl: "213 km", groundClearanceMm: 170 },
      { name: "32 kWh Extended Fleet", fuelType: "Electric", transmission: "1-Speed Automatic", driveType: "FWD", engineLabel: "32 kWh Commercial EV", powerBhp: 41, torqueNm: 114, priceMinInr: null, mileageKmpl: "315–391 km", groundClearanceMm: 170 },
    ],
  }),
  makeVehicle({
    id: "veh-mahindra-beacon",
    mfrId: "mfr-mahindra",
    mfrSlug: "mahindra",
    mfrName: "Mahindra",
    name: "Beacon",
    slug: "beacon",
    bodyType: "Electric Vehicle",
    segment: "Upcoming Flagship 3-Row Electric SUV",
    introYear: 2027,
    status: "Upcoming",
    availabilityCategory: "Announced",
    tagline: "Announced December 2026 — flagship 7-seater INGLO EV SUV set for global reveal on January 11, 2027.",
    description:
      "Previously codenamed BE.07, the Mahindra Beacon is an upcoming >4.7 m 3-row flagship electric SUV teased with frameless windows, soft-close doors, and camera-based digital ORVMs. NOT yet launched as of December 29, 2026.",
    modelYear: 2027,
    genName: "First Generation (Announced / Reveal Jan 11, 2027)",
    genCode: "INGLO BE.07",
    platform: "Mahindra INGLO Born-Electric Platform",
    sourceName: "Mahindra Official Teaser — Beacon",
    sourceUrl: "https://auto.mahindra.com/",
    specs: [
      { id: "mb-e1", category: "Engine", name: "Expected Battery", value: "Not officially disclosed (expected ~70 / 79 kWh)" },
      { id: "mb-d1", category: "Dimensions", name: "Seating / Length", value: "7-Seater / >4,700 mm (teased)" },
      { id: "mb-c1", category: "Comfort", name: "Teased Features", value: "Frameless windows, soft-close doors, camera ORVMs" },
    ],
    variants: [
      { name: "Production Spec (Reveal Jan 11, 2027)", fuelType: "Electric", transmission: "1-Speed Automatic", driveType: "Not officially disclosed", engineLabel: "INGLO Born-Electric", seatingCapacity: 7, priceType: "Unavailable" },
    ],
  }),
  makeVehicle({
    id: "veh-mercedes-benz-glc-electric",
    mfrId: "mfr-mercedes",
    mfrSlug: "mercedes-benz",
    mfrName: "Mercedes-Benz",
    name: "GLC Electric",
    slug: "glc-electric",
    bodyType: "Electric Vehicle",
    segment: "Locally Assembled Electric Luxury SUV",
    introYear: 2026,
    status: "Newly Launched",
    tagline: "GLC 400 4MATIC — 94 kWh, 483 bhp, 711 km WLTP range, assembled at Chakan, Pune.",
    description:
      "Launched November 2026 in India at ₹78.50 lakh ex-showroom. Built on an 800-volt architecture with up to 330 kW DC fast charging (10–80% in ~22 minutes), MBUX Hyperscreen, and standard AMG Line styling.",
    modelYear: 2026,
    genName: "GLC 400 4MATIC (EQ Technology)",
    genCode: "800V Local CKD",
    sourceName: "CarWale — Mercedes-Benz GLC Electric India",
    sourceUrl: "https://www.carwale.com/",
    specs: [
      { id: "ge-e1", category: "Engine", name: "Battery Capacity", value: "94", unit: "kWh" },
      { id: "ge-p1", category: "Performance", name: "WLTP Range", value: "711", unit: "km (WLTP)" },
      { id: "ge-p2", category: "Performance", name: "DC Fast Charge", value: "330 kW (10–80% in ~22 min)" },
      { id: "ge-p3", category: "Performance", name: "0–100 km/h", value: "4.3", unit: "sec" },
      { id: "ge-d1", category: "Dimensions", name: "Boot / Frunk", value: "570 L + 128 L frunk" },
      { id: "ge-s1", category: "Safety", name: "Safety", value: "9 Airbags, Level-2 ADAS, Auto-Park" },
    ],
    variants: [
      { name: "GLC 400 4MATIC AMG Line", fuelType: "Electric", transmission: "1-Speed Automatic", driveType: "AWD", engineLabel: "94 kWh Dual-Motor 4MATIC", powerBhp: 483, powerPs: 490, torqueNm: 800, priceMinInr: 7850000, priceMaxInr: 7850000, mileageKmpl: "711 km (WLTP)", zeroToHundredSec: 4.3, topSpeedKmph: 210, bootSpaceL: 570 },
    ],
  }),

  // === TESLA INDIA (ENTERED JULY 2025) ===
  makeVehicle({
    id: "veh-tesla-model-y",
    mfrId: "mfr-tesla",
    mfrSlug: "tesla",
    mfrName: "Tesla",
    name: "Model Y",
    slug: "model-y",
    bodyType: "Electric Vehicle",
    segment: "Premium Electric Crossover SUV",
    introYear: 2025,
    status: "Active",
    availabilityCategory: "CBU Import",
    tagline: "Tesla's debut Indian-market vehicle — refreshed RWD and 6-seat Model Y L AWD.",
    description:
      "Tesla officially entered India in July 2025 with experience centers in Mumbai, New Delhi, and Gurugram. The 2026 Indian lineup consists of the refreshed Model Y Premium RWD (₹50.89 L, 16-inch screen, 500 km WLTP) and the 6-seat Model Y L Premium AWD (₹61.99 L).",
    modelYear: 2026,
    genName: "Juniper Refresh (India 2026)",
    genCode: "Model Y / Model Y L",
    sourceName: "CarWale — Tesla Model Y India 2026",
    sourceUrl: "https://www.carwale.com/",
    variants: [
      { name: "Premium RWD", fuelType: "Electric", transmission: "1-Speed Automatic", driveType: "RWD", engineLabel: "Single-Motor RWD EV", priceMinInr: 5089000, priceMaxInr: 5089000, mileageKmpl: "500 km (WLTP)", seatingCapacity: 5, keyHighlights: ["16-inch touchscreen", "Zen Grey minimalist interior"] },
      { name: "Model Y L Premium AWD (6-seat)", fuelType: "Electric", transmission: "1-Speed Automatic", driveType: "AWD", engineLabel: "Dual-Motor AWD EV", priceMinInr: 6199000, priceMaxInr: 6199000, seatingCapacity: 6, keyHighlights: ["3-row 6-seater layout", "Dual-motor AWD"] },
    ],
  }),

  // === VINFAST INDIA (ENTERED SEPT 2025) ===
  makeVehicle({
    id: "veh-vinfast-vf-6",
    mfrId: "mfr-vinfast",
    mfrSlug: "vinfast",
    mfrName: "VinFast",
    name: "VF 6",
    slug: "vf-6",
    bodyType: "Electric Vehicle",
    segment: "Compact Electric SUV",
    introYear: 2025,
    status: "Active",
    tagline: "Thoothukudi-built 59.6 kWh compact electric SUV with 5-star Bharat NCAP safety.",
    description: "Locally assembled in Tamil Nadu with a 59.6 kWh battery, 12.9-inch touchscreen, Level-2 ADAS, dual-zone AC, and ventilated front seats.",
    modelYear: 2026,
    genName: "India-Spec First Generation",
    genCode: "VF 6 (Thoothukudi)",
    sourceName: "VinFast India Official",
    sourceUrl: "https://vinfastauto.in/",
    variants: [
      { name: "Base / Earth", fuelType: "Electric", transmission: "1-Speed Automatic", driveType: "FWD", engineLabel: "59.6 kWh Electric Motor", powerPs: 177, torqueNm: 250, priceMinInr: 1819000, priceMaxInr: 1819000, mileageKmpl: "463 km" },
      { name: "Plus", fuelType: "Electric", transmission: "1-Speed Automatic", driveType: "FWD", engineLabel: "59.6 kWh Electric Motor", powerPs: 204, torqueNm: 310, priceMinInr: 2009000, priceMaxInr: 2009000, mileageKmpl: "468 km", zeroToHundredSec: 8.89 },
    ],
  }),
  makeVehicle({
    id: "veh-vinfast-vf-7",
    mfrId: "mfr-vinfast",
    mfrSlug: "vinfast",
    mfrName: "VinFast",
    name: "VF 7",
    slug: "vf-7",
    bodyType: "Electric Vehicle",
    segment: "Mid-Size Performance Electric SUV",
    introYear: 2025,
    status: "Active",
    tagline: "Flagship VinFast India SUV offering up to 353 PS AWD and 532 km claimed range.",
    description: "Assembled in Thoothukudi with 59.6 kWh and 70.8 kWh packs, panoramic glass roof, flush handles, Level-2 ADAS, and 5-star Bharat NCAP rating.",
    modelYear: 2026,
    genName: "India-Spec First Generation",
    genCode: "VF 7 (Thoothukudi)",
    sourceName: "VinFast India Official",
    sourceUrl: "https://vinfastauto.in/",
    variants: [
      { name: "2WD (59.6 kWh)", fuelType: "Electric", transmission: "1-Speed Automatic", driveType: "FWD", engineLabel: "59.6 kWh Electric Motor", powerBhp: 204, torqueNm: 310, priceMinInr: 2299000, priceMaxInr: 2299000, mileageKmpl: "438 km" },
      { name: "AWD (70.8 kWh)", fuelType: "Electric", transmission: "1-Speed Automatic", driveType: "AWD", engineLabel: "70.8 kWh Dual-Motor AWD", powerPs: 353, torqueNm: 500, priceMinInr: 2809000, priceMaxInr: 2809000, mileageKmpl: "532 km", zeroToHundredSec: 5.8 },
    ],
  }),
  makeVehicle({
    id: "veh-vinfast-vf-mpv-7",
    mfrId: "mfr-vinfast",
    mfrSlug: "vinfast",
    mfrName: "VinFast",
    name: "VF MPV 7",
    slug: "vf-mpv-7",
    bodyType: "MUV",
    segment: "3-Row Electric Family MPV",
    introYear: 2026,
    status: "Active",
    tagline: "60.13 kWh 3-row electric MPV with 517 km ARAI-certified range and 2,840 mm wheelbase.",
    description: "Designed for Indian families with theatre-style 3-row seating, 1,240 L folded cargo space, 360° camera, and ADAS.",
    modelYear: 2026,
    genName: "India-Spec First Generation",
    genCode: "VF MPV 7",
    sourceName: "VinFast India Official",
    sourceUrl: "https://vinfastauto.in/",
    variants: [
      { name: "Standard (60.13 kWh)", fuelType: "Electric", transmission: "1-Speed Automatic", driveType: "FWD", engineLabel: "60.13 kWh Electric Motor", powerBhp: 201.2, torqueNm: 280, priceMinInr: 2039000, priceMaxInr: 2039000, mileageKmpl: "517 km", seatingCapacity: 7 },
    ],
  }),
  makeVehicle({
    id: "veh-vinfast-limo-green",
    mfrId: "mfr-vinfast",
    mfrSlug: "vinfast",
    mfrName: "VinFast",
    name: "Limo Green",
    slug: "limo-green",
    bodyType: "MUV",
    segment: "Commercial Electric Fleet MPV",
    introYear: 2026,
    status: "Fleet Only",
    availabilityCategory: "Commercial / Fleet",
    tagline: "Fleet-focused electric MPV variant tailored for commercial operators in India.",
    description: "Positioned alongside the private VF MPV 7 for commercial and fleet buyers.",
    modelYear: 2026,
    genName: "Fleet Lineup",
    genCode: "Limo Green",
    sourceName: "CarDekho — VinFast India Lineup",
    sourceUrl: "https://www.cardekho.com/",
    variants: [{ name: "Fleet Spec", fuelType: "Electric", transmission: "1-Speed Automatic", driveType: "FWD", engineLabel: "Electric MPV", seatingCapacity: 7 }],
  }),
  makeVehicle({
    id: "veh-vinfast-vf-5",
    mfrId: "mfr-vinfast",
    mfrSlug: "vinfast",
    mfrName: "VinFast",
    name: "VF 5",
    slug: "vf-5",
    bodyType: "Electric Vehicle",
    segment: "Upcoming Compact Electric Crossover",
    introYear: 2027,
    status: "Upcoming",
    availabilityCategory: "Announced",
    tagline: "Previewed compact EV slated to slot below VF 6 in India.",
    description: "Upcoming affordable electric hatchback/crossover previewed by VinFast for India expansion.",
    modelYear: 2027,
    genName: "Previewed for India",
    genCode: "VF 5",
    sourceName: "Autocar India — VinFast India Roadmap",
    sourceUrl: "https://www.autocarindia.com/",
    variants: [{ name: "India Spec (Pending)", fuelType: "Electric", transmission: "1-Speed Automatic", driveType: "FWD" }],
  }),
  makeVehicle({
    id: "veh-vinfast-vf-3",
    mfrId: "mfr-vinfast",
    mfrSlug: "vinfast",
    mfrName: "VinFast",
    name: "VF 3",
    slug: "vf-3",
    bodyType: "Electric Vehicle",
    segment: "Upcoming Micro Electric SUV",
    introYear: 2027,
    status: "Upcoming",
    availabilityCategory: "Announced",
    tagline: "Ultra-compact electric city car previewed for future Indian launch.",
    description: "Entry-level urban electric micro-SUV previewed for India.",
    modelYear: 2027,
    genName: "Previewed for India",
    genCode: "VF 3",
    sourceName: "ZigWheels — VinFast VF 3 Preview",
    sourceUrl: "https://www.zigwheels.com/",
    variants: [{ name: "India Spec (Pending)", fuelType: "Electric", transmission: "1-Speed Automatic", driveType: "RWD", seatingCapacity: 4 }],
  }),

  // === LUXURY, SUPERCAR & ULTRA-LUXURY BRANDS IN INDIA ===
  makeVehicle({ id: "veh-ferrari-purosangue", mfrId: "mfr-ferrari", mfrSlug: "ferrari", mfrName: "Ferrari", name: "Purosangue", slug: "purosangue", bodyType: "Luxury SUV", segment: "V12 Performance SUV", introYear: 2023, status: "Active", availabilityCategory: "CBU Import", tagline: "Ferrari's first four-door, four-seat V12 masterpiece.", description: "Naturally aspirated 6.5L V12 grand touring utility flagship offered in India via official allocation.", modelYear: 2026, genName: "F175", genCode: "F175", sourceName: "Ferrari India", sourceUrl: "https://www.ferrari.com/", variants: [{ name: "6.5L V12 AWD", fuelType: "Petrol", transmission: "8-speed DCT", driveType: "AWD", displacementCc: 6496, powerPs: 725, torqueNm: 716, seatingCapacity: 4 }] }),
  makeVehicle({ id: "veh-ferrari-296-gtb", mfrId: "mfr-ferrari", mfrSlug: "ferrari", mfrName: "Ferrari", name: "296 GTB", slug: "296-gtb", bodyType: "Sports Car", segment: "V6 Plug-in Hybrid Berlinetta", introYear: 2022, status: "Active", availabilityCategory: "CBU Import", tagline: "Twin-turbo V6 PHEV mid-engine berlinetta.", description: "120-degree V6 paired with axial-flux electric motor delivering 830 CV combined.", modelYear: 2026, genName: "F171", genCode: "F171", sourceName: "Ferrari India", sourceUrl: "https://www.ferrari.com/", variants: [{ name: "3.0L V6 PHEV", fuelType: "Hybrid", transmission: "8-speed DCT", driveType: "RWD", powerPs: 830, torqueNm: 740, seatingCapacity: 2 }] }),
  makeVehicle({ id: "veh-ferrari-roma", mfrId: "mfr-ferrari", mfrSlug: "ferrari", mfrName: "Ferrari", name: "Roma", slug: "roma", bodyType: "Sports Car", segment: "V8 Grand Tourer", introYear: 2020, status: "Active", availabilityCategory: "CBU Import", tagline: "Timeless Italian front-mid V8 coupe / Spider.", description: "Entry Ferrari grand tourer combining restrained elegance with twin-turbo V8 pace.", modelYear: 2026, genName: "F169", genCode: "F169", sourceName: "Ferrari India", sourceUrl: "https://www.ferrari.com/", variants: [{ name: "3.9L V8 Twin-Turbo", fuelType: "Turbo Petrol", transmission: "8-speed DCT", driveType: "RWD", powerPs: 620, torqueNm: 760, seatingCapacity: 4 }] }),
  makeVehicle({ id: "veh-ferrari-sf90-stradale", mfrId: "mfr-ferrari", mfrSlug: "ferrari", mfrName: "Ferrari", name: "SF90 Stradale", slug: "sf90-stradale", bodyType: "Sports Car", segment: "Flagship V8 PHEV Supercar", introYear: 2021, status: "Active", availabilityCategory: "Limited Allocation", tagline: "1,000 CV plug-in hybrid AWD flagship berlinetta.", description: "Ferrari's range-topping hybrid supercar pairing a 4.0L V8 with three electric motors.", modelYear: 2026, genName: "F173", genCode: "F173", sourceName: "Ferrari India", sourceUrl: "https://www.ferrari.com/", variants: [{ name: "4.0L V8 PHEV AWD", fuelType: "Hybrid", transmission: "8-speed DCT", driveType: "AWD", powerPs: 1000, seatingCapacity: 2 }] }),
  makeVehicle({ id: "veh-ferrari-12cilindri", mfrId: "mfr-ferrari", mfrSlug: "ferrari", mfrName: "Ferrari", name: "12Cilindri", slug: "12cilindri", bodyType: "Sports Car", segment: "Naturally Aspirated V12 GT", introYear: 2025, status: "Active", availabilityCategory: "CBU Import", tagline: "Pure naturally aspirated 6.5L V12 grand tourer.", description: "Successor to the 812 Superfast celebrating Ferrari's classic front-engine V12 lineage.", modelYear: 2026, genName: "F167", genCode: "F167", sourceName: "Ferrari India", sourceUrl: "https://www.ferrari.com/", variants: [{ name: "6.5L V12", fuelType: "Petrol", transmission: "8-speed DCT", driveType: "RWD", powerPs: 830, torqueNm: 678, seatingCapacity: 2 }] }),

  makeVehicle({ id: "veh-lamborghini-revuelto", mfrId: "mfr-lamborghini", mfrSlug: "lamborghini", mfrName: "Lamborghini", name: "Revuelto", slug: "revuelto", bodyType: "Sports Car", segment: "V12 HPEV Flagship", introYear: 2024, status: "Active", availabilityCategory: "Limited Allocation", tagline: "1,015 CV V12 plug-in hybrid flagship supercar.", description: "High-Performance Electrified Vehicle pairing a naturally aspirated 6.5L V12 with three electric motors.", modelYear: 2026, genName: "LB744", genCode: "LB744", sourceName: "Lamborghini India", sourceUrl: "https://www.lamborghini.com/", variants: [{ name: "6.5L V12 HPEV", fuelType: "Hybrid", transmission: "8-speed DCT", driveType: "AWD", powerPs: 1015, seatingCapacity: 2 }] }),
  makeVehicle({ id: "veh-lamborghini-temerario", mfrId: "mfr-lamborghini", mfrSlug: "lamborghini", mfrName: "Lamborghini", name: "Temerario", slug: "temerario", bodyType: "Sports Car", segment: "V8 Twin-Turbo Hybrid Supercar", introYear: 2025, status: "Active", availabilityCategory: "CBU Import", tagline: "10,000 rpm twin-turbo V8 hybrid successor to the Huracán.", description: "All-new mid-engine HPEV pairing a flat-plane V8 with triple axial-flux motors for 920 CV.", modelYear: 2026, genName: "LB634", genCode: "LB634", sourceName: "Lamborghini India", sourceUrl: "https://www.lamborghini.com/", variants: [{ name: "4.0L V8 HPEV", fuelType: "Hybrid", transmission: "8-speed DCT", driveType: "AWD", powerPs: 920, seatingCapacity: 2 }] }),
  makeVehicle({ id: "veh-lamborghini-urus-se", mfrId: "mfr-lamborghini", mfrSlug: "lamborghini", mfrName: "Lamborghini", name: "Urus SE", slug: "urus-se", bodyType: "Luxury SUV", segment: "Plug-in Hybrid Super SUV", introYear: 2024, status: "Active", availabilityCategory: "CBU Import", tagline: "800 CV plug-in hybrid evolution of Lamborghini's Super SUV.", description: "Combines a 4.0L twin-turbo V8 with a 25.9 kWh PHEV system and refreshed exterior lighting.", modelYear: 2026, genName: "Urus SE PHEV", genCode: "SE", sourceName: "Lamborghini India", sourceUrl: "https://www.lamborghini.com/", variants: [{ name: "4.0L V8 PHEV", fuelType: "Hybrid", transmission: "8-speed Automatic", driveType: "AWD", powerPs: 800, torqueNm: 950, seatingCapacity: 5 }] }),

  makeVehicle({ id: "veh-aston-martin-vantage", mfrId: "mfr-aston-martin", mfrSlug: "aston-martin", mfrName: "Aston Martin", name: "Vantage", slug: "vantage", bodyType: "Sports Car", segment: "Twin-Turbo V8 Sports Coupe", introYear: 2024, status: "Active", availabilityCategory: "CBU Import", tagline: "Heavily revised 665 PS front-engine V8 sports car.", description: "Rear-wheel-drive Aston Martin coupe with widened stance, all-new interior, and hand-built 4.0L V8.", modelYear: 2026, genName: "2024 Refresh", genCode: "AM6", sourceName: "Aston Martin India", sourceUrl: "https://www.astonmartin.com/", variants: [{ name: "4.0L V8 Twin-Turbo", fuelType: "Turbo Petrol", transmission: "8-speed Automatic", driveType: "RWD", powerPs: 665, torqueNm: 800, seatingCapacity: 2 }] }),
  makeVehicle({ id: "veh-aston-martin-db12", mfrId: "mfr-aston-martin", mfrSlug: "aston-martin", mfrName: "Aston Martin", name: "DB12", slug: "db12", bodyType: "Sports Car", segment: "Super Tourer", introYear: 2023, status: "Active", availabilityCategory: "CBU Import", tagline: "680 PS British Super Tourer replacing the DB11.", description: "Flagship V8 grand tourer featuring bespoke Aston Martin infotainment and crisp dynamics.", modelYear: 2026, genName: "First Generation", genCode: "DB12", sourceName: "Aston Martin India", sourceUrl: "https://www.astonmartin.com/", variants: [{ name: "4.0L V8 Twin-Turbo", fuelType: "Turbo Petrol", transmission: "8-speed Automatic", driveType: "RWD", powerPs: 680, torqueNm: 800, seatingCapacity: 4 }] }),
  makeVehicle({ id: "veh-aston-martin-vanquish", mfrId: "mfr-aston-martin", mfrSlug: "aston-martin", mfrName: "Aston Martin", name: "Vanquish", slug: "vanquish", bodyType: "Sports Car", segment: "V12 Flagship Super-GT", introYear: 2025, status: "Active", availabilityCategory: "Limited Allocation", tagline: "835 PS twin-turbo V12 flagship.", description: "Ultra-exclusive carbon-bodied front-engine V12 grand tourer.", modelYear: 2026, genName: "Third Generation", genCode: "Vanquish", sourceName: "Aston Martin India", sourceUrl: "https://www.astonmartin.com/", variants: [{ name: "5.2L V12 Twin-Turbo", fuelType: "Turbo Petrol", transmission: "8-speed Automatic", driveType: "RWD", powerPs: 835, torqueNm: 1000, seatingCapacity: 2 }] }),
  makeVehicle({ id: "veh-aston-martin-dbx707", mfrId: "mfr-aston-martin", mfrSlug: "aston-martin", mfrName: "Aston Martin", name: "DBX707", slug: "dbx707", bodyType: "Luxury SUV", segment: "Ultra-Luxury Performance SUV", introYear: 2022, status: "Active", availabilityCategory: "CBU Import", tagline: "707 PS flagship SUV with updated 2025 cabin.", description: "High-output DBX with carbon-ceramic brakes, wet-clutch transmission, and revised infotainment cockpit.", modelYear: 2026, genName: "DBX707 (2025 Cabin Update)", genCode: "DBX707", sourceName: "Aston Martin India", sourceUrl: "https://www.astonmartin.com/", variants: [{ name: "4.0L V8 Twin-Turbo", fuelType: "Turbo Petrol", transmission: "9-speed Automatic", driveType: "AWD", powerPs: 707, torqueNm: 900, seatingCapacity: 5 }] }),

  makeVehicle({ id: "veh-bentley-continental-gt", mfrId: "mfr-bentley", mfrSlug: "bentley", mfrName: "Bentley", name: "Continental GT", slug: "continental-gt", bodyType: "Sports Car", segment: "Ultra-Luxury Grand Tourer", introYear: 2024, status: "Active", availabilityCategory: "CBU Import", tagline: "Handcrafted British grand tourer entering the Ultra Performance Hybrid era.", description: "Fourth-generation Continental GT Speed pairs a twin-turbo V8 with plug-in hybrid boost for 782 PS.", modelYear: 2026, genName: "Fourth Generation", genCode: "GT Speed Hybrid", sourceName: "Bentley Motors India", sourceUrl: "https://www.bentleymotors.com/", variants: [{ name: "Speed Ultra Performance Hybrid", fuelType: "Hybrid", transmission: "8-speed DCT", driveType: "AWD", powerPs: 782, torqueNm: 1000, seatingCapacity: 4 }] }),
  makeVehicle({ id: "veh-bentley-flying-spur", mfrId: "mfr-bentley", mfrSlug: "bentley", mfrName: "Bentley", name: "Flying Spur", slug: "flying-spur", bodyType: "Sedan", segment: "Ultra-Luxury Executive Saloon", introYear: 2024, status: "Active", availabilityCategory: "CBU Import", tagline: "Flagship four-door handcrafted grand touring saloon.", description: "Combines limousine refinement with 782 PS Ultra Performance Hybrid capability.", modelYear: 2026, genName: "Fourth Generation", genCode: "Flying Spur", sourceName: "Bentley Motors India", sourceUrl: "https://www.bentleymotors.com/", variants: [{ name: "Speed Hybrid", fuelType: "Hybrid", transmission: "8-speed DCT", driveType: "AWD", powerPs: 782, torqueNm: 1000, seatingCapacity: 5 }] }),
  makeVehicle({ id: "veh-bentley-bentayga-ewb", mfrId: "mfr-bentley", mfrSlug: "bentley", mfrName: "Bentley", name: "Bentayga EWB", slug: "bentayga-ewb", bodyType: "Luxury SUV", segment: "Extended-Wheelbase Ultra-Luxury SUV", introYear: 2023, status: "Active", availabilityCategory: "CBU Import", tagline: "Stretched rear-cabin flagship SUV with Airline Seat specification.", description: "Extended-wheelbase Bentayga focused on rear-seat comfort and Mulliner bespoke craft.", modelYear: 2026, genName: "Bentayga EWB", genCode: "EWB", sourceName: "Bentley Motors India", sourceUrl: "https://www.bentleymotors.com/", variants: [{ name: "4.0L V8 EWB", fuelType: "Turbo Petrol", transmission: "8-speed Automatic", driveType: "AWD", powerPs: 550, torqueNm: 770, seatingCapacity: 4 }] }),

  makeVehicle({ id: "veh-rolls-royce-phantom", mfrId: "mfr-rolls-royce", mfrSlug: "rolls-royce", mfrName: "Rolls-Royce", name: "Phantom", slug: "phantom", bodyType: "Sedan", segment: "Flagship Ultra-Luxury Saloon", introYear: 2018, status: "Active", availabilityCategory: "CBU Import", tagline: "The pinnacle chauffeur-driven V12 motor car.", description: "Built to order in Goodwood on the Architecture of Luxury with twin-turbo 6.75L V12.", modelYear: 2026, genName: "Phantom VIII Series II", genCode: "Series II", sourceName: "Rolls-Royce Motor Cars", sourceUrl: "https://www.rolls-roycemotorcars.com/", variants: [{ name: "6.75L V12", fuelType: "Turbo Petrol", transmission: "8-speed Automatic", driveType: "RWD", powerPs: 571, torqueNm: 900, seatingCapacity: 4 }] }),
  makeVehicle({ id: "veh-rolls-royce-ghost", mfrId: "mfr-rolls-royce", mfrSlug: "rolls-royce", mfrName: "Rolls-Royce", name: "Ghost", slug: "ghost", bodyType: "Sedan", segment: "Ultra-Luxury Saloon", introYear: 2020, status: "Active", availabilityCategory: "CBU Import", tagline: "Post-opulence V12 luxury saloon with Planar Suspension.", description: "Smaller Goodwood limousine updated for Series II with bespoke personalization.", modelYear: 2026, genName: "Ghost Series II", genCode: "Series II", sourceName: "Rolls-Royce Motor Cars", sourceUrl: "https://www.rolls-roycemotorcars.com/", variants: [{ name: "6.75L V12 AWD", fuelType: "Turbo Petrol", transmission: "8-speed Automatic", driveType: "AWD", powerPs: 571, torqueNm: 850, seatingCapacity: 5 }] }),
  makeVehicle({ id: "veh-rolls-royce-cullinan", mfrId: "mfr-rolls-royce", mfrSlug: "rolls-royce", mfrName: "Rolls-Royce", name: "Cullinan Series II", slug: "cullinan", bodyType: "Luxury SUV", segment: "Ultra-Luxury SUV", introYear: 2024, status: "Active", availabilityCategory: "CBU Import", tagline: "Refreshed Series II super-luxury V12 SUV.", description: "Updated with illuminated Pantheon grille, full-width glass fascia, and SPIRIT digital architecture.", modelYear: 2026, genName: "Series II", genCode: "Series II", sourceName: "Rolls-Royce Motor Cars", sourceUrl: "https://www.rolls-roycemotorcars.com/", variants: [{ name: "6.75L V12 AWD", fuelType: "Turbo Petrol", transmission: "8-speed Automatic", driveType: "AWD", powerPs: 571, torqueNm: 850, seatingCapacity: 5 }] }),
  makeVehicle({ id: "veh-rolls-royce-spectre", mfrId: "mfr-rolls-royce", mfrSlug: "rolls-royce", mfrName: "Rolls-Royce", name: "Spectre", slug: "spectre", bodyType: "Electric Vehicle", segment: "Ultra-Luxury Electric Super-Coupe", introYear: 2024, status: "Active", availabilityCategory: "CBU Import", tagline: "Rolls-Royce's first all-electric ultra-luxury motor car.", description: "Two-door electric super-coupe built on the all-aluminium Architecture of Luxury.", modelYear: 2026, genName: "First Generation", genCode: "Spectre EV", sourceName: "Rolls-Royce Motor Cars", sourceUrl: "https://www.rolls-roycemotorcars.com/", variants: [{ name: "Dual-Motor AWD EV", fuelType: "Electric", transmission: "1-Speed Automatic", driveType: "AWD", powerPs: 584, torqueNm: 900, seatingCapacity: 4 }] }),

  makeVehicle({ id: "veh-lotus-eletre", mfrId: "mfr-lotus", mfrSlug: "lotus", mfrName: "Lotus", name: "Eletre", slug: "eletre", bodyType: "Electric Vehicle", segment: "Electric Hyper-SUV", introYear: 2023, status: "Active", availabilityCategory: "CBU Import", tagline: "800-volt electric hyper-SUV with active aero.", description: "Lotus's first SUV offering up to 905 bhp in R specification.", modelYear: 2026, genName: "First Generation", genCode: "Type 132", sourceName: "Lotus Cars India", sourceUrl: "https://www.lotuscars.com/", variants: [{ name: "Eletre / R", fuelType: "Electric", transmission: "1-Speed Automatic", driveType: "AWD", powerBhp: 603, torqueNm: 710, seatingCapacity: 5 }] }),
  makeVehicle({ id: "veh-lotus-emeya", mfrId: "mfr-lotus", mfrSlug: "lotus", mfrName: "Lotus", name: "Emeya", slug: "emeya", bodyType: "Electric Vehicle", segment: "Electric Hyper-GT", introYear: 2025, status: "Active", availabilityCategory: "CBU Import", tagline: "Four-door electric hyper grand tourer.", description: "Built on the EPA 800-volt architecture alongside the Eletre.", modelYear: 2026, genName: "First Generation", genCode: "Type 133", sourceName: "Lotus Cars India", sourceUrl: "https://www.lotuscars.com/", variants: [{ name: "Emeya / R", fuelType: "Electric", transmission: "1-Speed Automatic", driveType: "AWD", powerBhp: 603, seatingCapacity: 5 }] }),
  makeVehicle({ id: "veh-lotus-emira", mfrId: "mfr-lotus", mfrSlug: "lotus", mfrName: "Lotus", name: "Emira", slug: "emira", bodyType: "Sports Car", segment: "Mid-Engine Sports Coupe", introYear: 2024, status: "Active", availabilityCategory: "CBU Import", tagline: "Lotus's final mid-engine petrol sports car.", description: "Hydraulic steering analogue sports coupe available with AMG I4 turbo or supercharged V6.", modelYear: 2026, genName: "First Generation", genCode: "Type 131", sourceName: "Lotus Cars India", sourceUrl: "https://www.lotuscars.com/", variants: [{ name: "Turbo / V6", fuelType: "Turbo Petrol", transmission: "8-speed DCT / 6-speed Manual", driveType: "RWD", powerPs: 405, seatingCapacity: 2 }] }),

  makeVehicle({ id: "veh-maserati-grecale", mfrId: "mfr-maserati", mfrSlug: "maserati", mfrName: "Maserati", name: "Grecale", slug: "grecale", bodyType: "Luxury SUV", segment: "Italian Performance SUV", introYear: 2024, status: "Active", availabilityCategory: "CBU Import", tagline: "Everyday luxury SUV offered in mild-hybrid, Trofeo V6, and Folgore EV.", description: "Positioned below Levante with Italian cabin craftsmanship and sharp chassis tuning.", modelYear: 2026, genName: "First Generation", genCode: "M182", sourceName: "Maserati India", sourceUrl: "https://www.maserati.com/", variants: [{ name: "GT / Modena / Trofeo", fuelType: "Turbo Petrol", transmission: "8-speed Automatic", driveType: "AWD", powerPs: 300, seatingCapacity: 5 }] }),
  makeVehicle({ id: "veh-maserati-granturismo", mfrId: "mfr-maserati", mfrSlug: "maserati", mfrName: "Maserati", name: "GranTurismo", slug: "granturismo", bodyType: "Sports Car", segment: "Italian Grand Tourer", introYear: 2024, status: "Active", availabilityCategory: "CBU Import", tagline: "Nettuno V6 & Folgore all-electric 2+2 coupe.", description: "Second-generation GranTurismo combining long-distance poise with supercar output.", modelYear: 2026, genName: "Second Generation", genCode: "M189", sourceName: "Maserati India", sourceUrl: "https://www.maserati.com/", variants: [{ name: "Modena / Trofeo / Folgore", fuelType: "Turbo Petrol", transmission: "8-speed Automatic", driveType: "AWD", powerPs: 490, seatingCapacity: 4 }] }),
  makeVehicle({ id: "veh-maserati-mc20", mfrId: "mfr-maserati", mfrSlug: "maserati", mfrName: "Maserati", name: "MC20", slug: "mc20", bodyType: "Sports Car", segment: "Carbon-Monocoque Supercar", introYear: 2023, status: "Active", availabilityCategory: "CBU Import", tagline: "Nettuno twin-turbo V6 mid-engine butterfly-door supercar.", description: "Maserati's return to pure carbon-tub supercars built in Modena.", modelYear: 2026, genName: "First Generation", genCode: "M240", sourceName: "Maserati India", sourceUrl: "https://www.maserati.com/", variants: [{ name: "3.0L V6 Nettuno", fuelType: "Turbo Petrol", transmission: "8-speed DCT", driveType: "RWD", powerPs: 630, torqueNm: 730, seatingCapacity: 2 }] }),

  // === DISCONTINUED & HISTORICAL ARCHIVE MODELS ===
  makeVehicle({ id: "veh-mahindra-xuv400-ev", mfrId: "mfr-mahindra", mfrSlug: "mahindra", mfrName: "Mahindra", name: "XUV400 EV", slug: "xuv400-ev", bodyType: "Electric Vehicle", segment: "Discontinued Compact Electric SUV", introYear: 2023, discontinuedYear: 2026, discontinuedDate: "2026", status: "Discontinued", tagline: "Mahindra's earlier electric SUV phased out for newer INGLO and XUV 3XO EV architectures.", description: "Discontinued to clear the lineup for newer born-electric and updated compact EV offerings.", modelYear: 2025, genName: "First Generation (Discontinued)", genCode: "XUV400", sourceName: "Spinny / Industry Discontinuation Report", sourceUrl: "https://www.spinny.com/", variants: [{ name: "EC / EL Pro", fuelType: "Electric", transmission: "1-Speed Automatic", driveType: "FWD", powerBhp: 148, torqueNm: 310 }] }),
  makeVehicle({ id: "veh-nissan-kicks", mfrId: "mfr-nissan", mfrSlug: "nissan", mfrName: "Nissan", name: "Kicks", slug: "kicks", bodyType: "Compact SUV", segment: "Discontinued Midsize SUV", introYear: 2019, discontinuedYear: 2023, discontinuedDate: "2023", status: "Discontinued", tagline: "Former Nissan mid-size SUV phased out ahead of BS6 Phase 2 norms.", description: "Discontinued in India without a direct immediate replacement.", modelYear: 2023, genName: "First Generation India (Discontinued)", genCode: "D15", sourceName: "ICICI Lombard / Auto Archive", sourceUrl: "https://www.icicilombard.com/", variants: [{ name: "1.5L / 1.3L Turbo", fuelType: "Petrol", transmission: "5MT / 6MT / CVT", driveType: "FWD" }] }),
  makeVehicle({ id: "veh-maruti-alto-800", mfrId: "mfr-maruti", mfrSlug: "maruti-suzuki", mfrName: "Maruti Suzuki", name: "Alto 800", slug: "alto-800", bodyType: "Hatchback", segment: "Historical Entry Hatchback", introYear: 2012, discontinuedYear: 2023, discontinuedDate: "2023-04", status: "Discontinued", replacedBySlug: "alto-k10", isHistoricalIcon: true, tagline: "India's long-running entry-level hatchback phased out in 2023.", description: "Retired due to BS6 Phase 2 cost hurdles; succeeded by the Alto K10.", modelYear: 2023, genName: "2012–2023 (Discontinued)", genCode: "F8D", sourceName: "Spinny / Auto Archive", sourceUrl: "https://www.spinny.com/", variants: [{ name: "0.8L F8D Petrol", fuelType: "Petrol", transmission: "5-speed Manual", driveType: "FWD", displacementCc: 796, powerPs: 48, torqueNm: 69 }] }),
  makeVehicle({ id: "veh-hindustan-ambassador", mfrId: "mfr-hindustan-motors", mfrSlug: "hindustan-motors", mfrName: "Hindustan Motors", name: "Ambassador", slug: "ambassador", bodyType: "Sedan", segment: "Historical Indian Icon", introYear: 1957, discontinuedYear: 2014, status: "Historical", isHistoricalIcon: true, tagline: "The King of Indian Roads — produced continuously from 1957 to 2014.", description: "Based on the Morris Oxford Series III, the Ambassador defined Indian official and family motoring for nearly six decades.", modelYear: 2014, genName: "Mark I – Encore (1957–2014)", genCode: "HM-AMB", sourceName: "Historical Archive", sourceUrl: "https://en.wikipedia.org/wiki/Hindustan_Ambassador", variants: [{ name: "Encore 1.5L Diesel", fuelType: "Diesel", transmission: "5-speed Manual", driveType: "RWD", seatingCapacity: 5 }] }),
  makeVehicle({ id: "veh-premier-padmini", mfrId: "mfr-premier", mfrSlug: "premier", mfrName: "Premier", name: "Padmini", slug: "padmini", bodyType: "Sedan", segment: "Historical Indian Icon", introYear: 1964, discontinuedYear: 2000, status: "Historical", isHistoricalIcon: true, tagline: "Mumbai's beloved classic compact sedan (1964–2000).", description: "License-built evolution of the Fiat 1100D, iconic as both a family car and Mumbai's Kaali-Peeli taxi.", modelYear: 2000, genName: "1964–2000 Historical", genCode: "PADMINI", sourceName: "Historical Archive", sourceUrl: "https://en.wikipedia.org/wiki/Premier_Padmini", variants: [{ name: "1.1L Petrol", fuelType: "Petrol", transmission: "4-speed Manual", driveType: "RWD", seatingCapacity: 5 }] }),
  makeVehicle({ id: "veh-maruti-800", mfrId: "mfr-maruti", mfrSlug: "maruti-suzuki", mfrName: "Maruti Suzuki", name: "800", slug: "800", bodyType: "Hatchback", segment: "Historical People's Car", introYear: 1983, discontinuedYear: 2014, status: "Historical", isHistoricalIcon: true, tagline: "The car that put India on wheels (1983–2014).", description: "Maruti Udyog's transformative debut hatchback with over 2.6 million units produced.", modelYear: 2014, genName: "SS80 / SB308 (1983–2014)", genCode: "M800", sourceName: "Historical Archive", sourceUrl: "https://en.wikipedia.org/wiki/Maruti_800", variants: [{ name: "0.8L F8B Petrol", fuelType: "Petrol", transmission: "4-speed Manual", driveType: "FWD", displacementCc: 796, powerBhp: 37, seatingCapacity: 4 }] }),
  makeVehicle({ id: "veh-tata-indica", mfrId: "mfr-tata", mfrSlug: "tata", mfrName: "Tata Motors", name: "Indica", slug: "indica", bodyType: "Hatchback", segment: "Historical Indigenous Hatchback", introYear: 1998, discontinuedYear: 2018, status: "Historical", isHistoricalIcon: true, tagline: "India's first indigenously developed passenger hatchback (1998–2018).", description: "Launched by Tata Motors with class-leading cabin space and diesel economy.", modelYear: 2018, genName: "First Gen / V2 / eV2", genCode: "INDICA", sourceName: "Historical Archive", sourceUrl: "https://en.wikipedia.org/wiki/Tata_Indica", variants: [{ name: "eV2 1.4L Diesel", fuelType: "Diesel", transmission: "5-speed Manual", driveType: "FWD", seatingCapacity: 5 }] }),
];

// Status corrections & verified December 2026 spec enrichments for EXISTING vehicles
export function applyMarketOverhaul2026(v: Vehicle): Vehicle {
  if (v.id === "veh-tata-tigor") {
    return {
      ...v,
      status: "Discontinued",
      discontinuedYear: 2026,
      discontinuedDate: "2026-09",
      availabilityCategory: "Not On Sale",
      replacedBySlug: "aeris",
      lastVerifiedDate: TODAY,
      description:
        "Private-buyer Tata Tigor was discontinued in September 2026 and replaced by the all-new Tata Aeris. The underlying architecture continues exclusively for fleet/commercial buyers under the separate Tata Xpres / Xpres-T EV record.",
    };
  }
  if (v.id === "veh-maruti-suzuki-ciaz") {
    return { ...v, status: "Discontinued", discontinuedYear: 2025, discontinuedDate: "2025", availabilityCategory: "Not On Sale", lastVerifiedDate: TODAY };
  }
  if (v.id === "veh-maruti-suzuki-ignis") {
    return { ...v, status: "Discontinued", discontinuedYear: 2026, discontinuedDate: "2026-04", availabilityCategory: "Not On Sale", lastVerifiedDate: TODAY };
  }
  if (v.id === "veh-mahindra-xuv700") {
    return { ...v, status: "Discontinued", discontinuedYear: 2026, availabilityCategory: "Not On Sale", lastVerifiedDate: TODAY };
  }
  if (v.id === "veh-maruti-e-vitara") {
    return { ...v, status: "Newly Launched", lastVerifiedDate: TODAY };
  }
  if (v.id === "veh-tata-aeris") {
    const aerisSrc = { sourceName: "V3Cars / CarDekho — Tata Aeris Launch", sourceUrl: "https://www.v3cars.com/", verificationDate: TODAY, claimType: "Reported" as const };
    const aerisSpecs = [
      { id: "aer-d1", category: "Dimensions" as const, name: "Length × Width × Height", value: "3,995 × 1,684 × 1,532", unit: "mm" },
      { id: "aer-d2", category: "Dimensions" as const, name: "Wheelbase", value: "2,450", unit: "mm" },
      { id: "aer-d3", category: "Dimensions" as const, name: "Boot Space", value: "419", unit: "litres" },
      { id: "aer-s1", category: "Safety" as const, name: "Safety Suite", value: "6 Airbags standard, ESP, Hill-Hold, 360° Camera" },
      { id: "aer-i1", category: "Infotainment" as const, name: "Touchscreen", value: "10.25-inch Wireless Android Auto / Apple CarPlay" },
      { id: "aer-c1", category: "Comfort" as const, name: "Key Comfort", value: "Ventilated front seats, R15 diamond aero alloys" },
    ];
    return {
      ...v,
      status: "Newly Launched",
      replacesSlug: "tigor",
      introductionYear: 2026,
      lastVerifiedDate: TODAY,
      tagline: "All-new sub-4m compact sedan replacing the Tigor in the private passenger market (launched Sept 25, 2026).",
      description:
        "Launched September 25, 2026 at ₹5.29–9.74 lakh ex-showroom across Smart, Pure, Pure Plus, Creative, and Accomplished trims with 1.2L petrol & iCNG (MT/AMT).",
      generations: v.generations.map((g, i) =>
        i !== 0 ? g : {
          ...g,
          modelYear: 2026,
          startYear: 2026,
          sources: [aerisSrc, ...g.sources],
          variants: [
            { ...g.variants[0], id: "aeris-smart-petrol", name: "Smart 1.2 Petrol MT", trimLevel: "Smart", fuelType: "Petrol", transmission: "5-speed manual", priceMinInr: 529000, priceMaxInr: 629000, priceType: "Ex-showroom", priceCity: "India (Introductory)", priceDate: "2026-09-25", bootSpaceL: 419, specifications: aerisSpecs },
            { ...g.variants[0], id: "aeris-pure-petrol", name: "Pure 1.2 Petrol / CNG (MT & AMT)", trimLevel: "Pure", fuelType: "Petrol", transmission: "5-speed manual / AMT", priceMinInr: 614000, priceMaxInr: 769000, priceType: "Ex-showroom", priceCity: "India (Introductory)", priceDate: "2026-09-25", bootSpaceL: 419, specifications: aerisSpecs },
            { ...g.variants[0], id: "aeris-creative", name: "Creative 1.2 Petrol / CNG (MT & AMT)", trimLevel: "Creative", fuelType: "Petrol", transmission: "5-speed manual / AMT", priceMinInr: 749000, priceMaxInr: 904000, priceType: "Ex-showroom", priceCity: "India (Introductory)", priceDate: "2026-09-25", bootSpaceL: 419, specifications: aerisSpecs },
            { ...g.variants[0], id: "aeris-accomplished", name: "Accomplished 1.2 Petrol / CNG (MT & AMT)", trimLevel: "Accomplished", fuelType: "CNG", transmission: "5-speed manual / AMT", priceMinInr: 819000, priceMaxInr: 974000, priceType: "Ex-showroom", priceCity: "India (Introductory)", priceDate: "2026-09-25", bootSpaceL: 419, isReferenceVariant: true, specifications: aerisSpecs },
          ],
        }
      ),
    };
  }
  if (v.id === "veh-tata-sierra") {
    return {
      ...v,
      status: "Active",
      lastVerifiedDate: TODAY,
      tagline: "Reborn lifestyle SUV with triple-screen cabin, 5-star BNCAP/GNCAP, and 622 L boot.",
      description: "Launched November 25, 2025 with deliveries from January 2026 (₹11.49–21.29 lakh ex-showroom). Offered with 1.5L NA petrol, 1.5L turbo-petrol, and 1.5L Kryojet diesel.",
      generations: v.generations.map((g, i) =>
        i !== 0 ? g : {
          ...g,
          safetyRating: { authority: "Bharat NCAP & Global NCAP", testYear: 2026, adultStars: 5, adultScore: "5-Star Adult", childStars: 5, childScore: "5-Star Child" },
          variants: [
            { ...g.variants[0], id: "sierra-na-petrol", name: "1.5L NA Petrol MT", fuelType: "Petrol", transmission: "Manual", powerBhp: 106, priceMinInr: 1149000, priceMaxInr: 1650000, priceType: "Ex-showroom", priceCity: "India", priceDate: "2026", bootSpaceL: 622, groundClearanceMm: 205 },
            { ...g.variants[0], id: "sierra-turbo-petrol", name: "1.5L Turbo Petrol DCA", fuelType: "Turbo Petrol", transmission: "DCA Automatic", powerBhp: 160, priceMinInr: null, priceType: "Unavailable", bootSpaceL: 622, groundClearanceMm: 205 },
            { ...g.variants[0], id: "sierra-diesel", name: "1.5L Kryojet Diesel (MT / AT)", fuelType: "Diesel", transmission: "6-speed Manual / Torque Converter AT", powerBhp: 118, torqueNm: 280, priceMinInr: 1149000, priceMaxInr: 2129000, priceType: "Ex-showroom", priceCity: "India", priceDate: "2026", bootSpaceL: 622, groundClearanceMm: 205, isReferenceVariant: true },
          ],
        }
      ),
    };
  }
  if (v.id === "veh-mahindra-xev-9e") {
    const stiluxeSrc = { sourceName: "Mahindra Official — XEV 9e STILUXE", sourceUrl: "https://auto.mahindra.com/", verificationDate: TODAY, claimType: "Official" as const };
    return {
      ...v,
      status: "Active",
      lastVerifiedDate: TODAY,
      tagline: "Restructured December 2026 as the XEV 9e STILUXE lineup (ONE, TWO, THREE, FOUR; ₹22.75–32.19 L).",
      generations: v.generations.map((g, i) =>
        i !== 0 ? g : {
          ...g,
          faceliftInformation: "December 2026 STILUXE update with 70 kWh & 79 kWh packs, Chestnut Brown interior, ventilated rear Boss Mode, and SixthSense Drive OTA (April 2027).",
          sources: [stiluxeSrc, ...g.sources],
          variants: [
            { ...g.variants[0], id: "xev9e-stiluxe-one", name: "STILUXE ONE (70 kWh)", trimLevel: "ONE", fuelType: "Electric", priceMinInr: 2275000, priceMaxInr: 2275000, priceType: "Ex-showroom", priceCity: "India", priceDate: "2026-12", mileageKmpl: "~450 km (real-world city)" },
            { ...g.variants[0], id: "xev9e-stiluxe-four", name: "STILUXE FOUR (79 kWh)", trimLevel: "FOUR", fuelType: "Electric", priceMinInr: 3219000, priceMaxInr: 3219000, priceType: "Ex-showroom", priceCity: "India", priceDate: "2026-12", mileageKmpl: "676 km (claimed)", isReferenceVariant: true },
          ],
        }
      ),
    };
  }
  if (v.id === "veh-vw-virtus") {
    return {
      ...v,
      status: "Newly Launched",
      lastVerifiedDate: TODAY,
      tagline: "December 2026 facelift adds new 8-speed AT (1.0 TSI), Level-2 ADAS, 360° camera, and rear-seat massage.",
      generations: v.generations.map((g, i) =>
        i !== 0 ? g : {
          ...g,
          modelYear: 2026,
          faceliftInformation: "Facelifted December 11, 2026 with revised bumpers, Chrome/Sport themes, 10.25-inch driver cluster, rear-seat massage, and 8-speed torque converter automatic on 1.0L TSI.",
        }
      ),
    };
  }
  return { ...v, lastVerifiedDate: v.lastVerifiedDate ?? TODAY };
}
