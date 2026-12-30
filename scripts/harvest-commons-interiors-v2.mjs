import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const IMG_DIR = path.join(ROOT, "public", "images");
const COMMONS_EXT_FILE = path.join(ROOT, "src", "data", "commons-verified.json");
const COMMONS_INT_FILE = path.join(ROOT, "src", "data", "interior-verified.json");

const UA = "IndianAutoArchive/1.0 (https://github.com/indian-auto-archive; educational archive)";
const ALLOWED_LIC = /(cc0|cc[- ]by|public domain|pd-|gfdl|mit)/i;
const INTERIOR_WORDS = /(interior|dashboard|cockpit|cabin|steering|instrument|infotainment|armaturenbrett|interieur|intérieur|habitacle|console|seat)/i;
const BAD_WORDS = /(wreck|crash|damaged|accident|toy|model|diecast|scale|sketch|drawing|logo|badge|engine|trunk|boot_closed|wheel_close|exterior|outside)/i;
const EXT_BAD = /(logo|icon|badge|emblem|sketch|drawing|svg|interior|dashboard|cockpit|wheel|engine|seat|trunk|boot|wreck|crash|damaged|accident|police|taxi|ambulance|toy|model|diecast|scale|lego|poster|brochure)/i;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function fetchJson(url) {
  const res = await fetch(url, { headers: { "User-Agent": UA } });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

async function listCategoryFiles(category, limit = 50) {
  const title = category.startsWith("Category:") ? category : `Category:${category}`;
  const url = `https://commons.wikimedia.org/w/api.php?action=query&format=json&generator=categorymembers&gcmtitle=${encodeURIComponent(
    title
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
  const title = category.startsWith("Category:") ? category : `Category:${category}`;
  const url = `https://commons.wikimedia.org/w/api.php?action=query&format=json&list=categorymembers&cmtitle=${encodeURIComponent(
    title
  )}&cmtype=subcat&cmlimit=${limit}`;
  const data = await fetchJson(url);
  return (data.query?.categorymembers ?? []).map((c) => c.title);
}

async function downloadFile(url, destPath) {
  const res = await fetch(url, { headers: { "User-Agent": UA } });
  if (!res.ok) throw new Error(`Download HTTP ${res.status}`);
  const buf = Buffer.from(await res.arrayBuffer());
  if (buf.length < 15000) throw new Error(`File too small (${buf.length} bytes)`);
  fs.writeFileSync(destPath, buf);
}

function isGoodInt(item) {
  if (!/^image\/(jpeg|png|webp)$/.test(item.mime)) return false;
  if (!ALLOWED_LIC.test(item.license)) return false;
  if (item.width < 1200 || item.height < 675) return false;
  const ratio = item.width / item.height;
  if (ratio < 1.15 || ratio > 2.2) return false;
  const text = `${item.title} ${item.description}`;
  if (!INTERIOR_WORDS.test(text)) return false;
  if (BAD_WORDS.test(item.title)) return false;
  return true;
}

function scoreInt(item) {
  let s = 0;
  if (item.width >= 1600 && item.height >= 900) s += 50;
  if (item.width >= 1920) s += 20;
  if (/(dashboard|cockpit|armaturenbrett)/i.test(`${item.title} ${item.description}`)) s += 30;
  if (/(2024|2025|2026)/.test(item.title)) s += 25;
  else if (/(2022|2023)/.test(item.title)) s += 15;
  return s;
}

// Smart interior targets — exact Wikimedia Commons parent categories!
const INTERIOR_V2 = [
  { id: "veh-byd-seal", file: "byd-seal-interior-hi.jpg", cats: ["Category:BYD Seal", "Category:BYD Seal interiors"] },
  { id: "veh-byd-atto-3", file: "byd-atto3-interior-hi.jpg", cats: ["Category:BYD Atto 3", "Category:BYD Yuan Plus", "Category:BYD Atto 3 interiors"] },
  { id: "veh-byd-emax-7", file: "byd-emax7-interior-hi.jpg", cats: ["Category:BYD M6 (2024)", "Category:BYD e6 (second generation)"] },
  { id: "veh-kia-ev6", file: "kia-ev6-interior-hi.jpg", cats: ["Category:Kia EV6", "Category:Kia EV6 interiors"] },
  { id: "veh-kia-seltos", file: "kia-seltos-interior-hi.jpg", cats: ["Category:Kia Seltos (SP2)", "Category:Kia Seltos"] },
  { id: "veh-toyota-camry", file: "toyota-camry-interior-hi.jpg", cats: ["Category:Toyota Camry (XV80)", "Category:Toyota Camry (XV70)"] },
  { id: "veh-toyota-hycross", file: "toyota-hycross-interior-hi.jpg", cats: ["Category:Toyota Innova Zenix", "Category:Toyota Innova Hycross"] },
  { id: "veh-toyota-vellfire", file: "toyota-vellfire-interior-hi.jpg", cats: ["Category:Toyota Vellfire (AH40)", "Category:Toyota Alphard (AH40)"] },
  { id: "veh-toyota-fortuner", file: "toyota-fortuner-interior-hi.jpg", cats: ["Category:Toyota Fortuner (AN160)", "Category:Toyota Fortuner"] },
  { id: "veh-toyota-hilux", file: "toyota-hilux-interior-hi.jpg", cats: ["Category:Toyota Hilux (AN120/AN130)", "Category:Toyota Hilux (eighth generation)"] },
  { id: "veh-honda-city", file: "honda-city-interior-hi.jpg", cats: ["Category:Honda City (seventh generation)", "Category:Honda City (GN)"] },
  { id: "veh-honda-elevate", file: "honda-elevate-interior-hi.jpg", cats: ["Category:Honda Elevate", "Category:Honda WR-V (DG)"] },
  { id: "veh-hyundai-verna", file: "hyundai-verna-interior-hi.jpg", cats: ["Category:Hyundai Verna (BN7)", "Category:Hyundai Accent (BN7)"] },
  { id: "veh-hyundai-tucson", file: "hyundai-tucson-interior-hi.jpg", cats: ["Category:Hyundai Tucson (NX4)"] },
  { id: "veh-hyundai-venue", file: "hyundai-venue-interior-hi.jpg", cats: ["Category:Hyundai Venue"] },
  { id: "veh-volkswagen-tiguan-r-line", file: "vw-tiguan-interior-hi.jpg", cats: ["Category:Volkswagen Tiguan (third generation)", "Category:Volkswagen Tiguan III"] },
  { id: "veh-volkswagen-tayron-r-line", file: "vw-tayron-interior-hi.jpg", cats: ["Category:Volkswagen Tayron (2024)"] },
  { id: "veh-skoda-kodiaq", file: "skoda-kodiaq-interior-hi.jpg", cats: ["Category:Škoda Kodiaq II", "Category:Škoda Kodiaq I"] },
  { id: "veh-skoda-octavia-rs", file: "skoda-octavia-rs-interior-hi.jpg", cats: ["Category:Škoda Octavia IV RS", "Category:Škoda Octavia IV"] },
  { id: "veh-renault-duster", file: "renault-duster-interior-hi.jpg", cats: ["Category:Dacia Duster III", "Category:Renault Duster"] },
  { id: "veh-citroen-c5-aircross", file: "citroen-c5-aircross-interior-hi.jpg", cats: ["Category:Citroën C5 Aircross"] },
  { id: "veh-mg-cyberster", file: "mg-cyberster-interior-hi.jpg", cats: ["Category:MG Cyberster"] },
  { id: "veh-mg-motor-astor", file: "mg-astor-interior-hi.jpg", cats: ["Category:MG ZS EV", "Category:MG ZS (crossover)"] },
  { id: "veh-jeep-wrangler", file: "jeep-wrangler-interior-hi.jpg", cats: ["Category:Jeep Wrangler (JL)"] },
  { id: "veh-jeep-grand-cherokee", file: "jeep-grand-cherokee-interior-hi.jpg", cats: ["Category:Jeep Grand Cherokee (WL)"] },
  { id: "veh-jeep-compass", file: "jeep-compass-interior-hi.jpg", cats: ["Category:Jeep Compass (MP)"] },
  { id: "veh-bmw-i5", file: "bmw-i5-interior-hi.jpg", cats: ["Category:BMW G60", "Category:BMW i5"] },
  { id: "veh-bmw-i7", file: "bmw-i7-interior-hi.jpg", cats: ["Category:BMW G70", "Category:BMW i7"] },
  { id: "veh-bmw-x5", file: "bmw-x5-interior-hi.jpg", cats: ["Category:BMW G05", "Category:BMW G05 LCI"] },
  { id: "veh-bmw-x1", file: "bmw-x1-interior-hi.jpg", cats: ["Category:BMW U11"] },
  { id: "veh-bmw-ix1-lwb", file: "bmw-ix1-interior-hi.jpg", cats: ["Category:BMW iX1", "Category:BMW U11"] },
  { id: "veh-bmw-m2", file: "bmw-m2-interior-hi.jpg", cats: ["Category:BMW G87"] },
  { id: "veh-mercedes-e-class", file: "mercedes-e-class-interior-hi.jpg", cats: ["Category:Mercedes-Benz W214"] },
  { id: "veh-mercedes-benz-gla", file: "mercedes-gla-interior-hi.jpg", cats: ["Category:Mercedes-Benz H247"] },
  { id: "veh-mercedes-benz-glc", file: "mercedes-glc-interior-hi.jpg", cats: ["Category:Mercedes-Benz X254"] },
  { id: "veh-mercedes-benz-gle", file: "mercedes-gle-interior-hi.jpg", cats: ["Category:Mercedes-Benz V167"] },
  { id: "veh-mercedes-benz-gls", file: "mercedes-gls-interior-hi.jpg", cats: ["Category:Mercedes-Benz X167"] },
  { id: "veh-mercedes-benz-eqs-suv", file: "mercedes-eqs-suv-interior-hi.jpg", cats: ["Category:Mercedes-Benz X296"] },
  { id: "veh-audi-q5", file: "audi-q5-interior-hi.jpg", cats: ["Category:Audi Q5 (GU)", "Category:Audi Q5 (FY)"] },
  { id: "veh-audi-q7", file: "audi-q7-interior-hi.jpg", cats: ["Category:Audi Q7 (4M)"] },
  { id: "veh-porsche-911", file: "porsche-911-interior-hi.jpg", cats: ["Category:Porsche 992", "Category:Porsche 911 (992)"] },
  { id: "veh-volvo-ex30", file: "volvo-ex30-interior-hi.jpg", cats: ["Category:Volvo EX30"] },
  { id: "veh-volvo-xc60", file: "volvo-xc60-interior-hi.jpg", cats: ["Category:Volvo XC60 (SPA)", "Category:Volvo XC60"] },
  { id: "veh-volvo-xc90", file: "volvo-xc90-interior-hi.jpg", cats: ["Category:Volvo XC90 (SPA)", "Category:Volvo XC90"] },
  { id: "veh-lexus-lm", file: "lexus-lm-interior-hi.jpg", cats: ["Category:Lexus LM (AW10)", "Category:Lexus LM"] },
  { id: "veh-lexus-nx", file: "lexus-nx-interior-hi.jpg", cats: ["Category:Lexus NX (AZ20)"] },
  { id: "veh-lexus-rx", file: "lexus-rx-interior-hi.jpg", cats: ["Category:Lexus RX (AL30)"] },
  { id: "veh-mini-cooper-se", file: "mini-cooper-se-interior-hi.jpg", cats: ["Category:Mini Electric (J01)", "Category:Mini Cooper (J01)"] },
  { id: "veh-land-rover-range-rover", file: "range-rover-interior-hi.jpg", cats: ["Category:Range Rover (L460)"] },
  { id: "veh-land-rover-range-rover-sport", file: "range-rover-sport-interior-hi.jpg", cats: ["Category:Range Rover Sport (L461)"] },
  { id: "veh-land-rover-range-rover-evoque", file: "range-rover-evoque-interior-hi.jpg", cats: ["Category:Range Rover Evoque (L551)"] },
  { id: "veh-ferrari-purosangue", file: "ferrari-purosangue-interior-hi.jpg", cats: ["Category:Ferrari Purosangue"] },
  { id: "veh-ferrari-296-gtb", file: "ferrari-296-gtb-interior-hi.jpg", cats: ["Category:Ferrari 296 GTB"] },
  { id: "veh-ferrari-roma", file: "ferrari-roma-interior-hi.jpg", cats: ["Category:Ferrari Roma"] },
  { id: "veh-ferrari-sf90-stradale", file: "ferrari-sf90-interior-hi.jpg", cats: ["Category:Ferrari SF90 Stradale"] },
  { id: "veh-lamborghini-revuelto", file: "lamborghini-revuelto-interior-hi.jpg", cats: ["Category:Lamborghini Revuelto"] },
  { id: "veh-lamborghini-urus-se", file: "lamborghini-urus-se-interior-hi.jpg", cats: ["Category:Lamborghini Urus"] },
  { id: "veh-aston-martin-vantage", file: "aston-martin-vantage-interior-hi.jpg", cats: ["Category:Aston Martin Vantage (2024)", "Category:Aston Martin Vantage (2018)"] },
  { id: "veh-aston-martin-db12", file: "aston-martin-db12-interior-hi.jpg", cats: ["Category:Aston Martin DB12"] },
  { id: "veh-aston-martin-dbx707", file: "aston-martin-dbx707-interior-hi.jpg", cats: ["Category:Aston Martin DBX"] },
  { id: "veh-bentley-continental-gt", file: "bentley-continental-gt-interior-hi.jpg", cats: ["Category:Bentley Continental GT (3rd generation)"] },
  { id: "veh-bentley-flying-spur", file: "bentley-flying-spur-interior-hi.jpg", cats: ["Category:Bentley Flying Spur (2019)"] },
  { id: "veh-bentley-bentayga-ewb", file: "bentley-bentayga-interior-hi.jpg", cats: ["Category:Bentley Bentayga"] },
  { id: "veh-rolls-royce-phantom", file: "rolls-royce-phantom-interior-hi.jpg", cats: ["Category:Rolls-Royce Phantom VIII"] },
  { id: "veh-rolls-royce-ghost", file: "rolls-royce-ghost-interior-hi.jpg", cats: ["Category:Rolls-Royce Ghost (II)"] },
  { id: "veh-rolls-royce-cullinan", file: "rolls-royce-cullinan-interior-hi.jpg", cats: ["Category:Rolls-Royce Cullinan"] },
  { id: "veh-rolls-royce-spectre", file: "rolls-royce-spectre-interior-hi.jpg", cats: ["Category:Rolls-Royce Spectre"] },
  { id: "veh-lotus-eletre", file: "lotus-eletre-interior-hi.jpg", cats: ["Category:Lotus Eletre"] },
  { id: "veh-lotus-emeya", file: "lotus-emeya-interior-hi.jpg", cats: ["Category:Lotus Emeya"] },
  { id: "veh-lotus-emira", file: "lotus-emira-interior-hi.jpg", cats: ["Category:Lotus Emira"] },
  { id: "veh-maserati-grecale", file: "maserati-grecale-interior-hi.jpg", cats: ["Category:Maserati Grecale"] },
  { id: "veh-maserati-granturismo", file: "maserati-granturismo-interior-hi.jpg", cats: ["Category:Maserati GranTurismo (M189)"] },
  { id: "veh-maserati-mc20", file: "maserati-mc20-interior-hi.jpg", cats: ["Category:Maserati MC20"] },
];

// Retry missed exteriors with verified Wikimedia Commons category names
const EXT_RETRY = [
  { id: "veh-mahindra-scorpio-n", file: "mahindra-scorpio-n-commons-hi.jpg", cats: ["Category:Mahindra Scorpio (2022)", "Category:Mahindra Scorpio-N"] },
  { id: "veh-maruti-suzuki-invicto", file: "maruti-invicto-commons-hi.jpg", cats: ["Category:Toyota Innova Zenix", "Category:Maruti Suzuki Invicto"] },
  { id: "veh-maruti-suzuki-celerio", file: "maruti-celerio-commons-hi.jpg", cats: ["Category:Suzuki Celerio"] },
  { id: "veh-land-rover-range-rover-sport", file: "range-rover-sport-commons-hi.jpg", cats: ["Category:Land Rover Range Rover Sport (L461)", "Category:Range Rover Sport (third generation)"] },
  { id: "veh-bentley-continental-gt", file: "bentley-continental-gt-commons-hi.jpg", cats: ["Category:Bentley Continental GT (third generation)", "Category:Bentley Continental GT (2018)"] },
  { id: "veh-bentley-flying-spur", file: "bentley-flying-spur-commons-hi.jpg", cats: ["Category:Bentley Flying Spur (third generation)", "Category:Bentley Flying Spur"] },
  { id: "veh-maserati-granturismo", file: "maserati-granturismo-commons-hi.jpg", cats: ["Category:Maserati GranTurismo (2023)", "Category:Maserati GranTurismo"] },
  { id: "veh-volkswagen-tayron-r-line", file: "vw-tayron-r-line-commons-hi.jpg", cats: ["Category:Volkswagen Tayron (second generation)", "Category:Volkswagen Tayron"] },
];

const intStore = JSON.parse(fs.readFileSync(COMMONS_INT_FILE, "utf8"));
const extStore = JSON.parse(fs.readFileSync(COMMONS_EXT_FILE, "utf8"));

let extSaved = 0;
for (const t of EXT_RETRY) {
  if (extStore[t.id]?.file && fs.existsSync(path.join(IMG_DIR, extStore[t.id].file))) continue;
  let cands = [];
  for (const cat of t.cats) {
    try { cands.push(...(await listCategoryFiles(cat, 40))); } catch {}
    await sleep(100);
    if (cands.length > 5) break;
  }
  const good = cands
    .filter((i) => /^image\/(jpeg|png|webp)$/.test(i.mime) && ALLOWED_LIC.test(i.license) && i.width >= 1200 && i.height >= 675 && i.width / i.height >= 1.2 && i.width / i.height <= 2.1 && !EXT_BAD.test(i.title))
    .sort((a, b) => (b.width >= 1600 ? 50 : 0) + (/(front|2024|2025|2026)/i.test(b.title) ? 20 : 0) - ((a.width >= 1600 ? 50 : 0) + (/(front|2024|2025|2026)/i.test(a.title) ? 20 : 0)));
  if (!good.length) continue;
  const best = good[0];
  try {
    await downloadFile(best.width > 1920 ? best.thumbUrl : best.url, path.join(IMG_DIR, t.file));
    extStore[t.id] = {
      file: t.file,
      status: best.width >= 1600 && best.height >= 900 ? "Verified Global Twin" : "Verified Global Twin (1200–1599px)",
      reviewStatus: "Global Twin",
      viewType: "Front Three-Quarter",
      caption: best.title.replace(/^File:/, "").replace(/\.[^.]+$/, "").replace(/_/g, " "),
      author: best.author,
      license: best.license,
      commonsUrl: best.pageUrl,
      originalUrl: best.pageUrl,
      title: best.title,
      width: Math.min(best.width, 1920),
      height: best.width > 1920 ? Math.round((best.height * 1920) / best.width) : best.height,
      sourceWidth: best.width,
      sourceHeight: best.height,
      mediaKind: "Photograph",
      note: "Harvested via Wikimedia Commons Category API retry on 2026-12-30.",
    };
    extSaved++;
    fs.writeFileSync(COMMONS_EXT_FILE, JSON.stringify(extStore, null, 2) + "\n");
    console.log(`[ext-retry] SAVED ${t.id} -> ${t.file} (${best.width}x${best.height}, ${best.license})`);
  } catch {}
}

let intSaved = 0;
let intMissed = 0;
for (const t of INTERIOR_V2) {
  if (intStore[t.id]?.file && fs.existsSync(path.join(IMG_DIR, intStore[t.id].file))) continue;
  let cands = [];
  for (const cat of t.cats) {
    try {
      const files = await listCategoryFiles(cat, 50);
      cands.push(...files);
      const validDirect = files.filter(isGoodInt);
      if (validDirect.length >= 1) break;
      const subs = await listSubcategories(cat, 25);
      for (const sub of subs) {
        if (/(interior|cockpit|dashboard|interieur|intérieur|cabin|seat)/i.test(sub)) {
          cands.push(...(await listCategoryFiles(sub, 30)));
        }
      }
      if (cands.filter(isGoodInt).length >= 1) break;
    } catch {}
    await sleep(90);
  }
  const good = cands.filter(isGoodInt).sort((a, b) => scoreInt(b) - scoreInt(a));
  if (!good.length) { intMissed++; continue; }
  const best = good[0];
  try {
    await downloadFile(best.width > 1920 ? best.thumbUrl : best.url, path.join(IMG_DIR, t.file));
    intStore[t.id] = {
      file: t.file,
      viewType: /(dashboard|cockpit)/i.test(`${best.title} ${best.description}`) ? "Dashboard" : "Interior",
      galleryCategory: "Interior",
      caption: `Interior · ${best.title.replace(/^File:/, "").replace(/\.[^.]+$/, "").replace(/_/g, " ")}`,
      author: best.author,
      license: best.license,
      commonsUrl: best.pageUrl,
      width: Math.min(best.width, 1920),
      height: best.width > 1920 ? Math.round((best.height * 1920) / best.width) : best.height,
    };
    intSaved++;
    fs.writeFileSync(COMMONS_INT_FILE, JSON.stringify(intStore, null, 2) + "\n");
    console.log(`[int-v2] SAVED ${t.id} -> ${t.file} (${best.width}x${best.height}, ${best.license})`);
  } catch (err) {
    intMissed++;
    console.log(`[int-v2] FAIL ${t.id}: ${err.message}`);
  }
  await sleep(150);
}

console.log(`\n=== V2 DONE: extSaved=${extSaved}, intSaved=${intSaved}, intMissed=${intMissed}, totalInteriors=${Object.keys(intStore).length} ===`);
