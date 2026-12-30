"""
Batch 4: Wikimedia Commons Category-API downloader for:
  1. Exterior high-res photos (>=1600px) for newly added Indian-market manufacturers
     (Ferrari, Lamborghini, Aston Martin, Bentley, Rolls-Royce, Lotus, Maserati, Tesla, VinFast, JSW Combat/Jetour T2)
     plus key historical icons (Ambassador, Padmini, Maruti 800, Alto 800, Indica)
  2. Real INTERIOR / DASHBOARD / COCKPIT photographs (>=1200px) for active vehicles
     (saved separately in .qa/commons_interiors_b4/ and strictly verified on contact sheets!)
"""
import json
import pathlib
import re
import time
import urllib.error
import urllib.parse
import urllib.request

ROOT = pathlib.Path(".")
QA = ROOT / ".qa"
EXT_DIR = QA / "commons_ext_b4"
INT_DIR = QA / "commons_int_b4"
EXT_DIR.mkdir(parents=True, exist_ok=True)
INT_DIR.mkdir(parents=True, exist_ok=True)

USER_AGENT = "IndianAutoArchive/1.0 (https://github.com/indian-auto-archive; automotive encyclopedia research)"
API = "https://commons.wikimedia.org/w/api.php"

def http_get(url, timeout=30, max_bytes=28_000_000):
    req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        return resp.status, resp.headers.get("Content-Type", ""), resp.read(max_bytes)

def commons_api(params, retries=3):
    url = f"{API}?{urllib.parse.urlencode({'format': 'json', **params})}"
    for attempt in range(retries):
        try:
            _, _, data = http_get(url, timeout=25, max_bytes=5_000_000)
            obj = json.loads(data.decode("utf-8"))
            if "error" in obj:
                raise RuntimeError(str(obj["error"]))
            return obj
        except Exception:
            if attempt < retries - 1:
                time.sleep(1.5 * (attempt + 1))
                continue
            raise

def clean_html(s):
    return re.sub(r"\s+", " ", re.sub(r"<[^>]+>", "", s or "")).strip()

def ok_license(lic):
    l = (lic or "").lower()
    return any(k in l for k in ["cc by", "cc-by", "cc0", "public domain", "pdm", "ogl"])

def get_cat_files(cat, limit=30):
    try:
        res = commons_api({"action": "query", "list": "categorymembers", "cmtitle": f"Category:{cat}", "cmtype": "file|subcat", "cmlimit": limit})
        files, subs = [], []
        for cm in res.get("query", {}).get("categorymembers", []):
            if cm["ns"] == 6: files.append(cm["title"])
            elif cm["ns"] == 14: subs.append(cm["title"])
        time.sleep(0.22)
        return files, subs
    except Exception:
        return [], []

def batch_imageinfo(titles):
    out = {}
    for i in range(0, len(titles), 40):
        chunk = titles[i:i+40]
        try:
            res = commons_api({
                "action": "query",
                "titles": "|".join(chunk),
                "prop": "imageinfo",
                "iiprop": "url|size|mime|extmetadata",
                "iiextmetadatafilter": "Artist|LicenseShortName|DateTimeOriginal|ImageDescription",
            })
            for p in res.get("query", {}).get("pages", {}).values():
                title = p.get("title")
                ii = (p.get("imageinfo") or [None])[0]
                if not title or not ii: continue
                ext = ii.get("extmetadata") or {}
                out[title] = {
                    "title": title, "url": ii.get("url"), "descriptionurl": ii.get("descriptionurl"),
                    "width": ii.get("width", 0), "height": ii.get("height", 0),
                    "size": ii.get("size", 0), "mime": ii.get("mime", ""),
                    "artist": clean_html((ext.get("Artist") or {}).get("value", "")),
                    "license": clean_html((ext.get("LicenseShortName") or {}).get("value", "")),
                    "desc": clean_html((ext.get("ImageDescription") or {}).get("value", ""))[:180],
                }
        except Exception as e:
            print(f"  [ERR] imageinfo: {e}", flush=True)
        time.sleep(0.35)
    return out

def download_file(url, dest):
    try:
        _, ct, data = http_get(url, timeout=30, max_bytes=28_000_000)
        if not (data.startswith(b"\xff\xd8") or data.startswith(b"\x89PNG") or data.startswith(b"RIFF")):
            return False, f"Invalid sig ({ct})", 0
        if len(data) < 35_000:
            return False, f"Too small ({len(data)}B)", len(data)
        dest.write_bytes(data)
        return True, None, len(data)
    except Exception as e:
        return False, f"{type(e).__name__}: {e}", 0

EXTERIOR_TARGETS = [
    ("veh-tesla-model-y", "Tesla", "Model Y", ["Tesla Model Y (Juniper)", "Tesla Model Y 2025", "Tesla Model Y"]),
    ("veh-vinfast-vf-6", "VinFast", "VF 6", ["VinFast VF 6"]),
    ("veh-vinfast-vf-7", "VinFast", "VF 7", ["VinFast VF 7"]),
    ("veh-vinfast-vf-5", "VinFast", "VF 5", ["VinFast VF 5"]),
    ("veh-vinfast-vf-3", "VinFast", "VF 3", ["VinFast VF 3"]),
    ("veh-vinfast-vf-mpv-7", "VinFast", "VF MPV 7", ["VinFast Limo Green", "VinFast VF 7"]),
    ("veh-jsw-combat", "JSW Motors", "Combat", ["Jetour Traveller", "Jetour T2"]),
    ("veh-mercedes-benz-glc-electric", "Mercedes-Benz", "GLC Electric", ["Mercedes-Benz X 254", "Mercedes-Benz GLC-Class (X254)"]),
    ("veh-ferrari-purosangue", "Ferrari", "Purosangue", ["Ferrari Purosangue"]),
    ("veh-ferrari-296-gtb", "Ferrari", "296 GTB", ["Ferrari 296 GTB"]),
    ("veh-ferrari-roma", "Ferrari", "Roma", ["Ferrari Roma"]),
    ("veh-ferrari-sf90-stradale", "Ferrari", "SF90 Stradale", ["Ferrari SF90 Stradale"]),
    ("veh-ferrari-12cilindri", "Ferrari", "12Cilindri", ["Ferrari 12Cilindri"]),
    ("veh-lamborghini-revuelto", "Lamborghini", "Revuelto", ["Lamborghini Revuelto"]),
    ("veh-lamborghini-temerario", "Lamborghini", "Temerario", ["Lamborghini Temerario"]),
    ("veh-lamborghini-urus-se", "Lamborghini", "Urus SE", ["Lamborghini Urus SE", "Lamborghini Urus"]),
    ("veh-aston-martin-vantage", "Aston Martin", "Vantage", ["Aston Martin Vantage (2024)", "Aston Martin Vantage (2018)"]),
    ("veh-aston-martin-db12", "Aston Martin", "DB12", ["Aston Martin DB12"]),
    ("veh-aston-martin-vanquish", "Aston Martin", "Vanquish", ["Aston Martin Vanquish (2024)", "Aston Martin Vanquish (2025)"]),
    ("veh-aston-martin-dbx707", "Aston Martin", "DBX707", ["Aston Martin DBX707", "Aston Martin DBX"]),
    ("veh-bentley-continental-gt", "Bentley", "Continental GT", ["Bentley Continental GT (4th generation)", "Bentley Continental GT (3rd generation)"]),
    ("veh-bentley-flying-spur", "Bentley", "Flying Spur", ["Bentley Flying Spur (3rd generation)", "Bentley Flying Spur (4th generation)"]),
    ("veh-bentley-bentayga-ewb", "Bentley", "Bentayga EWB", ["Bentley Bentayga EWB", "Bentley Bentayga"]),
    ("veh-rolls-royce-phantom", "Rolls-Royce", "Phantom", ["Rolls-Royce Phantom VIII"]),
    ("veh-rolls-royce-ghost", "Rolls-Royce", "Ghost", ["Rolls-Royce Ghost (2nd generation)"]),
    ("veh-rolls-royce-cullinan", "Rolls-Royce", "Cullinan Series II", ["Rolls-Royce Cullinan Series II", "Rolls-Royce Cullinan"]),
    ("veh-rolls-royce-spectre", "Rolls-Royce", "Spectre", ["Rolls-Royce Spectre"]),
    ("veh-lotus-eletre", "Lotus", "Eletre", ["Lotus Eletre"]),
    ("veh-lotus-emeya", "Lotus", "Emeya", ["Lotus Emeya"]),
    ("veh-lotus-emira", "Lotus", "Emira", ["Lotus Emira"]),
    ("veh-maserati-grecale", "Maserati", "Grecale", ["Maserati Grecale"]),
    ("veh-maserati-granturismo", "Maserati", "GranTurismo", ["Maserati GranTurismo (2023)", "Maserati GranTurismo"]),
    ("veh-maserati-mc20", "Maserati", "MC20", ["Maserati MC20"]),
    ("veh-hindustan-ambassador", "Hindustan Motors", "Ambassador", ["Hindustan Ambassador"]),
    ("veh-premier-padmini", "Premier", "Padmini", ["Premier Padmini"]),
    ("veh-maruti-800", "Maruti Suzuki", "800", ["Maruti 800"]),
    ("veh-tata-indica", "Tata Motors", "Indica", ["Tata Indica"]),
]

# Dedicated INTERIOR / DASHBOARD categories on Wikimedia Commons
INTERIOR_TARGETS = [
    ("veh-byd-seal", "BYD", "Seal", ["BYD Seal interiors", "BYD Seal"]),
    ("veh-byd-atto3", "BYD", "Atto 3", ["BYD Atto 3 interiors", "BYD Atto 3"]),
    ("veh-byd-sealion7", "BYD", "Sealion 7", ["BYD Sealion 7 interiors", "BYD Sealion 7"]),
    ("veh-tesla-model-y", "Tesla", "Model Y", ["Tesla Model Y interiors", "Tesla Model Y"]),
    ("veh-hyundai-ioniq5", "Hyundai", "Ioniq 5", ["Hyundai Ioniq 5 interiors", "Hyundai Ioniq 5"]),
    ("veh-hyundai-i20", "Hyundai", "i20", ["Hyundai i20 (BC3) interiors", "Hyundai i20 (BC3)"]),
    ("veh-hyundai-tucson", "Hyundai", "Tucson", ["Hyundai Tucson (NX4) interiors", "Hyundai Tucson (NX4)"]),
    ("veh-kia-ev6", "Kia", "EV6", ["Kia EV6 interiors", "Kia EV6"]),
    ("veh-kia-ev9", "Kia", "EV9", ["Kia EV9 interiors", "Kia EV9"]),
    ("veh-bmw-i7", "BMW", "i7", ["BMW G70 interiors", "BMW i7"]),
    ("veh-bmw-i5", "BMW", "i5", ["BMW G60 interiors", "BMW i5"]),
    ("veh-bmw-ix", "BMW", "iX", ["BMW iX interiors", "BMW iX"]),
    ("veh-bmw-m2", "BMW", "M2", ["BMW G87 interiors", "BMW M2 (G87)"]),
    ("veh-bmw-x1", "BMW", "X1", ["BMW U11 interiors", "BMW X1 (U11)"]),
    ("veh-mercedes-e-class", "Mercedes-Benz", "E-Class LWB", ["Mercedes-Benz W 214 interiors", "Mercedes-Benz W 214"]),
    ("veh-mercedes-sclass", "Mercedes-Benz", "S-Class", ["Mercedes-Benz W 223 interiors", "Mercedes-Benz W 223"]),
    ("veh-mercedes-benz-gla", "Mercedes-Benz", "GLA", ["Mercedes-Benz H 247 interiors", "Mercedes-Benz H 247"]),
    ("veh-audi-q5", "Audi", "Q5", ["Audi Q5 (FY) interiors", "Audi Q5 (FY)"]),
    ("veh-audi-q8", "Audi", "Q8", ["Audi Q8 interiors", "Audi Q8"]),
    ("veh-volvo-ex30", "Volvo", "EX30", ["Volvo EX30 interiors", "Volvo EX30"]),
    ("veh-volvo-ex90", "Volvo", "EX90", ["Volvo EX90 interiors", "Volvo EX90"]),
    ("veh-volvo-ec40", "Volvo", "EC40", ["Volvo C40 interiors", "Volvo EC40"]),
    ("veh-volvo-xc90", "Volvo", "XC90", ["Volvo XC90 II interiors", "Volvo XC90 II"]),
    ("veh-porsche-911", "Porsche", "911", ["Porsche 992 interiors", "Porsche 992"]),
    ("veh-defender-110", "Land Rover", "Defender 110", ["Land Rover Defender (L663) interiors", "Land Rover Defender (L663)"]),
    ("veh-land-rover-range-rover", "Land Rover", "Range Rover", ["Range Rover (L460) interiors", "Range Rover (5th generation)"]),
    ("veh-land-rover-range-rover-velar", "Land Rover", "Range Rover Velar", ["Range Rover Velar interiors", "Range Rover Velar"]),
    ("veh-lexus-rx", "Lexus", "RX", ["Lexus RX (AL30) interiors", "Lexus RX (AL30)"]),
    ("veh-lexus-nx", "Lexus", "NX", ["Lexus NX (AZ20) interiors", "Lexus NX (AZ20)"]),
    ("veh-mini-cooper-se", "MINI", "Cooper SE", ["MINI Cooper (J01) interiors", "Mini (J01)"]),
    ("veh-jeep-wrangler", "Jeep", "Wrangler", ["Jeep Wrangler (JL) interiors", "Jeep Wrangler (JL)"]),
    ("veh-jeep-compass", "Jeep", "Compass", ["Jeep Compass (MP) interiors", "Jeep Compass (MP)"]),
    ("veh-maruti-swift", "Maruti Suzuki", "Swift", ["Suzuki Swift (ZCEDS) interiors", "Suzuki Swift (2024)"]),
    ("veh-maruti-jimny", "Maruti Suzuki", "Jimny 5-Door", ["Suzuki Jimny (4th generation) interiors", "Suzuki Jimny (JB74)"]),
    ("veh-mg-cyberster", "MG Motor", "Cyberster", ["MG Cyberster interiors", "MG Cyberster"]),
    ("veh-mg-motor-windsor-ev", "MG Motor", "Windsor EV", ["Wuling Cloud EV", "Baojun Yunduo"]),
    ("veh-ferrari-purosangue", "Ferrari", "Purosangue", ["Ferrari Purosangue interiors", "Ferrari Purosangue"]),
    ("veh-ferrari-296-gtb", "Ferrari", "296 GTB", ["Ferrari 296 GTB interiors", "Ferrari 296 GTB"]),
    ("veh-lamborghini-revuelto", "Lamborghini", "Revuelto", ["Lamborghini Revuelto interiors", "Lamborghini Revuelto"]),
    ("veh-lamborghini-urus-se", "Lamborghini", "Urus SE", ["Lamborghini Urus interiors", "Lamborghini Urus"]),
    ("veh-bentley-continental-gt", "Bentley", "Continental GT", ["Bentley Continental GT (3rd generation) interiors", "Bentley Continental GT (4th generation)"]),
    ("veh-rolls-royce-spectre", "Rolls-Royce", "Spectre", ["Rolls-Royce Spectre interiors", "Rolls-Royce Spectre"]),
    ("veh-lotus-eletre", "Lotus", "Eletre", ["Lotus Eletre interiors", "Lotus Eletre"]),
    ("veh-lotus-emira", "Lotus", "Emira", ["Lotus Emira interiors", "Lotus Emira"]),
    ("veh-maserati-grecale", "Maserati", "Grecale", ["Maserati Grecale interiors", "Maserati Grecale"]),
    ("veh-maserati-mc20", "Maserati", "MC20", ["Maserati MC20 interiors", "Maserati MC20"]),
    ("veh-aston-martin-db12", "Aston Martin", "DB12", ["Aston Martin DB12 interiors", "Aston Martin DB12"]),
    ("veh-aston-martin-vantage", "Aston Martin", "Vantage", ["Aston Martin Vantage (2024) interiors", "Aston Martin Vantage (2018)"]),
]

def score_ext(c):
    t = (c["title"] + " " + c.get("desc", "")).lower()
    bad = ["interior", "dashboard", "cockpit", "engine", "wheel", "rim", "logo", "emblem", "badge",
           "diagram", "drawing", "sketch", "crash", "damaged", "toy", "scale", "diecast", "concept",
           "rally", "poster", "brochure", "steering", "seat", "trunk", "boot", "key"]
    if any(b in t for b in bad): return -1000
    if c["width"] < 1600 or c["height"] < 900: return -500
    if c["mime"] not in ("image/jpeg", "image/png", "image/webp"): return -1000
    if c["size"] > 22_000_000: return -500
    if not ok_license(c.get("license", "")): return -1000
    ar = c["width"] / max(c["height"], 1)
    if ar < 1.2 or ar > 2.1: return -200
    sc = 0
    for yr, p in [("2026",45),("2025",42),("2024",38),("2023",28),("2022",14)]:
        if yr in t: sc += p; break
    for kw, p in [("front",20),("facelift",16),("iaa",14),("zuerich",14),("geneva",12),("auto",8),("1x7a",12),("img_",4)]:
        if kw in t: sc += p
    if "rear" in t: sc -= 6
    sc += max(0, 15 - int(abs(ar - 1.55) * 20))
    return sc

def score_int(c):
    t = (c["title"] + " " + c.get("desc", "")).lower()
    # MUST indicate interior/dashboard/cockpit/cabin!
    good = ["interior", "dashboard", "cockpit", "cabin", "steering", "instrument", "console", "interieur", "innenraum", "habitacle"]
    if not any(g in t for g in good): return -2000
    if any(b in t for b in ["logo", "emblem", "diagram", "toy", "scale", "sketch", "crash", "damaged"]): return -1000
    if c["width"] < 1200 or c["height"] < 750: return -500
    if c["mime"] not in ("image/jpeg", "image/png", "image/webp"): return -1000
    if c["size"] > 22_000_000: return -500
    if not ok_license(c.get("license", "")): return -1000
    ar = c["width"] / max(c["height"], 1)
    if ar < 1.15 or ar > 2.15: return -200
    sc = 0
    if c["width"] >= 1600 and c["height"] >= 900: sc += 30
    for kw, p in [("interior",25),("dashboard",25),("cockpit",20),("2026",30),("2025",28),("2024",24),("2023",18),("1x7a",12),("iaa",10),("zuerich",10)]:
        if kw in t: sc += p
    sc += max(0, 12 - int(abs(ar - 1.5) * 18))
    return sc

def run_phase(label, targets, dest_dir, suffix, scorer, out_json):
    print(f"\n=== {label} ({len(targets)} models) ===", flush=True)
    veh_files = {}
    all_titles = []
    for i, (vid, brand, model, cats) in enumerate(targets, 1):
        files = []
        for cat in cats:
            cf, subs = get_cat_files(cat, limit=30)
            if "interior" in label.lower():
                # Keep interior files first; peek into interior subcats
                files.extend([f for f in cf if re.search(r"interior|dashboard|cockpit|cabin|innen|interieur|steering", f, re.I)])
                for sub in [s for s in subs if re.search(r"interior|cockpit|dashboard|innen", s, re.I)][:2]:
                    sf, _ = get_cat_files(sub.replace("Category:", ""), limit=25)
                    files.extend(sf)
                # If dedicated interior category, take up to 20 files directly
                if re.search(r"interior", cat, re.I):
                    files.extend(cf)
            else:
                files.extend(cf)
                for sub in [s for s in subs if re.search(r"202[3-6]|facelift|series ii|se\b", s, re.I) and not re.search(r"interior|rally|crash", s, re.I)][:2]:
                    sf, _ = get_cat_files(sub.replace("Category:", ""), limit=15)
                    files.extend(sf)
            if len(files) >= 14:
                break
        uniq = list(dict.fromkeys(files))[:18]
        veh_files[vid] = uniq
        all_titles.extend(uniq)
    all_titles = list(dict.fromkeys(all_titles))
    print(f"Fetching imageinfo for {len(all_titles)} titles...", flush=True)
    meta = batch_imageinfo(all_titles) if all_titles else {}

    results = {}
    ok_c = 0
    for vid, brand, model, cats in targets:
        scored = [{**meta[t], "score": scorer(meta[t])} for t in veh_files.get(vid, []) if t in meta]
        scored.sort(key=lambda x: x["score"], reverse=True)
        viable = [c for c in scored if c["score"] > -100]
        rec = {
            "id": vid, "brand": brand, "model": model, "categories": cats,
            "seen": len(scored), "bestCandidate": None, "downloadResult": None, "savedFile": None,
        }
        if viable:
            best = viable[0]
            rec["bestCandidate"] = best
            ext = ".png" if best["mime"] == "image/png" else ".webp" if best["mime"] == "image/webp" else ".jpg"
            dest = dest_dir / f"{vid.replace('veh-','')}-{suffix}{ext}"
            ok, err, nb = download_file(best["url"], dest)
            if ok:
                rec["downloadResult"] = "ok"
                rec["savedFile"] = str(dest)
                rec["downloadedBytes"] = nb
                ok_c += 1
                print(f"  [OK] {brand} {model} ({suffix}) -> {best['width']}x{best['height']} {best['license']} ({nb//1024}KB)", flush=True)
            else:
                rec["downloadResult"] = "failed"
                rec["downloadError"] = err
        else:
            rec["downloadResult"] = "no-candidate"
        results[vid] = rec
    out_json.write_text(json.dumps(results, indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"{label} DONE: {ok_c}/{len(targets)} downloaded", flush=True)

if __name__ == "__main__":
    run_phase("Batch 4 EXTERIORS", EXTERIOR_TARGETS, EXT_DIR, "ext4", score_ext, QA / "b4-exteriors.json")
    run_phase("Batch 4 INTERIORS", INTERIOR_TARGETS, INT_DIR, "int4", score_int, QA / "b4-interiors.json")
