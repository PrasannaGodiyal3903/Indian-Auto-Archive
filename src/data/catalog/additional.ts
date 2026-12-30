import type { BodyType, FuelType, Vehicle, VehicleVariant } from "@/types/archive";

type Seed = [string, string, string, BodyType, FuelType, number, string?, string?, number?, number?, number?];
const brands: Record<string, [string, string]> = {
  tata: ["Tata Motors", "https://cars.tatamotors.com/"],
  "maruti-suzuki": ["Maruti Suzuki", "https://www.marutisuzuki.com/arenaworld/segments"],
  hyundai: ["Hyundai", "https://www.hyundai.com/in/en/find-a-car"],
  kia: ["Kia", "https://www.kia.com/in/buy/kid.html"],
  skoda: ["Skoda", "https://www.skoda-auto.co.in/models/range"],
  "mg-motor": ["MG Motor", "https://www.mgmotor.co.in/"],
  byd: ["BYD", "https://www.bydautoindia.com/car-dealer/electric-car-price"],
  isuzu: ["Isuzu", "https://www.isuzu.in/"],
  "force-motors": ["Force Motors", "https://www.forcemotors.com/"],
  mahindra: ["Mahindra", "https://auto.mahindra.com/suv"],
  toyota: ["Toyota", "https://www.toyotabharat.com/"],
  renault: ["Renault", "https://www.renault.co.in/car-price.html"],
  citroen: ["Citroën", "https://www.citroen.in/citroen-range.html"],
  nissan: ["Nissan", "https://www.nissan.in/prices-list.html"],
  honda: ["Honda", "https://www.hondacarindia.com/"],
  volkswagen: ["Volkswagen", "https://www.volkswagen.co.in/en/models.html"],
  bmw: ["BMW", "https://www.bmw.in/en/all-models.html"],
  "mercedes-benz": ["Mercedes-Benz", "https://www.mercedes-benz.co.in/passengercars/models.html"],
  audi: ["Audi", "https://www.audi.in/"],
  volvo: ["Volvo", "https://www.volvocars.com/in/cars/suv/"],
  lexus: ["Lexus", "https://www.lexusindia.co.in/"],
  "land-rover": ["Land Rover", "https://www.landrover.in/build-your-own/index.html"],
};
const seeds: Seed[] = [
  ["tata","Tiago","tiago","Hatchback","Petrol",5,"1.2L Revotron","5-speed manual / 5-speed AMT",86,113,1199],
  ["tata","Tigor","tigor","Sedan","Petrol",5,"1.2L Revotron","5-speed manual / 5-speed AMT",86,113,1199],
  ["tata","Punch","punch","Compact SUV","Petrol",5,"1.2L Revotron","Manual / AMT"],
  ["tata","Harrier","harrier","SUV","Diesel",5,"2.0L Kryotec","6-speed manual / 6-speed automatic",170,350,1956],
  ["tata","Safari","safari","SUV","Diesel",7,"2.0L Kryotec","6-speed manual / 6-speed automatic",170,350,1956],
  ["tata","Curvv","curvv","Compact SUV","Petrol",5,"Turbo petrol","Manual / dual-clutch automatic"],
  ["tata","Sierra","sierra","SUV","Petrol",5],
  ["tata","Aeris","aeris","Sedan","Petrol",5,"1.2L Revotron","5-speed manual / 5-speed AMT",86,113,1199],
  ["tata","Tiago.ev","tiago-ev","Electric Vehicle","Electric",5],
  ["tata","Nexon.ev","nexon-ev","Electric Vehicle","Electric",5],
  ["tata","Harrier.ev","harrier-ev","Electric Vehicle","Electric",5],
  ["maruti-suzuki","Alto K10","alto-k10","Hatchback","Petrol",5,"1.0L K10C","5-speed manual / AGS"],
  ["maruti-suzuki","Wagon R","wagon-r","Hatchback","Petrol",5,"1.0L / 1.2L petrol","Manual / AGS"],
  ["maruti-suzuki","Dzire","dzire","Sedan","Petrol",5,"1.2L Z-Series","Manual / AGS"],
  ["maruti-suzuki","Brezza","brezza","Compact SUV","Petrol",5,"1.5L K15C","Manual / automatic",100.6,137.1,1462],
  ["maruti-suzuki","Ertiga","ertiga","MUV","Petrol",7,"1.5L K15C","Manual / automatic",103.06,139,1462],
  ["maruti-suzuki","Invicto","invicto","MUV","Hybrid",7,"2.0L strong hybrid","e-CVT",188.9],
  ["maruti-suzuki","S-Presso","s-presso","Hatchback","Petrol",5,"1.0L petrol","Manual / AGS"],
  ["maruti-suzuki","Celerio","celerio","Hatchback","Petrol",5,"1.0L petrol","Manual / AGS"],
  ["maruti-suzuki","XL6","xl6","MUV","Petrol",6,"1.5L K15C","Manual / automatic"],
  ["maruti-suzuki","Victoris","victoris","SUV","Petrol",5,"1.5L petrol","Manual / automatic / e-CVT"],
  ["hyundai","Exter","exter","Compact SUV","Petrol",5,"1.2L petrol","5-speed manual / AMT",83,113.8,1197],
  ["hyundai","Alcazar","alcazar","SUV","Turbo Petrol",6,"1.5L turbo petrol","6-speed manual / 7-speed DCT",160,253,1482],
  ["hyundai","Grand i10 Nios","grand-i10-nios","Hatchback","Petrol",5,"1.2L petrol","Manual / AMT"],
  ["hyundai","Aura","aura","Sedan","Petrol",5,"1.2L petrol","Manual / AMT"],
  ["hyundai","Creta Electric","creta-electric","Electric Vehicle","Electric",5,"Battery electric","Single-speed automatic"],
  ["hyundai","Tucson","tucson","SUV","Petrol",5,"Petrol / diesel","Automatic"],
  ["hyundai","Bayon","bayon","Compact SUV","Petrol",5],
  ["hyundai","Creta N Line","creta-n-line","SUV","Turbo Petrol",5,"1.5L turbo petrol","Manual / DCT"],
  ["hyundai","Venue N Line","venue-n-line","Compact SUV","Turbo Petrol",5,"Turbo petrol","Manual / DCT"],
  ["hyundai","i20 N Line","i20-n-line","Hatchback","Turbo Petrol",5,"1.0L turbo petrol","Manual / DCT"],
  ["kia","Syros","syros","Compact SUV","Turbo Petrol",5,"1.0L T-GDi","Manual / 7-speed DCT",120,172,998],
  ["kia","Carens Clavis","carens-clavis","MUV","Turbo Petrol",7,"1.5L T-GDi","Manual / iMT / 7-speed DCT"],
  ["kia","Carens Clavis EV","carens-clavis-ev","Electric Vehicle","Electric",7],
  ["kia","Carnival","carnival","MUV","Diesel",7,"2.2L diesel","Automatic"],
  ["skoda","Kylaq","kylaq","Compact SUV","Turbo Petrol",5,"1.0L TSI","6-speed manual / 6-speed automatic",115,178,999],
  ["skoda","Octavia RS","octavia-rs","Sedan","Turbo Petrol",5,"2.0L TSI","7-speed DSG",265],
  ["mg-motor","Windsor EV","windsor-ev","Electric Vehicle","Electric",5],
  ["mg-motor","Hector","hector","SUV","Turbo Petrol",5,"1.5L turbo petrol","Manual / automatic"],
  ["mg-motor","Hector Plus","hector-plus","SUV","Diesel",6,"2.0L diesel","Manual"],
  ["mg-motor","Astor","astor","Compact SUV","Petrol",5],
  ["mg-motor","Majestor","majestor","Luxury SUV","Diesel",7,"2.0L twin-turbo diesel","8-speed automatic",215.5,478.5,1996],
  ["mg-motor","M9","m9","MUV","Electric",7,"Battery electric","Single-speed automatic"],
  ["byd","eMAX 7","emax-7","MUV","Electric",6,"71.8 kWh battery","Single-speed automatic"],
  ["isuzu","V-Cross","v-cross","Off-roader","Diesel",5,"1.9L turbo diesel","6-speed manual / 6-speed automatic",163,360,1898],
  ["isuzu","Hi-Lander","hi-lander","Off-roader","Diesel",5,"1.9L turbo diesel","6-speed manual / 6-speed automatic",163,360,1898],
  ["isuzu","mu-X","mu-x","SUV","Diesel",7,"1.9L turbo diesel","Automatic",163,360,1898],
  ["force-motors","Gurkha","gurkha","Off-roader","Diesel",5],
  ["force-motors","Urbania","urbania","MUV","Diesel",0,"Diesel","Manual"],
  ["mahindra","Thar","thar","Off-roader","Diesel",4],
  ["mahindra","XUV 7XO","xuv-7xo","SUV","Turbo Petrol",7,"2.0L mStallion / 2.2L mHawk","Manual / automatic"],
  ["mahindra","XEV 9S","xev-9s","Electric Vehicle","Electric",7,"Battery electric","Single-speed automatic"],
  ["mahindra","Bolero","bolero","SUV","Diesel",7],
  ["mahindra","Bolero Neo","bolero-neo","SUV","Diesel",7],
  ["mahindra","Scorpio Classic","scorpio-classic","SUV","Diesel",7],
  ["toyota","Glanza","glanza","Hatchback","Petrol",5],
  ["toyota","Rumion","rumion","MUV","Petrol",7,"1.5L petrol","Manual / automatic",103.06,139,1462],
  ["toyota","Urban Cruiser Taisor","urban-cruiser-taisor","Compact SUV","Petrol",5],
  ["toyota","Urban Cruiser Hyryder","urban-cruiser-hyryder","SUV","Hybrid",5],
  ["toyota","Innova Crysta","innova-crysta","MUV","Diesel",7],
  ["toyota","Hilux","hilux","Off-roader","Diesel",5],
  ["toyota","Legender","legender","SUV","Diesel",7],
  ["renault","Kwid","kwid","Hatchback","Petrol",5,"1.0L petrol","Manual / AMT"],
  ["renault","Duster","duster","SUV","Turbo Petrol",5],
  ["citroen","C3X","c3x","Hatchback","Petrol",5],
  ["citroen","ë-C3X","e-c3x","Electric Vehicle","Electric",5],
  ["citroen","AircrossX","aircrossx","SUV","Petrol",5],
  ["citroen","C5 Aircross","c5-aircross","SUV","Diesel",5],
  ["nissan","Gravite","gravite","MUV","Petrol",7,"1.0L petrol","Manual / AMT"],
  ["nissan","Tekton","tekton","SUV","Turbo Petrol",5,"Turbo T160 / T280","Manual / automatic"],
  ["honda","Amaze","amaze","Sedan","Petrol",5,"1.2L i-VTEC","Manual / CVT"],
  ["volkswagen","Tiguan R-Line","tiguan-r-line","SUV","Turbo Petrol",5,"2.0L TSI","DSG"],
  ["volkswagen","Tayron R-Line","tayron-r-line","SUV","Turbo Petrol",7],
  ["bmw","X1","x1","Luxury SUV","Petrol",5],
  ["bmw","iX1 LWB","ix1-lwb","Electric Vehicle","Electric",5,"Electric motor","Single-speed automatic",204],
  ["bmw","i5","i5","Electric Vehicle","Electric",5],
  ["bmw","iX","ix","Electric Vehicle","Electric",5],
  ["mercedes-benz","GLA","gla","Luxury SUV","Petrol",5],
  ["mercedes-benz","GLC","glc","Luxury SUV","Petrol",5],
  ["mercedes-benz","GLE","gle","Luxury SUV","Diesel",5],
  ["mercedes-benz","GLS","gls","Luxury SUV","Diesel",7],
  ["mercedes-benz","EQS SUV","eqs-suv","Electric Vehicle","Electric",7],
  ["audi","Q5","q5","Luxury SUV","Turbo Petrol",5,"2.0L TFSI","Automatic"],
  ["audi","Q7","q7","Luxury SUV","Petrol",7,"3.0L TFSI mild hybrid","Automatic"],
  ["audi","Q8","q8","Luxury SUV","Petrol",5],
  ["volvo","XC60","xc60","Luxury SUV","Hybrid",5],
  ["volvo","XC90","xc90","Luxury SUV","Hybrid",7],
  ["volvo","EC40","ec40","Electric Vehicle","Electric",5],
  ["lexus","LX 500d","lx-500d","Luxury SUV","Diesel",7],
  ["lexus","NX","nx","Luxury SUV","Hybrid",5],
  ["lexus","RX","rx","Luxury SUV","Hybrid",5],
  ["land-rover","Range Rover","range-rover","Luxury SUV","Diesel",5],
  ["land-rover","Range Rover Sport","range-rover-sport","Luxury SUV","Diesel",5],
  ["land-rover","Range Rover Velar","range-rover-velar","Luxury SUV","Petrol",5],
  ["land-rover","Range Rover Evoque","range-rover-evoque","Luxury SUV","Petrol",5],
  ["land-rover","Discovery","discovery","Luxury SUV","Diesel",7],
  ["land-rover","Discovery Sport","discovery-sport","Luxury SUV","Diesel",7],
];

type Powertrain = {
  name: string; fuel: FuelType; engine: string; gearbox: string;
  ps?: number; torque?: number; cc?: number; seats?: number;
  priceMin?: number; priceMax?: number;
};
const verifiedPowertrains: Record<string, { source: string; variants: Powertrain[] }> = {
  "byd/emax-7": {
    source: "https://www.bydautoindia.com/car-dealer/electric-car-price",
    variants: [
      { name: "Comfort 6-seat", fuel: "Electric", engine: "71.8 kWh battery", gearbox: "Single-speed automatic", seats: 6, priceMin: 2790000 },
      { name: "Comfort 7-seat", fuel: "Electric", engine: "71.8 kWh battery", gearbox: "Single-speed automatic", seats: 7, priceMin: 2830000 },
      { name: "Superior 6-seat", fuel: "Electric", engine: "71.8 kWh battery", gearbox: "Single-speed automatic", seats: 6, priceMin: 2930000 },
      { name: "Superior 7-seat", fuel: "Electric", engine: "71.8 kWh battery", gearbox: "Single-speed automatic", seats: 7, priceMin: 2990000 },
    ],
  },
  "hyundai/alcazar": {
    source: "https://www.hyundai.com/content/dam/hyundai/in/en/data/brochure/alcazar.pdf",
    variants: [
      { name: "1.5 Turbo petrol", fuel: "Turbo Petrol", engine: "1.5L turbo petrol", gearbox: "6-speed manual / 7-speed DCT", ps: 160, torque: 253, cc: 1482, seats: 6 },
      { name: "1.5 CRDi diesel", fuel: "Diesel", engine: "1.5L U2 CRDi", gearbox: "6-speed manual / 6-speed automatic", ps: 116, torque: 250, cc: 1493, seats: 7 },
    ],
  },
  "hyundai/exter": {
    source: "https://www.hyundai.com/content/dam/hyundai/in/en/data/brochure/Exter_Brochure_revised.pdf",
    variants: [
      { name: "1.2 petrol", fuel: "Petrol", engine: "1.2L petrol", gearbox: "5-speed manual / AMT", ps: 83, torque: 113.8, cc: 1197 },
      { name: "1.2 CNG", fuel: "CNG", engine: "1.2L bi-fuel", gearbox: "5-speed manual", ps: 69, torque: 95.2, cc: 1197 },
    ],
  },
  "skoda/kylaq": {
    source: "https://www.skoda-auto.co.in/models/kylaq/kylaq/",
    variants: [{ name: "1.0 TSI", fuel: "Turbo Petrol", engine: "1.0L TSI", gearbox: "6-speed manual / 6-speed automatic", ps: 115, torque: 178, cc: 999, priceMin: 759000 }],
  },
  "isuzu/hi-lander": {
    source: "https://isuzu.in/assets/brochure/hi-lander.pdf",
    variants: [{ name: "Hi-Lander 2WD", fuel: "Diesel", engine: "1.9L VGS turbo diesel", gearbox: "6-speed manual / 6-speed automatic", ps: 163, torque: 360, cc: 1898 }],
  },
  "mahindra/xuv-7xo": {
    source: "https://auto.mahindra.com/press-release/mahindra-premieres-xuv-7xo-with-5-pioneering-tech-disruptions.html",
    variants: [
      { name: "2.0 mStallion petrol", fuel: "Turbo Petrol", engine: "2.0L mStallion", gearbox: "Manual / automatic", cc: 1999, priceMin: 1366000 },
      { name: "2.2 mHawk diesel", fuel: "Diesel", engine: "2.2L mHawk", gearbox: "Manual / automatic", cc: 2184 },
    ],
  },
  "mahindra/xev-9s": {
    source: "https://auto.mahindra.com/press-release/mahindra-xev-9s-becomes-indias-safest-7-seater-suv.html",
    variants: [{ name: "Electric", fuel: "Electric", engine: "Battery electric", gearbox: "Single-speed automatic" }],
  },
  "mg-motor/m9": {
    source: "https://www.mgmotor.co.in/media-center/newsroom/mg-m9-indias-presidential-limousine-launched-at-an-introductory-price-of-inr-69-90lakhs",
    variants: [{ name: "M9 EV", fuel: "Electric", engine: "Battery electric", gearbox: "Single-speed automatic", priceMin: 6990000 }],
  },
  "tata/tiago": {
    source: "https://www.autocarindia.com/car-news/2026-tata-tiago-facelift-launched-at-rs-469-lakh-439824",
    variants: [
      { name: "1.2 petrol", fuel: "Petrol", engine: "1.2L petrol", gearbox: "5-speed manual / AMT", ps: 86, torque: 113, cc: 1199, priceMin: 469000 },
      { name: "1.2 iCNG", fuel: "CNG", engine: "1.2L bi-fuel", gearbox: "5-speed manual / AMT", cc: 1199 },
    ],
  },
  "maruti-suzuki/brezza": {
    source: "https://www.marutisuzuki.com/content/dam/msil/arena/in/en/assets/cars/brezza/documents/Maruti_Suzuki_Brezza_Brochure.pdf",
    variants: [
      { name: "1.5 petrol", fuel: "Petrol", engine: "1.5L K15C", gearbox: "5-speed manual / 6-speed automatic", ps: 100.6, torque: 137.1, cc: 1462 },
      { name: "1.5 S-CNG", fuel: "CNG", engine: "1.5L K15C bi-fuel", gearbox: "5-speed manual", ps: 87.78, torque: 121.5, cc: 1462 },
    ],
  },
  "maruti-suzuki/ertiga": {
    source: "https://www.marutisuzuki.com/content/dam/msil/arena/in/en/assets/cars/ertiga/brochures/Arena-Ertiga-Brochure.pdf",
    variants: [
      { name: "1.5 petrol", fuel: "Petrol", engine: "1.5L K15C", gearbox: "5-speed manual / 6-speed automatic", ps: 103.06, torque: 139, cc: 1462 },
      { name: "1.5 S-CNG", fuel: "CNG", engine: "1.5L K15C bi-fuel", gearbox: "5-speed manual", ps: 87.7, torque: 121.5, cc: 1462 },
    ],
  },
  "kia/syros": {
    source: "https://www.kia.com/in/our-vehicles/syros/showroom.html",
    variants: [
      { name: "1.0 T-GDi", fuel: "Turbo Petrol", engine: "1.0L T-GDi", gearbox: "6-speed manual / 7-speed DCT", ps: 120, torque: 172, cc: 998 },
      { name: "1.5 CRDi", fuel: "Diesel", engine: "1.5L CRDi", gearbox: "6-speed manual / 6-speed automatic", cc: 1493 },
    ],
  },
  ...Object.fromEntries(["harrier", "safari"].map(slug => [`tata/${slug}`, {
    source: "https://www.autocarindia.com/car-news/tata-harrier-and-safari-petrol-specifications-variants-revealed-438669/",
    variants: [
      { name: "2.0 Kryotec diesel", fuel: "Diesel" as const, engine: "2.0L Kryotec", gearbox: "6-speed manual / 6-speed automatic", ps: 170, torque: 350, cc: 1956 },
      { name: "1.5 Hyperion petrol", fuel: "Turbo Petrol" as const, engine: "1.5L Hyperion", gearbox: "Manual / automatic", torque: 280, cc: 1498 },
    ],
  }])),
};

export const ADDITIONAL_VEHICLES: Vehicle[] = seeds.map(([brand, name, slug, bodyType, fuelType, seats, engine, transmission, ps, torque, cc], index) => {
  const [manufacturerName, sourceUrl] = brands[brand];
  const id = `${brand}-${slug}`;
  const genName = "India lineup · generation review pending";
  const note = "India specifications shown where documented. Confirm current trim availability with the manufacturer.";
  const vehicle: Vehicle = {
    id: `veh-${id}`, manufacturerId: `mfr-${brand === "maruti-suzuki" ? "maruti" : brand === "mg-motor" ? "mg" : brand === "force-motors" ? "force" : brand === "mercedes-benz" ? "mercedes" : brand}`,
    manufacturerSlug: brand, manufacturerName, name, slug, bodyType, segment: bodyType,
    introductionYear: 0, discontinuedYear: slug === "tigor" ? 2026 : null, status: slug === "tigor" ? "Discontinued" : "Active",
    tagline: `${manufacturerName} ${name} · India market`, description: note,
    isFeatured: false, isHistoricalIcon: false, recentlyAddedRank: 100 + index,
    heroImageUrl: "", heroImageAlt: `${manufacturerName} ${name}`, heroImageCredit: "Verified photograph unavailable",
    photoMatchStatus: "pending-photo",
    generations: [{
      id: `gen-${id}`, name: genName, generationCode: "Not verified", modelYear: 2026,
      startYear: 0, endYear: null, faceliftInformation: note, platformArchitecture: "Not verified",
      editorialSummary: note, hasVerified3DModel: false, model3DNote: "No verified 3D model attached.",
      paintOptions: [], assets: [],
      sources: [{ sourceName: `${manufacturerName} India lineup`, sourceUrl, verificationDate: "2026-12-29", claimType: "Official" }],
      variants: [{
        id: `var-${id}`, name: "India powertrain reference", trimLevel: "Reference", modelYear: 2026,
        engineLabel: engine ?? "Not verified", fuelType, transmission: transmission ?? "Not verified",
        driveType: "Not verified", priceMinInr: null, priceMaxInr: null, priceType: "Unavailable",
        priceCity: "India", priceDate: "2026", powerBhp: ps == null ? null : Math.round(ps * 0.98632 * 10) / 10,
        powerPs: ps ?? null, torqueNm: torque ?? null, displacementCc: cc ?? null,
        mileageKmpl: null, mileageType: "Unavailable", zeroToHundredSec: null, topSpeedKmph: null,
        kerbWeightKg: null, seatingCapacity: seats, bootSpaceL: null, groundClearanceMm: null,
        isReferenceVariant: true, keyHighlights: [], specifications: [
          { id: `${id}-engine`, category: "Engine", name: "Powertrain", value: engine ?? "Not verified" },
          { id: `${id}-transmission`, category: "Transmission", name: "Transmission options", value: transmission ?? "Not verified" },
        ],
      }],
    }],
  };
  const details = verifiedPowertrains[`${brand}/${slug}`];
  if (details) {
    const gen = vehicle.generations[0];
    const base = gen.variants[0];
    gen.sources = [{ sourceName: `${manufacturerName} India specification reference`, sourceUrl: details.source, verificationDate: "2026-12-29", claimType: details.source.includes("autocarindia.com") ? "Reported" : "Official" }];
    gen.variants = details.variants.map((p, i): VehicleVariant => ({
      ...base, id: `var-${id}-${i}`, name: p.name, trimLevel: p.name,
      engineLabel: p.engine, fuelType: p.fuel, transmission: p.gearbox,
      powerPs: p.ps ?? null, powerBhp: p.ps == null ? null : Math.round(p.ps * 0.98632 * 10) / 10,
      torqueNm: p.torque ?? null, displacementCc: p.cc ?? null,
      seatingCapacity: p.seats ?? seats, isReferenceVariant: i === 0,
      priceMinInr: p.priceMin ?? null, priceMaxInr: p.priceMax ?? p.priceMin ?? null,
      priceType: p.priceMin == null ? "Unavailable" : "Ex-showroom",
      priceCity: "India · manufacturer listing",
      specifications: [
        { id: `${id}-${i}-e`, category: "Engine", name: "Powertrain", value: p.engine, attribution: gen.sources[0] },
        { id: `${id}-${i}-t`, category: "Transmission", name: "Gearbox", value: p.gearbox, attribution: gen.sources[0] },
        ...(p.ps == null ? [] : [{ id: `${id}-${i}-p`, category: "Engine" as const, name: "Manufacturer output", value: `${p.ps} PS${p.torque == null ? "" : ` / ${p.torque} Nm`}`, attribution: gen.sources[0] }]),
      ],
    }));
  }
  return vehicle;
});
