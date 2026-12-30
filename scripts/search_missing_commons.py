"""
Fast, reliable Wikimedia Commons Category-API discovery for all remaining/rejected active models.
Uses MariaDB-backed `list=categorymembers` (avoids CirrusSearch `too-busy` throttling) and
batched `titles=` `imageinfo` (full-resolution originals, NO thumbnails!).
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
CAND_DIR = QA / "commons_hi_b2"
CAND_DIR.mkdir(parents=True, exist_ok=True)

USER_AGENT = "IndianAutoArchive/1.0 (https://github.com/indian-auto-archive; automotive encyclopedia research)"
API = "https://commons.wikimedia.org/w/api.php"

def http_get(url, timeout=30, max_bytes=35_000_000):
    req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        return resp.status, resp.headers.get("Content-Type", ""), resp.read(max_bytes)

def commons_api(params, retries=4):
    url = f"{API}?{urllib.parse.urlencode({'format': 'json', **params})}"
    for attempt in range(retries):
        try:
            _, _, data = http_get(url, timeout=25, max_bytes=5_000_000)
            obj = json.loads(data.decode("utf-8"))
            if "error" in obj:
                raise RuntimeError(f"Commons API error: {obj['error'].get('code')}: {obj['error'].get('info')}")
            return obj
        except urllib.error.HTTPError as e:
            if e.code == 429 and attempt < retries - 1:
                time.sleep(3.5 * (attempt + 1))
                continue
            raise
        except Exception:
            if attempt < retries - 1:
                time.sleep(2.0)
                continue
            raise

def clean_html(s):
    return re.sub(r"\s+", " ", re.sub(r"<[^>]+>", "", s or "")).strip()

def ok_license(lic):
    l = (lic or "").lower()
    return any(k in l for k in ["cc by", "cc-by", "cc0", "public domain", "pdm", "ogl"])

def candidate_categories(m):
    special = {
        "veh-mahindra-scorpio-n": ["Mahindra Scorpio-N", "Mahindra Scorpio N"],
        "veh-mahindra-bolero": ["Mahindra Bolero", "Mahindra Bolero Neo"],
        "veh-mahindra-xuv-7xo": ["Mahindra XUV700", "Mahindra XUV 7XO"],
        "veh-mahindra-be6": ["Mahindra BE 6", "Mahindra BE 6e"],
        "veh-mahindra-xev-9e": ["Mahindra XEV 9e"],
        "veh-hyundai-i20": ["Hyundai i20 (BC3) facelift", "Hyundai i20 (BC3)", "Hyundai i20"],
        "veh-hyundai-i20-n-line": ["Hyundai i20 N Line", "Hyundai i20 (BC3) N Line"],
        "veh-hyundai-alcazar": ["Hyundai Alcazar"],
        "veh-hyundai-aura": ["Hyundai Aura"],
        "veh-hyundai-creta-n-line": ["Hyundai Creta (SU2) facelift", "Hyundai Creta N Line", "Hyundai Creta"],
        "veh-hyundai-creta-electric": ["Hyundai Creta Electric", "Hyundai Creta EV"],
        "veh-hyundai-verna": ["Hyundai Verna", "Hyundai Accent (BN7)"],
        "veh-hyundai-exter": ["Hyundai Exter"],
        "veh-hyundai-venue-n-line": ["Hyundai Venue N Line", "Hyundai Venue"],
        "veh-hyundai-grand-i10-nios": ["Hyundai Grand i10 Nios", "Hyundai i10 (AC3)"],
        "veh-kia-seltos": ["Kia Seltos", "Kia Seltos (SP2) facelift"],
        "veh-kia-syros": ["Kia Syros"],
        "veh-kia-carens-clavis": ["Kia Carens Clavis", "Kia Carens (KY)"],
        "veh-kia-carens-clavis-ev": ["Kia Carens Clavis EV", "Kia Carens EV"],
        "veh-kia-carnival": ["Kia Carnival (KA4) facelift", "Kia Carnival (KA4)"],
        "veh-honda-city": ["Honda City (7th generation)", "Honda City (GN)", "Honda City"],
        "veh-honda-amaze": ["Honda Amaze"],
        "veh-honda-elevate": ["Honda Elevate", "Honda WR-V (DG4)"],
        "veh-tata-nexon": ["Tata Nexon"],
        "veh-tata-nexon-ev": ["Tata Nexon EV", "Tata Nexon.ev"],
        "veh-tata-altroz": ["Tata Altroz", "Tata Altroz Racer"],
        "veh-tata-punch": ["Tata Punch"],
        "veh-tata-punch-ev": ["Tata Punch.ev", "Tata Punch EV"],
        "veh-tata-harrier": ["Tata Harrier"],
        "veh-tata-harrier-ev": ["Tata Harrier.ev", "Tata Harrier EV"],
        "veh-tata-safari": ["Tata Safari (2021)", "Tata Safari"],
        "veh-tata-tiago": ["Tata Tiago"],
        "veh-tata-tiago-ev": ["Tata Tiago.ev", "Tata Tiago EV"],
        "veh-tata-curvv": ["Tata Curvv"],
        "veh-tata-sierra": ["Tata Sierra (2025)", "Tata Sierra EV"],
        "veh-toyota-innova-hycross": ["Toyota Innova Zenix", "Toyota Innova Hycross"],
        "veh-toyota-innova-crysta": ["Toyota Innova Crysta", "Toyota Innova (AN140)"],
        "veh-toyota-fortuner": ["Toyota Fortuner (AN160)", "Toyota Fortuner Legender", "Toyota Fortuner"],
        "veh-toyota-glanza": ["Toyota Glanza", "Toyota Starlet (2020)"],
        "veh-toyota-urban-cruiser-hyryder": ["Toyota Urban Cruiser Hyryder"],
        "veh-toyota-urban-cruiser-taisor": ["Toyota Urban Cruiser Taisor", "Toyota Starlet Cross"],
        "veh-toyota-camry": ["Toyota Camry (XV80)", "Toyota Camry (XV70)"],
        "veh-toyota-vellfire": ["Toyota Vellfire (AH40)"],
        "veh-toyota-rumion": ["Toyota Rumion"],
        "veh-maruti-grand-vitara": ["Suzuki Grand Vitara (2022)", "Maruti Suzuki Grand Vitara"],
        "veh-maruti-ertiga": ["Suzuki Ertiga (2nd generation)", "Maruti Suzuki Ertiga"],
        "veh-maruti-brezza": ["Maruti Suzuki Brezza", "Suzuki Brezza"],
        "veh-maruti-alto-k10": ["Maruti Suzuki Alto K10", "Maruti Alto K10"],
        "veh-maruti-wagon-r": ["Maruti Suzuki Wagon R", "Suzuki Wagon R"],
        "veh-maruti-s-presso": ["Suzuki S-Presso", "Maruti Suzuki S-Presso"],
        "veh-maruti-celerio": ["Suzuki Celerio", "Maruti Suzuki Celerio"],
        "veh-maruti-ciaz": ["Suzuki Ciaz"],
        "veh-maruti-eeco": ["Maruti Suzuki Eeco"],
        "veh-maruti-ignis": ["Suzuki Ignis (MF)"],
        "veh-maruti-invicto": ["Maruti Suzuki Invicto"],
        "veh-bmw-i5": ["BMW G60 i5", "BMW i5", "BMW G60"],
        "veh-bmw-x5": ["BMW G05 LCI", "BMW X5 (G05) facelift", "BMW G05"],
        "veh-bmw-x1": ["BMW U11", "BMW X1 (U11)"],
        "veh-bmw-x3": ["BMW G45", "BMW X3 (G45)"],
        "veh-bmw-x7": ["BMW G07 LCI", "BMW X7 (G07)"],
        "veh-bmw-3-series": ["BMW G20 LCI", "BMW G20"],
        "veh-bmw-5-series": ["BMW G60"],
        "veh-bmw-m340i": ["BMW M340i (G20)", "BMW G20 M340i"],
        "veh-bmw-z4": ["BMW G29"],
        "veh-bmw-m4": ["BMW G82 LCI", "BMW G82"],
        "veh-bmw-m5": ["BMW G90"],
        "veh-bmw-2-series-gran-coupe": ["BMW F44", "BMW F74"],
        "veh-audi-q7": ["Audi Q7 (4M) facelift", "Audi Q7 (4M)"],
        "veh-audi-q3": ["Audi Q3 (F3)", "Audi Q3 Sportback"],
        "veh-audi-a4": ["Audi A4 (B9) facelift", "Audi A4 (B9)"],
        "veh-audi-a6": ["Audi A6 (C8)"],
        "veh-audi-s5": ["Audi S5 (B9)"],
        "veh-audi-rs-q8": ["Audi RS Q8"],
        "veh-land-rover-discovery": ["Land Rover Discovery 5", "Land Rover Discovery (L462)"],
        "veh-land-rover-discovery-sport": ["Land Rover Discovery Sport (L550) facelift", "Land Rover Discovery Sport"],
        "veh-land-rover-range-rover": ["Range Rover (L460)", "Land Rover Range Rover (L460)"],
        "veh-land-rover-range-rover-sport": ["Range Rover Sport (L461)", "Land Rover Range Rover Sport (L461)"],
        "veh-lexus-nx": ["Lexus NX (AZ20)", "Lexus NX (2nd generation)", "Lexus NX"],
        "veh-lexus-es": ["Lexus ES (XZ10) facelift", "Lexus ES (XZ10)"],
        "veh-lexus-lx": ["Lexus LX (J310)", "Lexus LX 600"],
        "veh-lexus-lm": ["Lexus LM (AW10)", "Lexus LM"],
        "veh-skoda-kushaq": ["Škoda Kushaq", "Skoda Kushaq"],
        "veh-skoda-kylaq": ["Škoda Kylaq", "Skoda Kylaq"],
        "veh-skoda-octavia-rs": ["Škoda Octavia IV RS facelift", "Škoda Octavia IV RS"],
        "veh-volkswagen-virtus": ["Volkswagen Virtus"],
        "veh-mercedes-glc": ["Mercedes-Benz X254"],
        "veh-mercedes-gle": ["Mercedes-Benz V167 facelift", "Mercedes-Benz V167"],
        "veh-mercedes-gls": ["Mercedes-Benz X167 facelift", "Mercedes-Benz X167"],
        "veh-mercedes-c-class": ["Mercedes-Benz W206"],
        "veh-mercedes-gla": ["Mercedes-Benz H247 facelift", "Mercedes-Benz H247"],
        "veh-mercedes-eqs": ["Mercedes-Benz EQS SUV", "Mercedes-Benz V297"],
        "veh-mercedes-eqe": ["Mercedes-Benz EQE SUV"],
        "veh-mercedes-g-class": ["Mercedes-Benz W465", "Mercedes-Benz W463A"],
        "veh-volvo-xc90": ["Volvo XC90 (2nd generation) facelift", "Volvo XC90 (2nd generation)"],
        "veh-volvo-xc60": ["Volvo XC60 (2nd generation) facelift", "Volvo XC60 (2nd generation)"],
        "veh-volvo-s90": ["Volvo S90 (2nd generation)"],
        "veh-volvo-c40": ["Volvo C40 Recharge", "Volvo EC40"],
        "veh-volvo-ec40": ["Volvo EC40", "Volvo C40 Recharge"],
        "veh-volvo-ex40": ["Volvo EX40", "Volvo XC40 Recharge"],
        "veh-citroen-c3": ["Citroën C3 (CC21)", "Citroën C3 Aircross (CC24)"],
        "veh-citroen-ec3": ["Citroën ë-C3 (CC21)", "Citroën C3 (CC21)"],
        "veh-citroen-aircross": ["Citroën C3 Aircross (CC24)", "Citroën Aircross (India)"],
        "veh-citroen-c5-aircross": ["Citroën C5 Aircross facelift", "Citroën C5 Aircross"],
        "veh-mg-hector": ["MG Hector"],
        "veh-mg-hector-plus": ["MG Hector Plus", "MG Hector"],
        "veh-mg-gloster": ["MG Gloster", "Maxus D90"],
        "veh-mg-zs-ev": ["MG ZS EV facelift", "MG ZS EV"],
        "veh-mg-windsor-ev": ["MG Windsor EV", "Wuling Cloud EV"],
        "veh-mg-m9": ["Maxus Mifa 9", "MG Mifa 9"],
        "veh-jeep-wrangler": ["Jeep Wrangler (JL) 2024", "Jeep Wrangler (JL)"],
        "veh-jeep-grand-cherokee": ["Jeep Grand Cherokee (WL)"],
        "veh-jeep-meridian": ["Jeep Commander (2021)", "Jeep Meridian"],
        "veh-nissan-x-trail": ["Nissan X-Trail (T33)"],
        "veh-nissan-gravite": ["Nissan Magnite"],
        "veh-force-motors-urbania": ["Force Urbania"],
        "veh-force-motors-citiline": ["Force Trax", "Force Citiline"],
    }
    if m["id"] in special:
        return special[m["id"]]
    brand = m["brand"].replace(" Motors", "").replace(" Motor", "").replace("Maruti Suzuki", "Suzuki")
    model = m["model"].replace("LWB", "").replace("5-Door", "").strip()
    return [f"{m['brand']} {model}", f"{brand} {model}"]

def get_category_files(cat_name, limit=40):
    files = []
    subcats = []
    try:
        res = commons_api({
            "action": "query",
            "list": "categorymembers",
            "cmtitle": f"Category:{cat_name}",
            "cmtype": "file|subcat",
            "cmlimit": limit,
        })
        for cm in res.get("query", {}).get("categorymembers", []):
            title = cm.get("title", "")
            ns = cm.get("ns")
            if ns == 6:
                files.append(title)
            elif ns == 14:
                subcats.append(title)
        time.sleep(0.35)
    except Exception:
        return [], []
    return files, subcats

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
                if not title or not ii:
                    continue
                ext = ii.get("extmetadata") or {}
                out[title] = {
                    "title": title,
                    "url": ii.get("url"),
                    "descriptionurl": ii.get("descriptionurl"),
                    "width": ii.get("width", 0),
                    "height": ii.get("height", 0),
                    "size": ii.get("size", 0),
                    "mime": ii.get("mime", ""),
                    "artist": clean_html((ext.get("Artist") or {}).get("value", "")),
                    "license": clean_html((ext.get("LicenseShortName") or {}).get("value", "")),
                    "date": clean_html((ext.get("DateTimeOriginal") or {}).get("value", "")),
                    "desc": clean_html((ext.get("ImageDescription") or {}).get("value", ""))[:180],
                }
        except Exception as e:
            print(f"  [ERR] imageinfo chunk: {e}", flush=True)
        time.sleep(0.5)
    return out

def score_candidate(c):
    t = (c["title"] + " " + c.get("desc", "")).lower()
    bad = ["interior", "dashboard", "cockpit", "engine", "motor", "wheel", "rim", "logo", "emblem",
           "badge", "icon", "diagram", "drawing", "sketch", "crash", "damaged", "accident",
           "toy", "scale model", "diecast", "concept", "rally", "police", "taxi", "ambulance",
           "brochure", "poster", "flyer", "key", "seat", "trunk", "boot", "taillight", "headlight",
           "instrument", "infotainment", "screen", "steering", "charging", "plate", "stamp",
           "camper", "pickup", "classic", "vintage", "museum", "197", "198", "199", "2000", "2001",
           "2002", "2003", "2004", "2005", "2006", "2007", "2008", "2009", "2010", "2011", "2012",
           "2013", "2014", "2015", "2016", "2017", "2018", "2019"]
    if any(b in t for b in bad):
        return -1000
    if c["width"] < 1600 or c["height"] < 900:
        return -500
    if c["mime"] not in ("image/jpeg", "image/png", "image/webp"):
        return -1000
    if c["size"] > 22_000_000:  # avoid giant truncated RAW JPEGs
        return -500
    if not ok_license(c.get("license", "")):
        return -1000
    ar = c["width"] / max(c["height"], 1)
    if ar < 1.2 or ar > 2.1:
        return -200
    score = 0
    for yr, pts in [("2026", 45), ("2025", 42), ("2024", 38), ("2023", 28), ("2022", 14)]:
        if yr in t:
            score += pts
            break
    for w, pts in [("front", 20), ("facelift", 18), ("lci", 18), ("india", 16), ("bharat", 16),
                   ("auto show", 12), ("zuerich", 14), ("iaa", 14), ("geneva", 12), ("salon", 10),
                   ("expo", 10), ("1x7a", 12), ("three-quarter", 14), ("img_", 5)]:
        if w in t:
            score += pts
    if "rear" in t:
        score -= 5
    score += max(0, 15 - int(abs(ar - 1.55) * 20))
    if 1920 <= c["width"] <= 5500:
        score += 10
    return score

def download_file(url, dest_path):
    try:
        _, ct, data = http_get(url, timeout=30, max_bytes=28_000_000)
        if not (data.startswith(b"\xff\xd8") or data.startswith(b"\x89PNG") or data.startswith(b"RIFF")):
            return False, f"Invalid signature ({ct}, {len(data)}B)", 0
        if len(data) < 40_000:
            return False, f"Too small ({len(data)}B)", len(data)
        dest_path.write_bytes(data)
        return True, None, len(data)
    except urllib.error.HTTPError as e:
        return False, f"HTTP {e.code}: {e.reason}", 0
    except Exception as e:
        return False, f"{type(e).__name__}: {e}", 0

def main():
    matrix = json.loads((QA / "active-matrix.json").read_text(encoding="utf-8"))
    verdicts = json.loads((QA / "batch1-verdicts.json").read_text(encoding="utf-8")) if (QA / "batch1-verdicts.json").exists() else {}

    targets = [
        m for m in matrix
        if not (m["hi"] and m["rev"] == "Exact Match")
        and verdicts.get(m["id"], {}).get("verdict") != "approve"
    ]
    print(f"=== Batch 2 Category-API Discovery for {len(targets)} models ===", flush=True)

    veh_files = {}
    veh_cats = {}
    all_titles = []

    for idx, m in enumerate(targets, 1):
        cats = candidate_categories(m)
        veh_cats[m["id"]] = cats
        found = []
        for cat in cats:
            files, subcats = get_category_files(cat, limit=30)
            if files:
                found.extend(files)
            # Also peek into 2023-2026 / facelift / LCI subcategories
            recent_subs = [s for s in subcats if re.search(r"202[3-6]|facelift|lci|india|bharat|sportback", s, re.I) and not re.search(r"interior|rally|police|crash|logo", s, re.I)]
            for sub in recent_subs[:2]:
                sf, _ = get_category_files(sub.replace("Category:", ""), limit=20)
                found.extend(sf)
            if len(found) >= 15:
                break
        # Deduplicate and keep up to 16 best-named candidates per model
        uniq = list(dict.fromkeys(found))
        uniq.sort(key=lambda fn: (
            -sum(pts for kw, pts in [("2026", 5), ("2025", 5), ("2024", 4), ("2023", 3), ("facelift", 4), ("lci", 4), ("front", 3), ("india", 3), ("1x7a", 2)] if kw in fn.lower()),
            len(fn)
        ))
        pick = uniq[:16]
        veh_files[m["id"]] = pick
        all_titles.extend(pick)
        if pick:
            print(f"  [{idx}/{len(targets)}] {m['brand']} {m['model']}: {len(pick)} candidates (from {len(uniq)} files)", flush=True)
        else:
            print(f"  [{idx}/{len(targets)}] {m['brand']} {m['model']}: 0 category files ({cats})", flush=True)

    all_titles = list(dict.fromkeys(all_titles))
    print(f"\n=== Fetching full-res imageinfo for {len(all_titles)} candidate titles ===", flush=True)
    meta = batch_imageinfo(all_titles) if all_titles else {}
    print(f"Got metadata for {len(meta)} titles", flush=True)

    results = {}
    ok_count = 0
    fail_count = 0
    none_count = 0

    for m in targets:
        vid = m["id"]
        titles = veh_files.get(vid, [])
        scored = []
        for t in titles:
            c = meta.get(t)
            if not c:
                continue
            c = {**c, "score": score_candidate(c)}
            scored.append(c)
        scored.sort(key=lambda x: x["score"], reverse=True)
        viable = [c for c in scored if c["score"] > -100]

        rec = {
            "id": vid,
            "brand": m["brand"],
            "model": m["model"],
            "categoriesSearched": veh_cats.get(vid, []),
            "totalCandidatesSeen": len(scored),
            "topCandidates": [
                {"title": c["title"], "url": c["url"], "w": c["width"], "h": c["height"], "license": c["license"], "score": c["score"]}
                for c in scored[:5]
            ],
            "bestCandidate": None,
            "downloadResult": None,
            "downloadError": None,
            "savedFile": None,
        }

        if viable:
            best = viable[0]
            rec["bestCandidate"] = best
            ext = ".png" if best["mime"] == "image/png" else ".webp" if best["mime"] == "image/webp" else ".jpg"
            safe_slug = re.sub(r"[^a-z0-9-]+", "-", f"{m['slug']}-{m['mSlug']}".lower()).strip("-")
            dest = CAND_DIR / f"{safe_slug}-b2{ext}"
            ok, err, nbytes = download_file(best["url"], dest)
            if ok:
                rec["downloadResult"] = "ok"
                rec["savedFile"] = str(dest)
                rec["downloadedBytes"] = nbytes
                ok_count += 1
                print(f"  [OK] {m['brand']} {m['model']} -> {best['width']}x{best['height']} {best['license']} ({nbytes//1024}KB)", flush=True)
            else:
                rec["downloadResult"] = "failed"
                rec["downloadError"] = err
                fail_count += 1
                print(f"  [FAIL] {m['brand']} {m['model']}: {err}", flush=True)
            time.sleep(0.25)
        else:
            rec["downloadResult"] = "no-hi-res-candidate"
            none_count += 1
        results[vid] = rec

    (QA / "commons-research-batch2.json").write_text(json.dumps(results, indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"\n=== BATCH 2 SUMMARY ===", flush=True)
    print(f"Downloaded >=1600x900 candidates: {ok_count}", flush=True)
    print(f"Download failures: {fail_count}", flush=True)
    print(f"No viable >=1600x900 candidate found: {none_count}", flush=True)

if __name__ == "__main__":
    main()
