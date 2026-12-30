import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const IMG_DIR = path.join(ROOT, "public", "images");
const COMMONS_EXT_FILE = path.join(ROOT, "src", "data", "commons-verified.json");
const COMMONS_INT_FILE = path.join(ROOT, "src", "data", "interior-verified.json");

const UA = "IndianAutoArchive/1.0 (https://github.com/indian-auto-archive; educational archive)";
const ALLOWED_LIC = /(cc0|cc[- ]by|public domain|pd-|gfdl|mit)/i;
const REJECT_WORDS = /(logo|icon|badge|emblem|sketch|drawing|svg|interior|dashboard|cockpit|wheel|engine|seat|trunk|boot|wreck|crash|damaged|accident|police|taxi|ambulance|toy|model|diecast|scale|lego|poster|brochure|chart|map|flag)/i;
const INTERIOR_WORDS = /(interior|dashboard|cockpit|cabin|steering|instrument|infotainment|seats?|console)/i;
const EXTERIOR_BAD_INT = /(exterior|front|rear|side|parked|street|wheel|engine|logo|badge|crash|wreck|damaged|toy|model|diecast)/i;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function fetchJson(url) {
  const res = await fetch(url, { headers: { "User-Agent": UA } });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return res.json();
}

async function listCategoryFiles(category, limit = 50) {
  const url = `https://commons.wikimedia.org/w/api.php?action=query&format=json&generator=categorymembers&gcmtitle=${encodeURIComponent(
    category.startsWith("Category:") ? category : `Category:${category}`
  )}&gcmtype=file&gcmlimit=${limit}&prop=imageinfo&iiprop=url|size|mime|extmetadata&iiurlwidth=1920`;
  const data = await fetchJson(url);
  if (!data.query?.pages) return [];
  return Object.values(data.query.pages).map((p) => {
    const info = p.imageinfo?.[0] ?? {};
    const meta = info.extmetadata ?? {};
    return {
      title: p.title,
      width: info.width ?? 0,
      height: info.height ?? 0,
      mime: info.mime ?? "",
      url: info.url ?? "",
      thumbUrl: info.thumburl ?? info.url ?? "",
      license: (meta.LicenseShortName?.value ?? "").replace(/<[^>]+>/g, "").trim(),
      author: (meta.Artist?.value ?? "Wikimedia Commons contributor").replace(/<[^>]+>/g, "").trim().slice(0, 120),
      description: (meta.ImageDescription?.value ?? "").replace(/<[^>]+>/g, "").trim().slice(0, 180),
      pageUrl: `https://commons.wikimedia.org/wiki/${encodeURIComponent(p.title.replace(/ /g, "_"))}`,
    };
  });
}

async function listSubcategories(category, limit = 30) {
  const url = `https://commons.wikimedia.org/w/api.php?action=query&format=json&list=categorymembers&cmtitle=${encodeURIComponent(
    category.startsWith("Category:") ? category : `Category:${category}`
  )}&cmtype=subcat&cmlimit=${limit}`;
  const data = await fetchJson(url);
  return (data.query?.categorymembers ?? []).map((c) => c.title);
}

function isGoodImage(item, mode) {
  if (!/^image\/(jpeg|png|webp)$/.test(item.mime)) return false;
  if (!ALLOWED_LIC.test(item.license)) return false;
  if (item.width < 1200 || item.height < 675) return false;
  const ratio = item.width / item.height;
  if (ratio < 1.15 || ratio > 2.2) return false;
  const text = `${item.title} ${item.description}`;
  if (mode === "exterior") {
    if (REJECT_WORDS.test(item.title)) return false;
    return true;
  }
  if (!INTERIOR_WORDS.test(text)) return false;
  if (/(wreck|crash|damaged|accident|toy|model|diecast|sketch|drawing|logo)/i.test(text)) return false;
  return true;
}

function scoreImage(item, mode) {
  let s = 0;
  if (item.width >= 1600 && item.height >= 900) s += 50;
  if (item.width >= 1920) s += 20;
  const ratio = item.width / item.height;
  if (ratio >= 1.33 && ratio <= 1.85) s += 25;
  if (/(2024|2025|2026)/.test(item.title)) s += 30;
  else if (/(2022|2023)/.test(item.title)) s += 15;
  if (mode === "exterior") {
    if (/(front|IMG_|3\/4|quarter|motor show|auto expo|IAA|Geneva|Bharat)/i.test(`${item.title} ${item.description}`)) s += 15;
    if (/(rear|back)/i.test(item.title)) s -= 5;
  } else {
    if (/(dashboard|cockpit)/i.test(`${item.title} ${item.description}`)) s += 25;
    if (/(2024|2025|2026)/.test(item.title)) s += 20;
    if (!EXTERIOR_BAD_INT.test(item.title)) s += 5;
  }
  return s;
}

async function downloadFile(url, destPath) {
  const res = await fetch(url, { headers: { "User-Agent": UA } });
  if (!res.ok) throw new Error(`Download HTTP ${res.status}`);
  const buf = Buffer.from(await res.arrayBuffer());
  if (buf.length < 15000) throw new Error(`File too small (${buf.length} bytes)`);
  fs.writeFileSync(destPath, buf);
  return buf.length;
}

// Target exterior categories for currently missing active retail cars
const EXTERIOR_TARGETS = [
  { id: "veh-mahindra-scorpio-n", file: "mahindra-scorpio-n-commons-hi.jpg", cats: ["Category:Mahindra Scorpio-N", "Category:Mahindra Scorpio N"], mode: "exterior" },
  { id: "veh-bmw-x5", file: "bmw-x5-g05-lci-commons-hi.jpg", cats: ["Category:BMW G05 LCI", "Category:BMW G05"], mode: "exterior" },
  { id: "veh-tata-nexon-ev", file: "tata-nexon-ev-commons-hi.jpg", cats: ["Category:Tata Nexon EV", "Category:Tata Nexon.ev"], mode: "exterior" },
  { id: "veh-tata-tiago-ev", file: "tata-tiago-ev-commons-hi.jpg", cats: ["Category:Tata Tiago EV", "Category:Tata Tiago.ev"], mode: "exterior" },
  { id: "veh-tata-curvv", file: "tata-curvv-commons-hi.jpg", cats: ["Category:Tata Curvv"], mode: "exterior" },
  { id: "veh-maruti-suzuki-ertiga", file: "maruti-ertiga-commons-hi.jpg", cats: ["Category:Suzuki Ertiga (second generation)", "Category:Suzuki Ertiga"], mode: "exterior" },
  { id: "veh-maruti-suzuki-invicto", file: "maruti-invicto-commons-hi.jpg", cats: ["Category:Suzuki Invicto", "Category:Toyota Innova Hycross"], mode: "exterior" },
  { id: "veh-maruti-suzuki-celerio", file: "maruti-celerio-commons-hi.jpg", cats: ["Category:Suzuki Celerio (second generation)", "Category:Maruti Suzuki Celerio"], mode: "exterior" },
  { id: "veh-hyundai-venue-n-line", file: "hyundai-venue-n-line-commons-hi.jpg", cats: ["Category:Hyundai Venue N Line", "Category:Hyundai Venue"], mode: "exterior" },
  { id: "veh-kia-syros", file: "kia-syros-commons-hi.jpg", cats: ["Category:Kia Syros"], mode: "exterior" },
  { id: "veh-skoda-kylaq", file: "skoda-kylaq-commons-hi.jpg", cats: ["Category:Škoda Kylaq", "Category:Skoda Kylaq"], mode: "exterior" },
  { id: "veh-mg-motor-hector-plus", file: "mg-hector-plus-commons-hi.jpg", cats: ["Category:MG Hector Plus", "Category:MG Hector"], mode: "exterior" },
  { id: "veh-mahindra-bolero", file: "mahindra-bolero-commons-hi.jpg", cats: ["Category:Mahindra Bolero"], mode: "exterior" },
  { id: "veh-mahindra-bolero-neo", file: "mahindra-bolero-neo-commons-hi.jpg", cats: ["Category:Mahindra Bolero Neo"], mode: "exterior" },
  { id: "veh-mahindra-scorpio-classic", file: "mahindra-scorpio-classic-commons-hi.jpg", cats: ["Category:Mahindra Scorpio Classic", "Category:Mahindra Scorpio"], mode: "exterior" },
  { id: "veh-citroen-c5-aircross", file: "citroen-c5-aircross-commons-hi.jpg", cats: ["Category:Citroën C5 Aircross"], mode: "exterior" },
  { id: "veh-mercedes-benz-gle", file: "mercedes-benz-gle-commons-hi.jpg", cats: ["Category:Mercedes-Benz V167", "Category:Mercedes-Benz W167"], mode: "exterior" },
  { id: "veh-mercedes-benz-gls", file: "mercedes-benz-gls-commons-hi.jpg", cats: ["Category:Mercedes-Benz X167"], mode: "exterior" },
  { id: "veh-mercedes-benz-eqs-suv", file: "mercedes-benz-eqs-suv-commons-hi.jpg", cats: ["Category:Mercedes-Benz X296"], mode: "exterior" },
  { id: "veh-audi-q7", file: "audi-q7-commons-hi.jpg", cats: ["Category:Audi Q7 (4M)", "Category:Audi Q7 4M"], mode: "exterior" },
  { id: "veh-volvo-xc60", file: "volvo-xc60-commons-hi.jpg", cats: ["Category:Volvo XC60 (SPA)", "Category:Volvo XC60 (second generation)"], mode: "exterior" },
  { id: "veh-lexus-lx-500d", file: "lexus-lx-500d-commons-hi.jpg", cats: ["Category:Lexus LX (J310)", "Category:Lexus LX 600"], mode: "exterior" },
  { id: "veh-land-rover-range-rover-sport", file: "range-rover-sport-commons-hi.jpg", cats: ["Category:Range Rover Sport (L461)"], mode: "exterior" },
  { id: "veh-bentley-continental-gt", file: "bentley-continental-gt-commons-hi.jpg", cats: ["Category:Bentley Continental GT (4th generation)", "Category:Bentley Continental GT (3rd generation)"], mode: "exterior" },
  { id: "veh-bentley-flying-spur", file: "bentley-flying-spur-commons-hi.jpg", cats: ["Category:Bentley Flying Spur (3rd generation)", "Category:Bentley Flying Spur (2019)"], mode: "exterior" },
  { id: "veh-rolls-royce-phantom", file: "rolls-royce-phantom-commons-hi.jpg", cats: ["Category:Rolls-Royce Phantom VIII"], mode: "exterior" },
  { id: "veh-rolls-royce-ghost", file: "rolls-royce-ghost-commons-hi.jpg", cats: ["Category:Rolls-Royce Ghost (II)", "Category:Rolls-Royce Ghost II"], mode: "exterior" },
  { id: "veh-maserati-granturismo", file: "maserati-granturismo-commons-hi.jpg", cats: ["Category:Maserati GranTurismo (M189)", "Category:Maserati GranTurismo (2023)"], mode: "exterior" },
  { id: "veh-volkswagen-tayron-r-line", file: "vw-tayron-r-line-commons-hi.jpg", cats: ["Category:Volkswagen Tayron (2024)", "Category:Volkswagen Tayron R-Line"], mode: "exterior" },
  { id: "veh-force-motors-urbania", file: "force-urbania-commons-hi.jpg", cats: ["Category:Force Urbania", "Category:Force Traveller"], mode: "exterior" },
];

// Target interior categories spanning ALL 5 batches
const INTERIOR_TARGETS = [
  // Batch 1 — Indian
  { id: "veh-tata-nexon", file: "tata-nexon-interior-hi.jpg", cats: ["Category:Tata Nexon", "Category:Interior of Tata Nexon"] },
  { id: "veh-tata-harrier", file: "tata-harrier-interior-hi.jpg", cats: ["Category:Tata Harrier", "Category:Interior of Tata Harrier"] },
  { id: "veh-tata-safari", file: "tata-safari-interior-hi.jpg", cats: ["Category:Tata Safari", "Category:Interior of Tata Safari"] },
  { id: "veh-mahindra-xuv-3xo", file: "mahindra-xuv-3xo-interior-hi.jpg", cats: ["Category:Mahindra XUV 3XO", "Category:Mahindra XUV300"] },
  { id: "veh-mahindra-thar-roxx", file: "mahindra-thar-roxx-interior-hi.jpg", cats: ["Category:Mahindra Thar Roxx", "Category:Mahindra Thar ROXX"] },
  { id: "veh-mahindra-be6", file: "mahindra-be6-interior-hi.jpg", cats: ["Category:Mahindra BE 6", "Category:Mahindra BE 6e"] },
  { id: "veh-mahindra-xev-9e", file: "mahindra-xev-9e-interior-hi.jpg", cats: ["Category:Mahindra XEV 9e"] },
  { id: "veh-maruti-fronx", file: "maruti-fronx-interior-hi.jpg", cats: ["Category:Suzuki Fronx", "Category:Interior of Suzuki Fronx"] },
  { id: "veh-maruti-suzuki-baleno", file: "maruti-baleno-interior-hi.jpg", cats: ["Category:Suzuki Baleno (2022)", "Category:Interior of Suzuki Baleno"] },
  { id: "veh-maruti-suzuki-grand-vitara", file: "maruti-grand-vitara-interior-hi.jpg", cats: ["Category:Suzuki Grand Vitara (2022)"] },
  // Batch 2 — Korean & Japanese
  { id: "veh-hyundai-creta", file: "hyundai-creta-interior-hi.jpg", cats: ["Category:Interior of Hyundai Creta", "Category:Hyundai Creta (SU2)"] },
  { id: "veh-hyundai-i20", file: "hyundai-i20-interior-hi.jpg", cats: ["Category:Interior of Hyundai i20 (BI3)", "Category:Hyundai i20 (BI3)"] },
  { id: "veh-hyundai-verna", file: "hyundai-verna-interior-hi.jpg", cats: ["Category:Interior of Hyundai Accent (BN7)", "Category:Hyundai Verna (BN7)"] },
  { id: "veh-kia-seltos", file: "kia-seltos-interior-hi.jpg", cats: ["Category:Interior of Kia Seltos", "Category:Kia Seltos"] },
  { id: "veh-kia-ev6", file: "kia-ev6-interior-hi.jpg", cats: ["Category:Interior of Kia EV6", "Category:Kia EV6 interior"] },
  { id: "veh-kia-carnival", file: "kia-carnival-interior-hi.jpg", cats: ["Category:Interior of Kia Carnival (KA4)", "Category:Kia Carnival (KA4)"] },
  { id: "veh-toyota-fortuner", file: "toyota-fortuner-interior-hi.jpg", cats: ["Category:Interior of Toyota Fortuner", "Category:Toyota Fortuner (AN160)"] },
  { id: "veh-toyota-camry", file: "toyota-camry-interior-hi.jpg", cats: ["Category:Interior of Toyota Camry (XV80)", "Category:Interior of Toyota Camry (XV70)"] },
  { id: "veh-toyota-hycross", file: "toyota-hycross-interior-hi.jpg", cats: ["Category:Interior of Toyota Innova Zenix", "Category:Toyota Innova Zenix"] },
  { id: "veh-toyota-vellfire", file: "toyota-vellfire-interior-hi.jpg", cats: ["Category:Interior of Toyota Vellfire (AH40)", "Category:Toyota Vellfire (AH40)"] },
  { id: "veh-honda-city", file: "honda-city-interior-hi.jpg", cats: ["Category:Interior of Honda City (GN)", "Category:Honda City (GN)"] },
  { id: "veh-honda-elevate", file: "honda-elevate-interior-hi.jpg", cats: ["Category:Honda WR-V (DG)", "Category:Honda Elevate"] },
  { id: "veh-nissan-magnite", file: "nissan-magnite-interior-hi.jpg", cats: ["Category:Nissan Magnite"] },
  // Batch 3 — European mainstream & MG & Jeep
  { id: "veh-vw-virtus", file: "vw-virtus-interior-hi.jpg", cats: ["Category:Interior of Volkswagen Virtus", "Category:Volkswagen Virtus"] },
  { id: "veh-volkswagen-tiguan-r-line", file: "vw-tiguan-interior-hi.jpg", cats: ["Category:Interior of Volkswagen Tiguan III", "Category:Interior of Volkswagen Tiguan"] },
  { id: "veh-skoda-slavia", file: "skoda-slavia-interior-hi.jpg", cats: ["Category:Škoda Slavia", "Category:Interior of Škoda Slavia"] },
  { id: "veh-skoda-kodiaq", file: "skoda-kodiaq-interior-hi.jpg", cats: ["Category:Interior of Škoda Kodiaq II", "Category:Interior of Škoda Kodiaq"] },
  { id: "veh-skoda-octavia-rs", file: "skoda-octavia-rs-interior-hi.jpg", cats: ["Category:Interior of Škoda Octavia IV"] },
  { id: "veh-renault-duster", file: "renault-duster-interior-hi.jpg", cats: ["Category:Interior of Dacia Duster III", "Category:Interior of Renault Duster"] },
  { id: "veh-citroen-basalt", file: "citroen-basalt-interior-hi.jpg", cats: ["Category:Citroën Basalt"] },
  { id: "veh-citroen-c5-aircross", file: "citroen-c5-aircross-interior-hi.jpg", cats: ["Category:Interior of Citroën C5 Aircross"] },
  { id: "veh-mg-cyberster", file: "mg-cyberster-interior-hi.jpg", cats: ["Category:Interior of MG Cyberster", "Category:MG Cyberster"] },
  { id: "veh-jeep-wrangler", file: "jeep-wrangler-interior-hi.jpg", cats: ["Category:Interior of Jeep Wrangler (JL)"] },
  { id: "veh-jeep-grand-cherokee", file: "jeep-grand-cherokee-interior-hi.jpg", cats: ["Category:Interior of Jeep Grand Cherokee (WL)"] },
  // Batch 4 — Chinese & EV
  { id: "veh-byd-seal", file: "byd-seal-interior-hi.jpg", cats: ["Category:Interior of BYD Seal", "Category:BYD Seal interior"] },
  { id: "veh-byd-atto-3", file: "byd-atto3-interior-hi.jpg", cats: ["Category:Interior of BYD Atto 3", "Category:Interior of BYD Yuan Plus"] },
  { id: "veh-byd-emax-7", file: "byd-emax7-interior-hi.jpg", cats: ["Category:Interior of BYD M6", "Category:BYD e6 (second generation)"] },
  // Batch 5 — Luxury & Performance
  { id: "veh-bmw-i5", file: "bmw-i5-interior-hi.jpg", cats: ["Category:Interior of BMW G60", "Category:Interior of BMW i5"] },
  { id: "veh-bmw-i7", file: "bmw-i7-interior-hi.jpg", cats: ["Category:Interior of BMW G70", "Category:Interior of BMW i7"] },
  { id: "veh-bmw-x5", file: "bmw-x5-interior-hi.jpg", cats: ["Category:Interior of BMW G05"] },
  { id: "veh-bmw-m2", file: "bmw-m2-interior-hi.jpg", cats: ["Category:Interior of BMW G87"] },
  { id: "veh-bmw-ix1-lwb", file: "bmw-ix1-interior-hi.jpg", cats: ["Category:Interior of BMW U11", "Category:Interior of BMW iX1"] },
  { id: "veh-mercedes-e-class", file: "mercedes-e-class-interior-hi.jpg", cats: ["Category:Interior of Mercedes-Benz W214"] },
  { id: "veh-mercedes-benz-gla", file: "mercedes-gla-interior-hi.jpg", cats: ["Category:Interior of Mercedes-Benz H247"] },
  { id: "veh-mercedes-benz-glc", file: "mercedes-glc-interior-hi.jpg", cats: ["Category:Interior of Mercedes-Benz X254"] },
  { id: "veh-mercedes-benz-gle", file: "mercedes-gle-interior-hi.jpg", cats: ["Category:Interior of Mercedes-Benz V167"] },
  { id: "veh-mercedes-benz-gls", file: "mercedes-gls-interior-hi.jpg", cats: ["Category:Interior of Mercedes-Benz X167"] },
  { id: "veh-mercedes-benz-eqs-suv", file: "mercedes-eqs-suv-interior-hi.jpg", cats: ["Category:Interior of Mercedes-Benz X296"] },
  { id: "veh-mercedes-benz-glc-electric", file: "mercedes-glc-ev-interior-hi.jpg", cats: ["Category:Interior of Mercedes-Benz X254"] },
  { id: "veh-audi-q5", file: "audi-q5-interior-hi.jpg", cats: ["Category:Interior of Audi Q5 (GU)", "Category:Interior of Audi Q5 (FY)"] },
  { id: "veh-audi-q7", file: "audi-q7-interior-hi.jpg", cats: ["Category:Interior of Audi Q7 (4M)"] },
  { id: "veh-audi-rsq8", file: "audi-rsq8-interior-hi.jpg", cats: ["Category:Interior of Audi RS Q8"] },
  { id: "veh-porsche-911", file: "porsche-911-interior-hi.jpg", cats: ["Category:Interior of Porsche 992"] },
  { id: "veh-volvo-ex30", file: "volvo-ex30-interior-hi.jpg", cats: ["Category:Interior of Volvo EX30"] },
  { id: "veh-volvo-xc60", file: "volvo-xc60-interior-hi.jpg", cats: ["Category:Interior of Volvo XC60 (SPA)"] },
  { id: "veh-volvo-xc90", file: "volvo-xc90-interior-hi.jpg", cats: ["Category:Interior of Volvo XC90 (SPA)"] },
  { id: "veh-lexus-lm", file: "lexus-lm-interior-hi.jpg", cats: ["Category:Interior of Lexus LM (AH40)", "Category:Interior of Lexus LM"] },
  { id: "veh-lexus-nx", file: "lexus-nx-interior-hi.jpg", cats: ["Category:Interior of Lexus NX (AZ20)"] },
  { id: "veh-lexus-rx", file: "lexus-rx-interior-hi.jpg", cats: ["Category:Interior of Lexus RX (AL30)"] },
  { id: "veh-mini-cooper-se", file: "mini-cooper-se-interior-hi.jpg", cats: ["Category:Interior of Mini Cooper (J01)"] },
  { id: "veh-land-rover-range-rover", file: "range-rover-interior-hi.jpg", cats: ["Category:Interior of Range Rover (L460)"] },
  { id: "veh-land-rover-range-rover-sport", file: "range-rover-sport-interior-hi.jpg", cats: ["Category:Interior of Range Rover Sport (L461)"] },
  { id: "veh-land-rover-range-rover-evoque", file: "range-rover-evoque-interior-hi.jpg", cats: ["Category:Interior of Range Rover Evoque (L551)"] },
  { id: "veh-ferrari-purosangue", file: "ferrari-purosangue-interior-hi.jpg", cats: ["Category:Interior of Ferrari Purosangue", "Category:Ferrari Purosangue"] },
  { id: "veh-ferrari-296-gtb", file: "ferrari-296-gtb-interior-hi.jpg", cats: ["Category:Interior of Ferrari 296 GTB"] },
  { id: "veh-ferrari-roma", file: "ferrari-roma-interior-hi.jpg", cats: ["Category:Interior of Ferrari Roma"] },
  { id: "veh-ferrari-sf90-stradale", file: "ferrari-sf90-interior-hi.jpg", cats: ["Category:Interior of Ferrari SF90 Stradale"] },
  { id: "veh-ferrari-12cilindri", file: "ferrari-12cilindri-interior-hi.jpg", cats: ["Category:Interior of Ferrari 12Cilindri", "Category:Ferrari 12Cilindri"] },
  { id: "veh-lamborghini-revuelto", file: "lamborghini-revuelto-interior-hi.jpg", cats: ["Category:Interior of Lamborghini Revuelto"] },
  { id: "veh-lamborghini-temerario", file: "lamborghini-temerario-interior-hi.jpg", cats: ["Category:Interior of Lamborghini Temerario", "Category:Lamborghini Temerario"] },
  { id: "veh-lamborghini-urus-se", file: "lamborghini-urus-se-interior-hi.jpg", cats: ["Category:Interior of Lamborghini Urus"] },
  { id: "veh-aston-martin-vantage", file: "aston-martin-vantage-interior-hi.jpg", cats: ["Category:Interior of Aston Martin Vantage (2024)", "Category:Interior of Aston Martin Vantage (2018)"] },
  { id: "veh-aston-martin-db12", file: "aston-martin-db12-interior-hi.jpg", cats: ["Category:Interior of Aston Martin DB12"] },
  { id: "veh-aston-martin-dbx707", file: "aston-martin-dbx707-interior-hi.jpg", cats: ["Category:Interior of Aston Martin DBX"] },
  { id: "veh-bentley-continental-gt", file: "bentley-continental-gt-interior-hi.jpg", cats: ["Category:Interior of Bentley Continental GT (3rd generation)"] },
  { id: "veh-bentley-flying-spur", file: "bentley-flying-spur-interior-hi.jpg", cats: ["Category:Interior of Bentley Flying Spur (2019)"] },
  { id: "veh-bentley-bentayga-ewb", file: "bentley-bentayga-interior-hi.jpg", cats: ["Category:Interior of Bentley Bentayga"] },
  { id: "veh-rolls-royce-phantom", file: "rolls-royce-phantom-interior-hi.jpg", cats: ["Category:Interior of Rolls-Royce Phantom VIII"] },
  { id: "veh-rolls-royce-ghost", file: "rolls-royce-ghost-interior-hi.jpg", cats: ["Category:Interior of Rolls-Royce Ghost (II)"] },
  { id: "veh-rolls-royce-cullinan", file: "rolls-royce-cullinan-interior-hi.jpg", cats: ["Category:Interior of Rolls-Royce Cullinan"] },
  { id: "veh-rolls-royce-spectre", file: "rolls-royce-spectre-interior-hi.jpg", cats: ["Category:Interior of Rolls-Royce Spectre"] },
  { id: "veh-lotus-eletre", file: "lotus-eletre-interior-hi.jpg", cats: ["Category:Interior of Lotus Eletre"] },
  { id: "veh-lotus-emeya", file: "lotus-emeya-interior-hi.jpg", cats: ["Category:Interior of Lotus Emeya"] },
  { id: "veh-lotus-emira", file: "lotus-emira-interior-hi.jpg", cats: ["Category:Interior of Lotus Emira"] },
  { id: "veh-maserati-grecale", file: "maserati-grecale-interior-hi.jpg", cats: ["Category:Interior of Maserati Grecale"] },
  { id: "veh-maserati-granturismo", file: "maserati-granturismo-interior-hi.jpg", cats: ["Category:Interior of Maserati GranTurismo (M189)"] },
  { id: "veh-maserati-mc20", file: "maserati-mc20-interior-hi.jpg", cats: ["Category:Interior of Maserati MC20"] },
];

async function runMode(mode) {
  const isExt = mode === "exterior";
  const targets = isExt ? EXTERIOR_TARGETS : INTERIOR_TARGETS;
  const storePath = isExt ? COMMONS_EXT_FILE : COMMONS_INT_FILE;
  const store = fs.existsSync(storePath) ? JSON.parse(fs.readFileSync(storePath, "utf8")) : {};

  let saved = 0;
  let skipped = 0;
  let missed = 0;
  const missedList = [];

  for (const t of targets) {
    const existing = store[t.id];
    const existingFile = existing?.file || (existing?.localUrl || existing?.url || "").split("/").pop();
    if (existingFile && fs.existsSync(path.join(IMG_DIR, existingFile))) {
      skipped++;
      continue;
    }

    let candidates = [];
    for (const cat of t.cats) {
      try {
        const files = await listCategoryFiles(cat, 50);
        candidates.push(...files);
        if (files.length === 0 && !cat.toLowerCase().includes("interior")) {
          const subs = await listSubcategories(cat, 15);
          for (const sub of subs) {
            if (isExt || /interior|cockpit|dashboard/i.test(sub)) {
              candidates.push(...(await listCategoryFiles(sub, 25)));
            }
          }
        }
      } catch {
        // ignore category miss
      }
      await sleep(120);
      const validSoFar = candidates.filter((c) => isGoodImage(c, mode));
      if (validSoFar.length >= 2) break;
    }

    const valid = candidates
      .filter((c) => isGoodImage(c, mode))
      .sort((a, b) => scoreImage(b, mode) - scoreImage(a, mode));

    if (!valid.length) {
      missed++;
      missedList.push(t.id);
      continue;
    }

    const best = valid[0];
    const dest = path.join(IMG_DIR, t.file);
    try {
      const dlUrl = best.width > 1920 ? best.thumbUrl : best.url;
      await downloadFile(dlUrl, dest);
      if (isExt) {
        store[t.id] = {
          url: `/images/${t.file}`,
          localUrl: `/images/${t.file}`,
          sourceUrl: best.pageUrl,
          author: best.author,
          license: best.license,
          width: Math.min(best.width, 1920),
          height: best.width > 1920 ? Math.round((best.height * 1920) / best.width) : best.height,
          caption: best.title.replace(/^File:/, "").replace(/\.[^.]+$/, "").replace(/_/g, " "),
          matchStatus: "Global Twin",
          verifiedDate: "2026-12-29",
        };
      } else {
        store[t.id] = {
          file: t.file,
          viewType: /dashboard|cockpit/i.test(`${best.title} ${best.description}`) ? "Dashboard" : "Interior",
          galleryCategory: "Interior",
          caption: `Interior · ${best.title.replace(/^File:/, "").replace(/\.[^.]+$/, "").replace(/_/g, " ")}`,
          author: best.author,
          license: best.license,
          commonsUrl: best.pageUrl,
          width: Math.min(best.width, 1920),
          height: best.width > 1920 ? Math.round((best.height * 1920) / best.width) : best.height,
        };
      }
      saved++;
      console.log(`[${mode}] SAVED ${t.id} -> ${t.file} (${best.width}x${best.height}, ${best.license})`);
      fs.writeFileSync(storePath, JSON.stringify(store, null, 2) + "\n");
    } catch (err) {
      missed++;
      missedList.push(`${t.id} (${err.message})`);
      console.log(`[${mode}] FAIL ${t.id}: ${err.message}`);
    }
    await sleep(250);
  }

  console.log(`\n=== ${mode.toUpperCase()} DONE: saved=${saved}, skipped=${skipped}, missed=${missed} ===`);
  if (missedList.length) console.log("Missed:", missedList.join(", "));
}

const arg = process.argv[2] ?? "both";
if (arg === "exterior" || arg === "both") await runMode("exterior");
if (arg === "interior" || arg === "both") await runMode("interior");
