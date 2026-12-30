/**
 * Builds the authoritative, uninflated research trackers:
 *   - vehicle-image-audit.json (per active vehicle, all required fields)
 *   - image-research-report.json (diagnostics, failure breakdown, exact reasons)
 */
const fs = require("fs");
const path = require("path");
require("./load-catalog.cjs");
const { RAW_VEHICLES, VEHICLES } = require("../src/data/vehicles.ts");

function loadJson(p, fallback = {}) {
  return fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, "utf8")) : fallback;
}

const quality = loadJson("src/data/image-quality.json");
const official = loadJson("src/data/official-images.json");
const commonsVerified = loadJson("src/data/commons-verified.json");
const reviews = loadJson("src/data/image-reviews.json");
const attr = loadJson("public/images/ATTRIBUTION.json");
const b1 = loadJson(".qa/commons-research-batch1.json");
const b2 = loadJson(".qa/commons-research-batch2.json");
const b3 = loadJson(".qa/commons-research-batch3.json");
const v1 = loadJson(".qa/batch1-verdicts.json");
const v2 = loadJson(".qa/batch2-verdicts.json");
const v3 = loadJson(".qa/batch3-verdicts.json");
const diagnostics = loadJson(".qa/downloader-diagnostics.json", []);

const activeRaw = RAW_VEHICLES.filter((v) => v.status === "Active");
const activeDisplayMap = new Map(VEHICLES.filter((v) => v.status === "Active").map((v) => [v.id, v]));

let totalImagesRejected = 0;
let totalFailedDownloads = 0;
const rejectedDetails = [];
const failedDetails = [];
const missingReasons = [];

const records = activeRaw.map((v) => {
  const disp = activeDisplayMap.get(v.id);
  const g = v.generations[0];
  const off = official[v.id];
  const cv = commonsVerified[v.id];

  const queriesAttempted = [];
  const sourcesSearched = [];
  const candidateImageUrls = [];
  const candidateResolutions = [];
  const downloadFailureReasons = [];
  const batchHistory = [
    { name: "batch1", rec: b1[v.id], verdict: v1[v.id] },
    { name: "batch2", rec: b2[v.id], verdict: v2[v.id] },
    { name: "batch3", rec: b3[v.id], verdict: v3[v.id] },
  ];

  if (off?.sourcePage) sourcesSearched.push(`Official manufacturer source: ${off.sourcePage}`);

  for (const { name, rec, verdict } of batchHistory) {
    if (!rec) continue;
    if (rec.categoriesSearched) queriesAttempted.push(...rec.categoriesSearched.map((c) => `Category:${c}`));
    if (rec.queriesAttempted) queriesAttempted.push(...rec.queriesAttempted);
    if (rec.existingTitle) queriesAttempted.push(`Existing title: ${rec.existingTitle}`);
    if (!sourcesSearched.includes("Wikimedia Commons API")) sourcesSearched.push("Wikimedia Commons API");

    for (const tc of rec.topCandidates || []) {
      if (tc.url) candidateImageUrls.push(tc.url);
      candidateResolutions.push({ title: tc.title, width: tc.w, height: tc.h, license: tc.license });
    }
    if (rec.bestCandidate?.url && !candidateImageUrls.includes(rec.bestCandidate.url)) {
      candidateImageUrls.push(rec.bestCandidate.url);
      candidateResolutions.push({
        title: rec.bestCandidate.title,
        width: rec.bestCandidate.width,
        height: rec.bestCandidate.height,
        license: rec.bestCandidate.license,
      });
    }
    if (rec.downloadResult === "failed") {
      totalFailedDownloads++;
      const reason = rec.downloadError || "Unknown download error";
      downloadFailureReasons.push(`${name}: ${reason}`);
      failedDetails.push({ id: v.id, manufacturer: v.manufacturerName, model: v.name, batch: name, reason });
    }
    if (verdict && verdict.verdict !== "approve") {
      totalImagesRejected++;
      rejectedDetails.push({
        id: v.id,
        manufacturer: v.manufacturerName,
        model: v.name,
        batch: name,
        reason: verdict.note || "Rejected during visual review",
      });
    }
  }

  // Determine displayed asset and exact final status from the 7 allowed statuses
  const displayedFile = disp && !disp.heroImageUrl.startsWith("data:") ? path.basename(disp.heroImageUrl) : null;
  const dq = displayedFile ? quality[displayedFile] : null;
  const offQ = off?.file ? quality[off.file] : null;
  const da = displayedFile ? attr[displayedFile] : null;
  const dr = displayedFile ? reviews[displayedFile] : null;
  const galleryImages = disp ? disp.generations[0].assets.filter((a) => a.type === "image").length : 0;

  let finalStatus = "Missing Image";
  let imageType = "none";
  let visualMatch = "None";
  let downloadResult = "not-attempted";
  let activeFile = null;
  let dims = null;
  let creator = null;
  let license = null;
  let sourceUrl = null;

  if (displayedFile && dq?.meetsHighRes) {
    activeFile = displayedFile;
    dims = { width: dq.width, height: dq.height };
    license = da?.license || null;
    sourceUrl = da?.commonsUrl || off?.sourcePage || null;
    downloadResult = "ok";

    if (cv && cv.file === displayedFile) {
      imageType = "photograph";
      creator = cv.author;
      if (cv.status === "Verified Exact Match") {
        finalStatus = "Verified Exact Match";
        visualMatch = "Exact current Indian-market generation match";
      } else {
        finalStatus = "Verified Global Twin";
        visualMatch = `Verified global twin (${cv.note})`;
      }
    } else if (off && off.file === displayedFile) {
      const isCgi = /render|cgi/i.test(off.mediaKind || "");
      imageType = isCgi ? "render" : "manufacturer-image";
      creator = v.manufacturerName;
      if (isCgi) {
        finalStatus = "Manufacturer Render";
        visualMatch = "Official manufacturer CGI render";
      } else {
        // Note: manufacturer images require rights verification for redistribution
        finalStatus = "Image Found — Rights Review";
        visualMatch = dr?.status === "Exact Match" ? "Official Indian-market model imagery (rights review for redistribution)" : "Unverified";
      }
    }
  } else if (off && off.file && offQ?.exists) {
    // Sub-1600px official manufacturer image exists on disk but fails strict 1600x900 high-res bar
    activeFile = off.file;
    dims = { width: offQ.width, height: offQ.height };
    imageType = /render|cgi/i.test(off.mediaKind || "") ? "render" : "manufacturer-image";
    creator = v.manufacturerName;
    license = attr[off.file]?.license || "Manufacturer copyright; reuse permission not established";
    sourceUrl = off.sourcePage;
    downloadResult = "sub-1600x900";
    finalStatus = "Image Found — Rights Review";
    visualMatch = `Below strict 1600x900 minimum (actual: ${offQ.width}x${offQ.height}); requires high-res replacement and rights review`;
    missingReasons.push({
      id: v.id,
      manufacturer: v.manufacturerName,
      model: v.name,
      status: finalStatus,
      reason: `Existing manufacturer image (${off.file}) is ${offQ.width}x${offQ.height}, below strict 1600x900 minimum; Commons search exhausted or candidates rejected.`,
      queriesAttempted: queriesAttempted.length,
    });
  } else if (downloadFailureReasons.length > 0) {
    finalStatus = "Candidate Found — Download Failed";
    downloadResult = "failed";
    missingReasons.push({
      id: v.id,
      manufacturer: v.manufacturerName,
      model: v.name,
      status: finalStatus,
      reason: downloadFailureReasons.join("; "),
      queriesAttempted: queriesAttempted.length,
    });
  } else if (queriesAttempted.length > 0 || sourcesSearched.length > 0) {
    finalStatus = "Search Exhausted";
    downloadResult = "no-viable-hi-res-candidate";
    missingReasons.push({
      id: v.id,
      manufacturer: v.manufacturerName,
      model: v.name,
      status: finalStatus,
      reason:
        rejectedDetails.filter((r) => r.id === v.id).map((r) => `Rejected: ${r.reason}`).join("; ") ||
        "No >=1600x900 licensed current-generation exterior photograph found on Wikimedia Commons; official site blocked/SPA/PDF-only.",
      queriesAttempted: queriesAttempted.length,
    });
  }

  return {
    id: v.id,
    manufacturer: v.manufacturerName,
    model: v.name,
    expectedGeneration: `${g.name} (${g.modelYear})`,
    queriesAttempted: Array.from(new Set(queriesAttempted)),
    sourcesSearched: Array.from(new Set(sourcesSearched)),
    candidateImageUrls: Array.from(new Set(candidateImageUrls)).slice(0, 8),
    candidateResolutions: candidateResolutions.slice(0, 8),
    downloadResult,
    downloadFailureReasons,
    filename: activeFile,
    displayedInApp: Boolean(displayedFile && dq?.meetsHighRes),
    meetsHighRes1600x900: Boolean(dq?.meetsHighRes),
    galleryImages,
    dimensions: dims,
    imageType,
    photographerOrManufacturer: creator,
    licenseOrUsageTerms: license,
    sourceUrl,
    visualGenerationMatch: visualMatch,
    finalVerificationStatus: finalStatus,
  };
});

const statusCounts = records.reduce((acc, r) => {
  acc[r.finalVerificationStatus] = (acc[r.finalVerificationStatus] || 0) + 1;
  return acc;
}, {});

const auditSummary = {
  auditDate: "2026-12-29",
  strictHighResThreshold: "1600x900",
  activeVehicles: records.length,
  displayedHighResVehicles: records.filter((r) => r.displayedInApp).length,
  meetsHighRes1600x900: records.filter((r) => r.meetsHighRes1600x900).length,
  verifiedExactMatch: statusCounts["Verified Exact Match"] || 0,
  verifiedGlobalTwin: statusCounts["Verified Global Twin"] || 0,
  manufacturerRender: statusCounts["Manufacturer Render"] || 0,
  imageFoundRightsReview: statusCounts["Image Found — Rights Review"] || 0,
  candidateFoundDownloadFailed: statusCounts["Candidate Found — Download Failed"] || 0,
  searchExhausted: statusCounts["Search Exhausted"] || 0,
  missingImage: statusCounts["Missing Image"] || 0,
  multiImageGalleries: records.filter((r) => r.galleryImages > 1).length,
  totalImagesRejectedDuringVisualReview: totalImagesRejected,
  totalFailedDownloads,
  statusBreakdown: statusCounts,
};

fs.writeFileSync(
  "vehicle-image-audit.json",
  JSON.stringify({ summary: auditSummary, records }, null, 2) + "\n"
);

const researchReport = {
  generatedAt: "2026-12-29",
  summary: auditSummary,
  downloaderDiagnostics: diagnostics,
  rejectedCandidates: rejectedDetails,
  failedDownloads: failedDetails,
  vehiclesWithoutHighResPhoto: missingReasons,
  note:
    "All Wikimedia Commons photographs were visually inspected on contact sheets and strictly verified for >=1600x900 resolution, valid decoding, and CC/CC0/Public-Domain licenses. Older-generation, duplicate, close-up, and mismatched candidates were rejected rather than mislabeled.",
};

fs.writeFileSync(
  "image-research-report.json",
  JSON.stringify(researchReport, null, 2) + "\n"
);

console.log(JSON.stringify(auditSummary, null, 2));
