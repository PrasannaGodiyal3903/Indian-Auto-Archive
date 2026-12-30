"""
Batch 3: Targeted exact Wikimedia Commons category discovery using MariaDB-backed
`list=allcategories` prefix lookups + exact chassis/generation category names
for the remaining ~52 active vehicles (Mercedes X254/V167/X167/H247/EQS, Volvo XC60/XC90/EC40,
Land Rover L460/L461, Toyota Innova Hycross/LC300/Crysta/Legender, Maruti Grand Vitara/Brezza/Ertiga,
Kia Seltos/Carens, MG Windsor/M9/Majestor, Hyundai Tucson/Bayon/i20 N Line, etc.).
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
CAND_DIR = QA / "commons_hi_b3"
CAND_DIR.mkdir(parents=True, exist_ok=True)
USER_AGENT = "IndianAutoArchive/1.0 (https://github.com/indian-auto-archive; automotive encyclopedia research)"
API = "https://commons.wikimedia.org/w/api.php"

def http_get(url, timeout=30, max_bytes=30_000_000):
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

def find_prefix_cats(prefix, limit=15):
    try:
        res = commons_api({"action": "query", "list": "allcategories", "acprefix": prefix, "aclimit": limit})
        time.sleep(0.25)
        return [c["*"] for c in res.get("query", {}).get("allcategories", [])]
    except Exception:
        return []

def get_cat_files(cat, limit=30):
    try:
        res = commons_api({"action": "query", "list": "categorymembers", "cmtitle": f"Category:{cat}", "cmtype": "file|subcat", "cmlimit": limit})
        files, subs = [], []
        for cm in res.get("query", {}).get("categorymembers", []):
            if cm["ns"] == 6: files.append(cm["title"])
            elif cm["ns"] == 14: subs.append(cm["title"])
        time.sleep(0.25)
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
        time.sleep(0.4)
    return out

def score_candidate(c):
    t = (c["title"] + " " + c.get("desc", "")).lower()
    bad = ["interior", "dashboard", "cockpit", "engine", "wheel", "rim", "logo", "emblem", "badge",
           "icon", "diagram", "drawing", "sketch", "crash", "damaged", "accident", "toy", "scale",
           "diecast", "concept", "rally", "police", "taxi", "ambulance", "brochure", "poster", "seat",
           "trunk", "boot", "taillight", "headlight", "instrument", "steering", "charging", "plate",
           "camper", "pickup", "classic", "vintage", "museum", "197", "198", "199", "2000", "2001",
           "2002", "2003", "2004", "2005", "2006", "2007", "2008", "2009", "2010", "2011", "2012",
           "2013", "2014", "2015", "2016", "2017", "2018"]
    if any(b in t for b in bad): return -1000
    if c["width"] < 1600 or c["height"] < 900: return -500
    if c["mime"] not in ("image/jpeg", "image/png", "image/webp"): return -1000
    if c["size"] > 22_000_000: return -500
    if not ok_license(c.get("license", "")): return -1000
    ar = c["width"] / max(c["height"], 1)
    if ar < 1.2 or ar > 2.1: return -200
    score = 0
    for yr, pts in [("2026", 45), ("2025", 42), ("2024", 38), ("2023", 28), ("2022", 14)]:
        if yr in t: score += pts; break
    for w, pts in [("front", 20), ("facelift", 18), ("lci", 18), ("india", 16), ("bharat", 16),
                   ("auto show", 12), ("zuerich", 14), ("iaa", 14), ("geneva", 12), ("salon", 10),
                   ("expo", 10), ("1x7a", 12), ("img_", 5)]:
        if w in t: score += pts
    if "rear" in t: score -= 5
    score += max(0, 15 - int(abs(ar - 1.55) * 20))
    if 1920 <= c["width"] <= 5500: score += 10
    return score

def download_file(url, dest):
    try:
        _, ct, data = http_get(url, timeout=30, max_bytes=28_000_000)
        if not (data.startswith(b"\xff\xd8") or data.startswith(b"\x89PNG") or data.startswith(b"RIFF")):
            return False, f"Invalid sig ({ct})", 0
        if len(data) < 40_000:
            return False, f"Small ({len(data)}B)", len(data)
        dest.write_bytes(data)
        return True, None, len(data)
    except Exception as e:
        return False, f"{type(e).__name__}: {e}", 0

# Exact Commons chassis / generation categories or allcategories prefixes
EXACT_CATS = {
    "veh-mercedes-benz-gla": ["Mercedes-Benz H 247", "Mercedes-Benz GLA-Class (H247)"],
    "veh-mercedes-benz-glc": ["Mercedes-Benz X 254", "Mercedes-Benz GLC-Class (X254)"],
    "veh-mercedes-benz-gle": ["Mercedes-Benz V 167", "Mercedes-Benz GLE-Class (V167)"],
    "veh-mercedes-benz-gls": ["Mercedes-Benz X 167", "Mercedes-Benz GLS-Class (X167)"],
    "veh-mercedes-benz-eqs-suv": ["Mercedes-Benz X 296", "Mercedes-Benz EQS SUV"],
    "veh-volvo-xc60": ["Volvo XC60 II", "Volvo XC60 (2nd generation)"],
    "veh-volvo-xc90": ["Volvo XC90 II", "Volvo XC90 (2nd generation)"],
    "veh-volvo-ec40": ["Volvo EC40", "Volvo C40"],
    "veh-land-rover-range-rover": ["Range Rover (5th generation)", "Land Rover Range Rover (5th generation)", "Range Rover L460"],
    "veh-land-rover-range-rover-sport": ["Range Rover Sport (3rd generation)", "Land Rover Range Rover Sport (3rd generation)", "Range Rover Sport L461"],
    "veh-lexus-lx-500d": ["Lexus LX (J310)", "Lexus LX (4th generation)", "Lexus LX 600"],
    "veh-toyota-innova-hycross": ["Toyota Innova Zenix", "Toyota Innova (AG10)"],
    "veh-toyota-innova-crysta": ["Toyota Innova (AN140)"],
    "veh-toyota-land-cruiser-300": ["Toyota Land Cruiser (J300)", "Toyota Land Cruiser 300"],
    "veh-toyota-legender": ["Toyota Fortuner Legender", "Toyota Fortuner (AN160)"],
    "veh-maruti-suzuki-grand-vitara": ["Suzuki Grand Vitara (2022)", "Suzuki Grand Vitara"],
    "veh-maruti-suzuki-brezza": ["Suzuki Brezza", "Maruti Vitara Brezza"],
    "veh-maruti-suzuki-ertiga": ["Suzuki Ertiga (NC)", "Suzuki Ertiga"],
    "veh-maruti-suzuki-invicto": ["Toyota Innova Zenix", "Maruti Invicto"],
    "veh-maruti-suzuki-celerio": ["Suzuki Celerio (2nd generation)", "Suzuki Celerio"],
    "veh-kia-seltos": ["Kia Seltos (SP2i)", "Kia Seltos"],
    "veh-kia-carens": ["Kia Carens (KY)"],
    "veh-kia-carens-clavis-ev": ["Kia Carens (KY)"],
    "veh-hyundai-tucson": ["Hyundai Tucson (NX4)"],
    "veh-hyundai-bayon": ["Hyundai Bayon"],
    "veh-hyundai-i20-n-line": ["Hyundai i20 N (BC3)", "Hyundai i20 (BC3)"],
    "veh-mg-motor-windsor-ev": ["Wuling Cloud EV", "Baojun Yunduo"],
    "veh-mg-motor-m9": ["Maxus Mifa 9", "MG Mifa 9"],
    "veh-mg-motor-majestor": ["Maxus D90", "LDV D90"],
    "veh-mahindra-scorpio-n": ["Mahindra Scorpio"],
    "veh-mahindra-scorpio-classic": ["Mahindra Scorpio"],
    "veh-mahindra-bolero-neo": ["Mahindra Bolero Neo", "Mahindra TUV300"],
    "veh-mahindra-xev-9s": ["Mahindra XEV 9e"],
    "veh-tata-harrier": ["Tata Harrier (India)", "Tata Harrier"],
    "veh-tata-tiago-ev": ["Tata Tiago"],
    "veh-tata-sierra": ["Tata Sierra"],
    "veh-volkswagen-tayron-r-line": ["Volkswagen Tayron II", "Volkswagen Tayron"],
    "veh-citroen-c3x": ["Citroën C3 (CC21)"],
    "veh-citroen-ec3x": ["Citroën ë-C3 (CC21)", "Citroën C3 (CC21)"],
    "veh-citroen-aircrossx": ["Citroën C3 Aircross (CC24)"],
    "veh-force-motors-urbania": ["Force Urbania"],
    "veh-nissan-tekton": ["Nissan Terrano"],
}

def main():
    b2 = json.loads((QA / "commons-research-batch2.json").read_text(encoding="utf-8"))
    # Include all vehicles that got no-hi-res-candidate in B2 OR match EXACT_CATS prefix fallback
    targets = [r for r in b2.values() if r["downloadResult"] != "ok"]
    print(f"=== Batch 3 Exact-Chassis Category Discovery for {len(targets)} models ===", flush=True)

    veh_files = {}
    veh_cats = {}
    all_titles = []
    for idx, r in enumerate(targets, 1):
        vid = r["id"]
        cats = list(EXACT_CATS.get(vid, []))
        # Also do a prefix lookup on Commons allcategories for non-mapped or empty ones
        prefix_seed = f"{r['brand'].replace(' Motors','').replace(' Motor','').replace('Maruti Suzuki','Suzuki')} {r['model'].split()[0]}"
        found_cats = find_prefix_cats(prefix_seed, limit=10)
        for fc in found_cats:
            if fc not in cats and r["model"].split()[0].lower() in fc.lower():
                cats.append(fc)
        veh_cats[vid] = cats[:6]
        files = []
        for cat in cats[:5]:
            cf, subs = get_cat_files(cat, limit=30)
            files.extend(cf)
            recent_subs = [s for s in subs if re.search(r"202[3-6]|facelift|lci|n line", s, re.I) and not re.search(r"interior|rally|police|crash", s, re.I)]
            for sub in recent_subs[:2]:
                sf, _ = get_cat_files(sub.replace("Category:", ""), limit=20)
                files.extend(sf)
            if len(files) >= 15:
                break
        uniq = list(dict.fromkeys(files))
        uniq.sort(key=lambda fn: (-sum(pts for kw, pts in [("2026",5),("2025",5),("2024",4),("2023",3),("facelift",4),("lci",4),("front",3),("1x7a",2)] if kw in fn.lower()), len(fn)))
        pick = uniq[:16]
        veh_files[vid] = pick
        all_titles.extend(pick)
        print(f"  [{idx}/{len(targets)}] {r['brand']} {r['model']}: {len(pick)} cands (cats={veh_cats[vid][:3]})", flush=True)

    all_titles = list(dict.fromkeys(all_titles))
    print(f"\n=== Fetching full-res imageinfo for {len(all_titles)} Batch 3 titles ===", flush=True)
    meta = batch_imageinfo(all_titles) if all_titles else {}

    results = {}
    ok_c = fail_c = none_c = 0
    for r in targets:
        vid = r["id"]
        scored = [{**meta[t], "score": score_candidate(meta[t])} for t in veh_files.get(vid, []) if t in meta]
        scored.sort(key=lambda x: x["score"], reverse=True)
        viable = [c for c in scored if c["score"] > -100]
        rec = {
            "id": vid, "brand": r["brand"], "model": r["model"],
            "categoriesSearched": veh_cats.get(vid, []),
            "totalCandidatesSeen": len(scored),
            "topCandidates": [{"title":c["title"],"url":c["url"],"w":c["width"],"h":c["height"],"license":c["license"],"score":c["score"]} for c in scored[:5]],
            "bestCandidate": None, "downloadResult": None, "downloadError": None, "savedFile": None,
        }
        if viable:
            best = viable[0]
            rec["bestCandidate"] = best
            ext = ".png" if best["mime"] == "image/png" else ".webp" if best["mime"] == "image/webp" else ".jpg"
            safe_slug = re.sub(r"[^a-z0-9-]+", "-", f"{r['brand']}-{r['model']}".lower()).strip("-")
            dest = CAND_DIR / f"{safe_slug}-b3{ext}"
            ok, err, nbytes = download_file(best["url"], dest)
            if ok:
                rec["downloadResult"] = "ok"
                rec["savedFile"] = str(dest)
                rec["downloadedBytes"] = nbytes
                ok_c += 1
                print(f"  [OK] {r['brand']} {r['model']} -> {best['width']}x{best['height']} {best['license']} ({nbytes//1024}KB)", flush=True)
            else:
                rec["downloadResult"] = "failed"
                rec["downloadError"] = err
                fail_c += 1
        else:
            rec["downloadResult"] = "no-hi-res-candidate"
            none_c += 1
        results[vid] = rec

    (QA / "commons-research-batch3.json").write_text(json.dumps(results, indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"\n=== BATCH 3 SUMMARY ===\nOK: {ok_c}, FAIL: {fail_c}, NONE: {none_c}", flush=True)

if __name__ == "__main__":
    main()
