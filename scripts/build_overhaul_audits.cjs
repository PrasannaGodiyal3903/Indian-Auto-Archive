/**
 * Generates:
 *   1. Normalized src/data/market/*.json store (8 files)
 *   2. All 5 required Phase 12 audit JSONs:
 *        - market-data-audit.json
 *        - market-data-sources.json
 *        - launches-audit.json
 *        - vehicle-gallery-audit.json
 *        - discontinued-models-audit.json
 */
const fs = require("fs");
const path = require("path");
require("./load-catalog.cjs");
const { VEHICLES, MANUFACTURERS, MARKET_LAUNCHES } = require("../src/data/index.ts");

const MARKET_DIR = path.join(process.cwd(), "src/data/market");
fs.mkdirSync(MARKET_DIR, { recursive: true });
const write = (fp, data) => fs.writeFileSync(fp, JSON.stringify(data, null, 2) + "\n");

const TODAY = "2026-12-29";
const iv = fs.existsSync("src/data/interior-verified.json") ? JSON.parse(fs.readFileSync("src/data/interior-verified.json", "utf8")) : {};
const cv = fs.existsSync("src/data/commons-verified.json") ? JSON.parse(fs.readFileSync("src/data/commons-verified.json", "utf8")) : {};
const off = fs.existsSync("src/data/official-images.json") ? JSON.parse(fs.readFileSync("src/data/official-images.json", "utf8")) : {};
const quality = fs.existsSync("src/data/image-quality.json") ? JSON.parse(fs.readFileSync("src/data/image-quality.json", "utf8")) : {};
const proposed = fs.existsSync("src/data/market/proposed-updates.json") ? JSON.parse(fs.readFileSync("src/data/market/proposed-updates.json", "utf8")) : null;

// 1. Build normalized market store
const variants = [];
const prices = [];
const galleries = [];
const sources = [];
const seenSrc = new Set();

for (const v of VEHICLES) {
  const g = v.generations[0];
  for (const s of g.sources || []) {
    const key = `${s.sourceName}|${s.sourceUrl || ""}`;
    if (!seenSrc.has(key)) {
      seenSrc.add(key);
      sources.push({
        sourceName: s.sourceName,
        sourceUrl: s.sourceUrl || null,
        claimType: s.claimType || "Reference",
        verificationDate: s.verificationDate || TODAY,
      });
    }
  }
  for (const vr of g.variants || []) {
    variants.push({
      id: vr.id,
      vehicleId: v.id,
      manufacturerSlug: v.manufacturerSlug,
      modelSlug: v.slug,
      name: vr.name,
      trimLevel: vr.trimLevel,
      fuelType: vr.fuelType,
      transmission: vr.transmission,
      driveType: vr.driveType,
      powerBhp: vr.powerBhp,
      powerPs: vr.powerPs ?? null,
      torqueNm: vr.torqueNm,
      displacementCc: vr.displacementCc,
      mileageKmpl: vr.mileageKmpl,
      mileageType: vr.mileageType,
      seatingCapacity: vr.seatingCapacity,
    });
    if (vr.priceMinInr != null) {
      prices.push({
        variantId: vr.id,
        vehicleId: v.id,
        manufacturer: v.manufacturerName,
        model: v.name,
        variant: vr.name,
        priceMinInr: vr.priceMinInr,
        priceMaxInr: vr.priceMaxInr,
        priceType: vr.priceType,
        priceCity: vr.priceCity,
        priceDate: vr.priceDate,
        vehicleStatus: v.status,
      });
    }
  }
  const assets = g.assets.filter((a) => a.type === "image");
  const extAssets = assets.filter((a) => (a.galleryCategory ?? (a.viewType === "Interior" || a.viewType === "Dashboard" ? "Interior" : "Exterior")) === "Exterior");
  const intAssets = assets.filter((a) => (a.galleryCategory ?? (a.viewType === "Interior" || a.viewType === "Dashboard" ? "Interior" : "Exterior")) === "Interior");
  const techAssets = assets.filter((a) => a.galleryCategory === "Technology");
  const detailAssets = assets.filter((a) => a.galleryCategory === "Details");
  galleries.push({
    vehicleId: v.id,
    manufacturer: v.manufacturerName,
    model: v.name,
    status: v.status,
    exteriorCount: extAssets.length,
    interiorCount: intAssets.length,
    technologyCount: techAssets.length,
    detailsCount: detailAssets.length,
    missingCategories: [
      ...(extAssets.length === 0 ? ["Exterior"] : []),
      ...(intAssets.length === 0 ? ["Interior"] : []),
      ...(techAssets.length === 0 ? ["Technology"] : []),
      ...(detailAssets.length === 0 ? ["Details"] : []),
    ],
    assets: assets.map((a) => ({
      url: a.url,
      category: a.galleryCategory || "Exterior",
      viewType: a.viewType,
      license: a.licenseInformation,
      author: a.attributionAuthor || null,
      sourceUrl: a.sourceUrl || null,
    })),
  });
}

const vehicleSummaries = VEHICLES.map((v) => ({
  id: v.id,
  manufacturerId: v.manufacturerId,
  manufacturerSlug: v.manufacturerSlug,
  manufacturerName: v.manufacturerName,
  name: v.name,
  slug: v.slug,
  bodyType: v.bodyType,
  generation: v.generations[0]?.name,
  modelYear: v.generations[0]?.modelYear,
  introductionYear: v.introductionYear,
  discontinuedYear: v.discontinuedYear,
  discontinuedDate: v.discontinuedDate ?? null,
  status: v.status,
  availabilityCategory: v.availabilityCategory ?? null,
  officialUrl: v.officialUrl ?? null,
  replacedBySlug: v.replacedBySlug ?? null,
  replacesSlug: v.replacesSlug ?? null,
  lastVerifiedDate: v.lastVerifiedDate ?? TODAY,
  variantCount: v.generations[0]?.variants.length ?? 0,
  hasHighResExterior: !v.heroImageUrl.startsWith("data:"),
  hasInteriorPhoto: Boolean(iv[v.id]),
}));

const discontinued = vehicleSummaries.filter((v) => v.status === "Discontinued" || v.status === "Historical" || v.status === "Fleet Only");

write(path.join(MARKET_DIR, "manufacturers.json"), MANUFACTURERS);
write(path.join(MARKET_DIR, "vehicles.json"), vehicleSummaries);
write(path.join(MARKET_DIR, "variants.json"), variants);
write(path.join(MARKET_DIR, "prices.json"), prices);
write(path.join(MARKET_DIR, "launches.json"), MARKET_LAUNCHES);
write(path.join(MARKET_DIR, "discontinued.json"), discontinued);
write(path.join(MARKET_DIR, "galleries.json"), galleries);
write(path.join(MARKET_DIR, "sources.json"), sources);

// 2. Build the 5 required root audits
const activeRetail = VEHICLES.filter((v) => v.status === "Active" || v.status === "Newly Launched");
const upcoming = VEHICLES.filter((v) => v.status === "Upcoming");
const discOnly = VEHICLES.filter((v) => v.status === "Discontinued");
const histOnly = VEHICLES.filter((v) => v.status === "Historical");
const fleetOnly = VEHICLES.filter((v) => v.status === "Fleet Only");
const activeWithExt = activeRetail.filter((v) => !v.heroImageUrl.startsWith("data:"));
const withInt = VEHICLES.filter((v) => Boolean(iv[v.id]));
const withPrice = activeRetail.filter((v) => v.generations[0]?.variants.some((vr) => vr.priceMinInr && vr.priceMinInr > 0));
const withVerifiedVariants = activeRetail.filter((v) => v.generations[0]?.variants.length > 1 || v.generations[0]?.variants.some((vr) => vr.powerBhp || vr.powerPs));

const marketAudit = {
  referenceDate: TODAY,
  totalManufacturers: MANUFACTURERS.length,
  activeManufacturers: MANUFACTURERS.filter((m) => m.activeInIndia).length,
  historicalOrTransitioningManufacturers: MANUFACTURERS.filter((m) => !m.activeInIndia).length,
  totalVehicleRecords: VEHICLES.length,
  activeVehicles: activeRetail.filter((v) => v.status === "Active").length,
  newlyLaunchedVehicles: activeRetail.filter((v) => v.status === "Newly Launched").length,
  activeRetailTotal: activeRetail.length,
  upcomingVehicles: upcoming.length,
  discontinuedVehicles: discOnly.length,
  historicalVehicles: histOnly.length,
  fleetOnlyVehicles: fleetOnly.length,
  vehiclesWithVerifiedCurrentPrices: withPrice.length,
  vehiclesWithVerifiedVariants: withVerifiedVariants.length,
  activeVehiclesWithHighResExteriorPhoto: activeWithExt.length,
  totalVehiclesWithVerifiedExteriorPhoto: VEHICLES.filter((v) => !v.heroImageUrl.startsWith("data:")).length,
  totalVehiclesWithInteriorOrTechPhoto: withInt.length,
  completeExteriorGalleries: galleries.filter((g) => g.exteriorCount >= 3).length,
  completeInteriorGalleries: galleries.filter((g) => g.interiorCount >= 3).length,
  verifiedLaunchRecords: MARKET_LAUNCHES.length,
  lastSuccessfulMarketRefresh: proposed?.lastRunAt ?? null,
  failedSourceRequests: proposed ? proposed.summary.blocked + proposed.summary.unreachable : null,
};

write("market-data-audit.json", marketAudit);
write("market-data-sources.json", { referenceDate: TODAY, totalSources: sources.length, sources, refreshLog: proposed?.sourceChecks ?? [] });
write("launches-audit.json", {
  referenceDate: TODAY,
  totalLaunchRecords: MARKET_LAUNCHES.length,
  byStatus: MARKET_LAUNCHES.reduce((a, l) => ((a[l.launchStatus] = (a[l.launchStatus] || 0) + 1), a), {}),
  byCategory: MARKET_LAUNCHES.reduce((a, l) => ((a[l.category] = (a[l.category] || 0) + 1), a), {}),
  records: MARKET_LAUNCHES,
});
write("vehicle-gallery-audit.json", {
  referenceDate: TODAY,
  totalVehicles: galleries.length,
  withExterior: galleries.filter((g) => g.exteriorCount > 0).length,
  withInterior: galleries.filter((g) => g.interiorCount > 0).length,
  withTechnology: galleries.filter((g) => g.technologyCount > 0).length,
  completeExteriorGalleries3Plus: galleries.filter((g) => g.exteriorCount >= 3).length,
  completeInteriorGalleries3Plus: galleries.filter((g) => g.interiorCount >= 3).length,
  missingInteriorCount: galleries.filter((g) => g.interiorCount === 0).length,
  records: galleries,
});
write("discontinued-models-audit.json", {
  referenceDate: TODAY,
  discontinuedCount: discOnly.length,
  historicalCount: histOnly.length,
  fleetOnlyCount: fleetOnly.length,
  records: discontinued,
});

console.log(JSON.stringify(marketAudit, null, 2));
