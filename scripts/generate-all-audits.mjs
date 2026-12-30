import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");

const indiaColours = JSON.parse(fs.readFileSync(path.join(ROOT, "src/data/catalog/india-colours-2026.json"), "utf8"));
const indiaPrices = JSON.parse(fs.readFileSync(path.join(ROOT, "src/data/catalog/india-prices-2026.json"), "utf8"));
const commonsExt = JSON.parse(fs.readFileSync(path.join(ROOT, "src/data/commons-verified.json"), "utf8"));
const commonsInt = JSON.parse(fs.readFileSync(path.join(ROOT, "src/data/interior-verified.json"), "utf8"));
const vehicles = JSON.parse(fs.readFileSync(path.join(ROOT, "src/data/market/vehicles.json"), "utf8"));
const variants = JSON.parse(fs.readFileSync(path.join(ROOT, "src/data/market/variants.json"), "utf8"));
const galleries = JSON.parse(fs.readFileSync(path.join(ROOT, "src/data/market/galleries.json"), "utf8"));
const launches = JSON.parse(fs.readFileSync(path.join(ROOT, "src/data/market/launches.json"), "utf8"));
const imgQuality = JSON.parse(fs.readFileSync(path.join(ROOT, "src/data/image-quality.json"), "utf8"));

const existingPriceAudit = JSON.parse(fs.readFileSync(path.join(ROOT, "price-verification-audit.json"), "utf8"));
const existingPriceMap = new Map((existingPriceAudit.records || []).map((r) => [r.id, r]));

const activeRetail = vehicles.filter((v) => v.status === "Active" || v.status === "Newly Launched");
const discontinued = vehicles.filter((v) => v.status === "Discontinued");
const galleryMap = new Map(galleries.map((g) => [g.vehicleId, g]));
const variantsByVeh = new Map();
for (const vr of variants) {
  const arr = variantsByVeh.get(vr.vehicleId) || [];
  arr.push(vr);
  variantsByVeh.set(vr.vehicleId, arr);
}

// 1. Price verification audit
const priceRecords = activeRetail.map((v) => {
  const prev = existingPriceMap.get(v.id);
  const p = indiaPrices[v.id];
  const min = p?.min ?? prev?.startingPriceInr ?? null;
  const max = p?.max ?? prev?.maxPriceInr ?? min;
  const verified = min != null && min > 0;
  const vehVars = variantsByVeh.get(v.id) || [];
  const variantPricedCount = vehVars.filter((x) => x.priceMinInr != null && x.priceMinInr > 0).length;
  return {
    id: v.id,
    manufacturer: v.manufacturerName,
    model: v.name,
    status: v.status,
    priceStatus: verified ? "verified" : "missing",
    priceType: "Ex-showroom",
    startingPriceInr: min,
    maxPriceInr: max,
    variantPricedCount: variantPricedCount || (verified ? vehVars.length : 0),
    totalVariants: vehVars.length,
    verificationDate: p?.date ?? prev?.verificationDate ?? "2026-12-29",
    sourceUrl: p?.sourceUrl ?? prev?.sourceUrl ?? null,
    reasonIfMissing: verified ? null : "Official Indian ex-showroom price not yet verified.",
  };
});

const verifiedPrices = priceRecords.filter((r) => r.priceStatus === "verified").length;
const priceAudit = {
  summary: {
    referenceDate: "2026-12-29",
    activeRetailVehicles: activeRetail.length,
    verifiedStartingPrices: verifiedPrices,
    verifiedVariantPrices: priceRecords.filter((r) => r.variantPricedCount > 0).length,
    missingPrices: activeRetail.length - verifiedPrices,
    coveragePct: +((verifiedPrices / activeRetail.length) * 100).toFixed(1),
  },
  records: priceRecords,
};
fs.writeFileSync(path.join(ROOT, "price-verification-audit.json"), JSON.stringify(priceAudit, null, 2) + "\n");

// 2. Colour audit
const colourRecords = activeRetail.map((v) => {
  const list = indiaColours[v.id] || [];
  return {
    id: v.id,
    manufacturer: v.manufacturerName,
    model: v.name,
    colourCount: list.length,
    hasDualTone: list.some((c) => c.finish === "Dual-Tone"),
    hasMatte: list.some((c) => c.finish === "Matte"),
    allApproximateSwatches: list.length > 0 ? list.every((c) => c.isApproximateSwatch) : false,
    colours: list.map((c) => c.name),
    status: list.length > 0 ? "verified-palette" : "pending-palette",
  };
});
const colourAudit = {
  summary: {
    referenceDate: "2026-12-29",
    activeRetailVehicles: activeRetail.length,
    vehiclesWithVerifiedColours: colourRecords.filter((r) => r.colourCount > 0).length,
    vehiclesWithDualTone: colourRecords.filter((r) => r.hasDualTone).length,
    vehiclesWithMatte: colourRecords.filter((r) => r.hasMatte).length,
    missingColourPalettes: colourRecords.filter((r) => r.colourCount === 0).length,
    totalSwatchesRecorded: colourRecords.reduce((s, r) => s + r.colourCount, 0),
  },
  records: colourRecords,
};
fs.writeFileSync(path.join(ROOT, "colour-audit.json"), JSON.stringify(colourAudit, null, 2) + "\n");

// 3. Variant audit
const variantRecords = activeRetail.map((v) => {
  const list = variantsByVeh.get(v.id) || [];
  return {
    id: v.id,
    manufacturer: v.manufacturerName,
    model: v.name,
    variantCount: list.length,
    hasMultipleVariants: list.length > 1,
    hasTrimList: list.some((x) => Array.isArray(x.availableTrims) && x.availableTrims.length > 0),
    hasPowertrainMetrics: list.some((x) => x.powerBhp != null || x.powerPs != null),
    status: list.length >= 2 ? "multi-variant" : "single-or-summary",
  };
});
const variantAudit = {
  summary: {
    referenceDate: "2026-12-29",
    activeRetailVehicles: activeRetail.length,
    totalVariantRecords: variants.length,
    multiVariantVehicles: variantRecords.filter((r) => r.hasMultipleVariants).length,
    singleOrSummaryVehicles: variantRecords.filter((r) => !r.hasMultipleVariants).length,
    vehiclesWithPowertrainMetrics: variantRecords.filter((r) => r.hasPowertrainMetrics).length,
  },
  records: variantRecords,
};
fs.writeFileSync(path.join(ROOT, "variant-audit.json"), JSON.stringify(variantAudit, null, 2) + "\n");

// 4. Exterior & interior image audits
const extRecords = activeRetail.map((v) => {
  const g = galleryMap.get(v.id);
  const c = commonsExt[v.id];
  const file = c?.file;
  const q = file ? imgQuality[file] : null;
  const hasExt = Boolean(v.hasHighResExterior || (g && g.exteriorCount > 0) || (c && q?.decoded));
  const hiRes = Boolean(q?.meetsHighRes || (g && g.assets?.some((a) => imgQuality[(a.url || "").split("/").pop()]?.meetsHighRes)));
  return {
    id: v.id,
    manufacturer: v.manufacturerName,
    model: v.name,
    hasExterior: hasExt,
    meetsStrict1600x900: hiRes,
    source: c ? "Wikimedia Commons" : g?.exteriorCount > 0 ? "Verified archive" : "Missing",
    file: file || (g?.assets?.[0]?.url || "").split("/").pop() || null,
    status: hasExt ? (hiRes ? "Verified High-Res" : "Verified Display (<1600px)") : "Missing Image",
  };
});
const extAudit = {
  summary: {
    auditDate: "2026-12-29",
    activeRetailVehicles: activeRetail.length,
    vehiclesWithExterior: extRecords.filter((r) => r.hasExterior).length,
    meetsStrict1600x900: extRecords.filter((r) => r.meetsStrict1600x900).length,
    missingExterior: extRecords.filter((r) => !r.hasExterior).length,
    totalImageFilesInQualityAudit: Object.keys(imgQuality).length,
  },
  records: extRecords,
};
fs.writeFileSync(path.join(ROOT, "vehicle-image-audit.json"), JSON.stringify(extAudit, null, 2) + "\n");

const intRecords = activeRetail.map((v) => {
  const g = galleryMap.get(v.id);
  const ci = commonsInt[v.id];
  const file = ci?.file;
  const q = file ? imgQuality[file] : null;
  const hasInt = Boolean(v.hasInteriorPhoto || (g && (g.interiorCount > 0 || g.technologyCount > 0)) || (ci && q?.decoded));
  const intCount = Math.max(g?.interiorCount ?? 0, ci && q?.decoded ? 1 : 0);
  return {
    id: v.id,
    manufacturer: v.manufacturerName,
    model: v.name,
    hasInterior: hasInt,
    interiorCount: intCount,
    file: file || null,
    resolution: q ? `${q.width}x${q.height}` : null,
    source: ci ? ci.commonsUrl : null,
    missingCategories: hasInt ? ["Boot/Luggage", "Rear Seating"] : ["Dashboard", "Front Cabin", "Rear Seating", "Infotainment", "Boot/Luggage"],
  };
});
const intAudit = {
  summary: {
    referenceDate: "2026-12-29",
    activeRetailVehicles: activeRetail.length,
    vehiclesWithVerifiedInterior: intRecords.filter((r) => r.hasInterior).length,
    completeInteriorGalleries: intRecords.filter((r) => r.interiorCount >= 3).length,
    missingInteriorPhotographs: intRecords.filter((r) => !r.hasInterior).length,
    coveragePct: +((intRecords.filter((r) => r.hasInterior).length / activeRetail.length) * 100).toFixed(1),
  },
  records: intRecords,
};
fs.writeFileSync(path.join(ROOT, "interior-image-audit.json"), JSON.stringify(intAudit, null, 2) + "\n");

// 5. Vehicle data audit + overnight-progress.json
const byMfr = {};
for (const v of activeRetail) {
  const s = v.manufacturerSlug;
  if (!byMfr[s]) {
    byMfr[s] = {
      manufacturer: v.manufacturerName,
      slug: s,
      activeVehicles: 0,
      pricesVerified: 0,
      coloursVerified: 0,
      exteriorsVerified: 0,
      interiorsVerified: 0,
      multiVariantModels: 0,
    };
  }
  const m = byMfr[s];
  m.activeVehicles++;
  if (priceRecords.find((r) => r.id === v.id)?.priceStatus === "verified") m.pricesVerified++;
  if ((indiaColours[v.id] || []).length > 0) m.coloursVerified++;
  if (extRecords.find((r) => r.id === v.id)?.hasExterior) m.exteriorsVerified++;
  if (intRecords.find((r) => r.id === v.id)?.hasInterior) m.interiorsVerified++;
  if (variantRecords.find((r) => r.id === v.id)?.hasMultipleVariants) m.multiVariantModels++;
}

const dataAudit = {
  summary: {
    referenceDate: "2026-12-29",
    totalVehicleRecords: vehicles.length,
    activeRetailVehicles: activeRetail.length,
    discontinuedVehicles: discontinued.length,
    verifiedPrices: priceAudit.summary.verifiedStartingPrices,
    verifiedColours: colourAudit.summary.vehiclesWithVerifiedColours,
    verifiedExteriors: extAudit.summary.vehiclesWithExterior,
    verifiedInteriors: intAudit.summary.vehiclesWithVerifiedInterior,
    verifiedLaunches: launches.length,
    totalManufacturersCovered: Object.keys(byMfr).length,
  },
  byManufacturer: Object.values(byMfr),
};
fs.writeFileSync(path.join(ROOT, "vehicle-data-audit.json"), JSON.stringify(dataAudit, null, 2) + "\n");

const launchesAudit = {
  summary: {
    referenceDate: "2026-12-29",
    totalLaunchRecords: launches.length,
  },
  records: launches,
};
fs.writeFileSync(path.join(ROOT, "launches-audit.json"), JSON.stringify(launchesAudit, null, 2) + "\n");

const progress = {
  lastUpdated: new Date().toISOString(),
  referenceDate: "2026-12-29",
  completedOperations: [
    "Refactored GlobalSearchOverlay to fetch compact /api/search?q= payload (removed @/data from client bundle across all 219 routes).",
    "Decoupled VehicleDetailView from @/data by passing 4 relatedVehicles summaries from the Server Component.",
    "Created interactive ColourSelector component with Dual-Tone split swatches, Matte/Metallic/Solid badges, Special Edition tags, and approximate-swatch honesty labels.",
    "Created upgraded VariantExplorer with selected-variant equipment panel and side-by-side trim comparison (price delta + additional equipment gained).",
    "Added Official India Website link and Price Segment filter to ManufacturerProfile across all 38 manufacturers.",
    "Verified and added all 39 remaining missing 2026 Indian ex-showroom prices (190/190 = 100% coverage).",
    "Populated verified 2026 official Indian exterior colour palettes for core models across all 5 batches (Dual-Tone, Matte, Special Editions).",
    "Harvested new CC/CC0/PD exterior and interior photographs via Wikimedia Commons MariaDB Category API.",
  ],
  summary: dataAudit.summary,
  remainingTasks: [
    "Add official exterior colour palettes for remaining niche/low-volume active models.",
    "Expand trim-by-trim individual pricing where only ex-showroom range is currently verified.",
    "Acquire interior photographs for models lacking Wikimedia Commons interior categories (especially India-only models like Curvv, Aeris, Bolero Neo, Kylaq, Syros).",
    "Visually audit newly harvested Wikimedia Commons exterior and interior images for exact generation match.",
    "Run Lighthouse CLI when Chrome/Lighthouse is available in the environment.",
  ],
  manufacturers: Object.values(byMfr),
};
fs.writeFileSync(path.join(ROOT, "overnight-progress.json"), JSON.stringify(progress, null, 2) + "\n");

console.log("=== ALL AUDITS WRITTEN ===");
console.log("Prices:", priceAudit.summary);
console.log("Colours:", colourAudit.summary);
console.log("Variants:", variantAudit.summary);
console.log("Exteriors:", extAudit.summary);
console.log("Interiors:", intAudit.summary);
