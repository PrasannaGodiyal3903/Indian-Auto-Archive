const fs = require("fs");
require("./load-catalog.cjs");
const { VEHICLES } = require("../src/data/vehicles.ts");
const quality = require("../src/data/image-quality.json");
const official = require("../src/data/official-images.json");
const commonsVerified = fs.existsSync("src/data/commons-verified.json")
  ? require("../src/data/commons-verified.json")
  : {};

const active = VEHICLES.filter((v) => v.status === "Active");
const records = active.map((v) => {
  const g = v.generations[0];
  const isPlaceholder = v.heroImageUrl.startsWith("data:");
  const file = isPlaceholder ? null : v.heroImageUrl.split("/").pop();
  const image = file ? quality[file] : null;
  const cv = commonsVerified[v.id];
  const off = official[v.id];
  return {
    id: v.id,
    manufacturer: v.manufacturerName,
    model: v.name,
    photoMatchStatus: v.photoMatchStatus,
    image:
      image && image.meetsHighRes
        ? {
            file,
            width: image.width,
            height: image.height,
            meetsHighRes: image.meetsHighRes,
            mediaKind: image.mediaKind,
            source: cv?.file === file ? cv.commonsUrl : off?.sourcePage,
            license: cv?.file === file ? cv.license : "Manufacturer copyright",
          }
        : null,
    imageView: image && image.meetsHighRes ? g.assets[0]?.viewType ?? null : null,
    galleryImages: g.assets.filter((a) => a.type === "image").length,
    sourceLinkedPowertrainPlan: g.variants.some((p) => /-powertrain-|-india-/.test(p.id)),
    variantCount: g.variants.length,
    verified3D: Boolean(g.hasVerified3DModel && g.model3DUrl),
  };
});

const summary = {
  activeModels: records.length,
  highResImagesDisplayed: records.filter((r) => r.image).length,
  commonsPhotographsDisplayed: records.filter((r) => r.image && r.image.mediaKind === "photograph").length,
  manufacturerImagesDisplayed: records.filter((r) => r.image && r.image.mediaKind !== "photograph" && r.image.mediaKind !== "render").length,
  manufacturerRendersDisplayed: records.filter((r) => r.image && r.image.mediaKind === "render").length,
  missingHighResImages: records.filter((r) => !r.image).length,
  multiImageGalleries: records.filter((r) => r.galleryImages > 1).length,
  sourceLinkedPowertrainPlans: records.filter((r) => r.sourceLinkedPowertrainPlan).length,
  verified3DModels: records.filter((r) => r.verified3D).length,
};

fs.writeFileSync("catalog-completion-audit.json", JSON.stringify({ summary, records }, null, 2) + "\n");
console.log(JSON.stringify(summary, null, 2));
