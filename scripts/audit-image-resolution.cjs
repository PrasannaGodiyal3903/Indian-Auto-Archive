const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const sharp = require("sharp");

const IMAGES_DIR = "public/images";
const MANIFEST_PATH = "src/data/official-images.json";
const ATTRIBUTION_PATH = "public/images/ATTRIBUTION.json";
const REVIEWS_PATH = "src/data/image-reviews.json";
const OUTPUT_PATH = "src/data/image-quality.json";

const HIGH_RES_MIN_WIDTH = 1600;
const HIGH_RES_MIN_HEIGHT = 900;

(async () => {
  const manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, "utf8"));
  const attribution = fs.existsSync(ATTRIBUTION_PATH)
    ? JSON.parse(fs.readFileSync(ATTRIBUTION_PATH, "utf8"))
    : {};
  const reviews = fs.existsSync(REVIEWS_PATH)
    ? JSON.parse(fs.readFileSync(REVIEWS_PATH, "utf8"))
    : {};

  // Collect all unique referenced files (official manifest + attribution + disk files)
  const filesToAudit = new Set();
  for (const entry of Object.values(manifest)) {
    if (entry?.file) filesToAudit.add(entry.file);
  }
  for (const file of Object.keys(attribution)) {
    if (/\.(jpg|jpeg|png|webp|avif)$/i.test(file)) filesToAudit.add(file);
  }
  for (const file of fs.readdirSync(IMAGES_DIR)) {
    if (/\.(jpg|jpeg|png|webp|avif)$/i.test(file)) filesToAudit.add(file);
  }

  const manifestByFile = new Map();
  for (const [vehicleId, entry] of Object.entries(manifest)) {
    if (entry?.file) manifestByFile.set(entry.file, { vehicleId, ...entry });
  }

  const hashToFiles = new Map();
  const data = {};

  for (const file of Array.from(filesToAudit).sort()) {
    const filePath = path.join(IMAGES_DIR, file);
    if (!fs.existsSync(filePath)) {
      data[file] = {
        exists: false,
        width: 0,
        height: 0,
        format: null,
        bytes: 0,
        sha256: null,
        duplicateOf: null,
        aspectRatio: null,
        decoded: false,
        mediaKind: manifestByFile.get(file)?.mediaKind || "unknown",
        meetsHighRes: false,
        meetsLegacy1200: false,
        displayEligible: false,
        rejectionReason: "File missing on disk",
      };
      continue;
    }

    const buf = fs.readFileSync(filePath);
    const bytes = buf.length;
    const sha256 = crypto.createHash("sha256").update(buf).digest("hex");
    let duplicateOf = null;
    if (hashToFiles.has(sha256)) {
      duplicateOf = hashToFiles.get(sha256);
    } else {
      hashToFiles.set(sha256, file);
    }

    let width = 0;
    let height = 0;
    let format = null;
    let decoded = false;
    let rejectionReason = null;

    try {
      const meta = await sharp(buf).metadata();
      // Force pixel decode check on small buffer stats to catch corrupt streams
      await sharp(buf).stats();
      width = meta.width || 0;
      height = meta.height || 0;
      format = meta.format || null;
      decoded = width > 0 && height > 0;
    } catch (err) {
      decoded = false;
      rejectionReason = `Image decode failed: ${err.message}`;
    }

    const meetsHighRes = decoded && width >= HIGH_RES_MIN_WIDTH && height >= HIGH_RES_MIN_HEIGHT;
    const meetsLegacy1200 = decoded && width >= 1200 && height >= 675;
    const aspectRatio = decoded ? Number((width / height).toFixed(3)) : null;

    const mEntry = manifestByFile.get(file);
    const isRender = /render|cgi/i.test(mEntry?.mediaKind || "");
    const mediaKind = isRender
      ? "render"
      : file.includes("-manufacturer")
        ? mEntry?.mediaKind || "manufacturer-image"
        : "photograph";

    const review = reviews[file];
    const hasReviewMatch = review?.status === "Exact Match";

    if (!rejectionReason) {
      if (!decoded) rejectionReason = "Unable to decode image";
      else if (bytes < 15000) rejectionReason = `File too small (${bytes} bytes)`;
      else if (!meetsHighRes) {
        rejectionReason = `Below strict high-res minimum 1600x900 (actual: ${width}x${height})`;
      } else if (duplicateOf) {
        rejectionReason = `Duplicate binary content of ${duplicateOf}`;
      }
    }

    // Strict eligibility: must decode, meet 1600x900, non-tiny file, and not duplicate
    const displayEligible = decoded && meetsHighRes && bytes >= 15000 && !duplicateOf;

    data[file] = {
      exists: true,
      width,
      height,
      format,
      bytes,
      sha256,
      duplicateOf,
      aspectRatio,
      decoded,
      mediaKind,
      reviewStatus: review?.status || null,
      hasReviewMatch,
      meetsHighRes,
      meetsLegacy1200,
      displayEligible,
      rejectionReason: displayEligible ? null : rejectionReason,
    };
  }

  fs.writeFileSync(OUTPUT_PATH, JSON.stringify(data, null, 2) + "\n");

  const entries = Object.values(data);
  const summary = {
    totalFilesAudited: entries.length,
    existingOnDisk: entries.filter((e) => e.exists).length,
    decodedValid: entries.filter((e) => e.decoded).length,
    failedDecode: entries.filter((e) => e.exists && !e.decoded).length,
    duplicates: entries.filter((e) => e.duplicateOf).length,
    meetsHighRes1600x900: entries.filter((e) => e.meetsHighRes).length,
    belowHighResButMeetsLegacy1200: entries.filter((e) => e.meetsLegacy1200 && !e.meetsHighRes).length,
    belowLegacy1200: entries.filter((e) => e.exists && e.decoded && !e.meetsLegacy1200).length,
    displayEligibleHighRes: entries.filter((e) => e.displayEligible).length,
    photographs: entries.filter((e) => e.exists && e.mediaKind === "photograph").length,
    renders: entries.filter((e) => e.exists && e.mediaKind === "render").length,
    manufacturerImages: entries.filter((e) => e.exists && e.mediaKind !== "photograph" && e.mediaKind !== "render").length,
  };
  console.log(JSON.stringify(summary, null, 2));
})();
