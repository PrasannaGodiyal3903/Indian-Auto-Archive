"""
Batch 5: High-yield INTERIOR photography search using Wikimedia Commons
`Category:<Brand> <Model> interior` / `Category:Interiors of <Brand>` / `list=allcategories`
plus checking `veh-mercedes-benz-glc-electric` (already downloaded in b3!).
"""
import json, pathlib, re, time, urllib.parse, urllib.request

ROOT = pathlib.Path(".")
QA = ROOT / ".qa"
INT_DIR = QA / "commons_int_b5"
INT_DIR.mkdir(parents=True, exist_ok=True)
UA = "IndianAutoArchive/1.0 (https://github.com/indian-auto-archive; automotive encyclopedia research)"
API = "https://commons.wikimedia.org/w/api.php"

def get(url, timeout=28, max_b=26_000_000):
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return r.status, r.headers.get("Content-Type",""), r.read(max_b)

def api(params):
    _, _, d = get(f"{API}?{urllib.parse.urlencode({'format':'json', **params})}", 22, 5_000_000)
    o = json.loads(d.decode("utf-8"))
    if "error" in o: raise RuntimeError(str(o["error"]))
    return o

def clean(s): return re.sub(r"\s+", " ", re.sub(r"<[^>]+>", "", s or "")).strip()
def ok_lic(l): return any(k in (l or "").lower() for k in ["cc by","cc-by","cc0","public domain","pdm","ogl"])

def cat_files(cat, limit=50):
    try:
        res = api({"action":"query","list":"categorymembers","cmtitle":f"Category:{cat}","cmtype":"file|subcat","cmlimit":limit})
        time.sleep(0.18)
        fs, ss = [], []
        for cm in res.get("query",{}).get("categorymembers",[]):
            if cm["ns"] == 6: fs.append(cm["title"])
            elif cm["ns"] == 14: ss.append(cm["title"])
        return fs, ss
    except Exception:
        return [], []

def img_info(titles):
    out = {}
    for i in range(0, len(titles), 40):
        try:
            res = api({"action":"query","titles":"|".join(titles[i:i+40]),"prop":"imageinfo","iiprop":"url|size|mime|extmetadata","iiextmetadatafilter":"Artist|LicenseShortName|ImageDescription"})
            for p in res.get("query",{}).get("pages",{}).values():
                ii = (p.get("imageinfo") or [None])[0]
                if not ii: continue
                ext = ii.get("extmetadata") or {}
                out[p["title"]] = {
                    "title":p["title"],"url":ii.get("url"),"descriptionurl":ii.get("descriptionurl"),
                    "width":ii.get("width",0),"height":ii.get("height",0),"size":ii.get("size",0),"mime":ii.get("mime",""),
                    "artist":clean((ext.get("Artist") or {}).get("value","")),
                    "license":clean((ext.get("LicenseShortName") or {}).get("value","")),
                    "desc":clean((ext.get("ImageDescription") or {}).get("value",""))[:160],
                }
        except Exception: pass
        time.sleep(0.3)
    return out

# Direct Commons `Interiors of ...` & `Category:<Model>` targets that have great interior photos
TARGETS = [
    ("veh-byd-seal", "BYD", "Seal", ["BYD Seal"]),
    ("veh-byd-atto3", "BYD", "Atto 3", ["BYD Atto 3"]),
    ("veh-tesla-model-y", "Tesla", "Model Y", ["Tesla Model Y", "Tesla Model Y (2025)"]),
    ("veh-hyundai-ioniq5", "Hyundai", "Ioniq 5", ["Hyundai Ioniq 5"]),
    ("veh-hyundai-i20", "Hyundai", "i20", ["Hyundai i20 (BC3)"]),
    ("veh-hyundai-tucson", "Hyundai", "Tucson", ["Hyundai Tucson (NX4)"]),
    ("veh-kia-ev6", "Kia", "EV6", ["Kia EV6"]),
    ("veh-bmw-i7", "BMW", "i7", ["BMW G70"]),
    ("veh-bmw-i5", "BMW", "i5", ["BMW G60"]),
    ("veh-bmw-m2", "BMW", "M2", ["BMW G87"]),
    ("veh-bmw-x1", "BMW", "X1", ["BMW U11"]),
    ("veh-mercedes-e-class", "Mercedes-Benz", "E-Class LWB", ["Mercedes-Benz W 214"]),
    ("veh-mercedes-sclass", "Mercedes-Benz", "S-Class", ["Mercedes-Benz W 223"]),
    ("veh-mercedes-benz-gla", "Mercedes-Benz", "GLA", ["Mercedes-Benz H 247"]),
    ("veh-audi-q5", "Audi", "Q5", ["Audi Q5 (FY)"]),
    ("veh-audi-rsq8", "Audi", "RS Q8 Performance", ["Audi RS Q8"]),
    ("veh-volvo-ex30", "Volvo", "EX30", ["Volvo EX30"]),
    ("veh-volvo-ex90", "Volvo", "EX90", ["Volvo EX90"]),
    ("veh-volvo-ec40", "Volvo", "EC40", ["Volvo C40"]),
    ("veh-volvo-xc90", "Volvo", "XC90", ["Volvo XC90 II"]),
    ("veh-porsche-911", "Porsche", "911", ["Porsche 992"]),
    ("veh-land-rover-range-rover", "Land Rover", "Range Rover", ["Range Rover (5th generation)"]),
    ("veh-land-rover-range-rover-velar", "Land Rover", "Range Rover Velar", ["Land Rover Range Rover Velar"]),
    ("veh-land-rover-discovery", "Land Rover", "Discovery", ["Land Rover Discovery (L462)"]),
    ("veh-lexus-rx", "Lexus", "RX", ["Lexus RX (AL30)"]),
    ("veh-lexus-nx", "Lexus", "NX", ["Lexus NX (AZ20)"]),
    ("veh-mini-cooper-se", "MINI", "Cooper SE", ["Mini (J01)"]),
    ("veh-jeep-wrangler", "Jeep", "Wrangler", ["Jeep Wrangler (JL)"]),
    ("veh-mg-cyberster", "MG Motor", "Cyberster", ["MG Cyberster"]),
    ("veh-mg-motor-m9", "MG Motor", "M9", ["Maxus Mifa 9"]),
    ("veh-ferrari-purosangue", "Ferrari", "Purosangue", ["Ferrari Purosangue"]),
    ("veh-ferrari-296-gtb", "Ferrari", "296 GTB", ["Ferrari 296 GTB"]),
    ("veh-ferrari-roma", "Ferrari", "Roma", ["Ferrari Roma"]),
    ("veh-lamborghini-revuelto", "Lamborghini", "Revuelto", ["Lamborghini Revuelto"]),
    ("veh-lamborghini-urus-se", "Lamborghini", "Urus SE", ["Lamborghini Urus"]),
    ("veh-bentley-bentayga-ewb", "Bentley", "Bentayga EWB", ["Bentley Bentayga"]),
    ("veh-rolls-royce-phantom", "Rolls-Royce", "Phantom", ["Rolls-Royce Phantom VIII"]),
    ("veh-rolls-royce-spectre", "Rolls-Royce", "Spectre", ["Rolls-Royce Spectre"]),
    ("veh-lotus-eletre", "Lotus", "Eletre", ["Lotus Eletre"]),
    ("veh-lotus-emira", "Lotus", "Emira", ["Lotus Emira"]),
    ("veh-maserati-grecale", "Maserati", "Grecale", ["Maserati Grecale"]),
    ("veh-maserati-mc20", "Maserati", "MC20", ["Maserati MC20"]),
    ("veh-aston-martin-db12", "Aston Martin", "DB12", ["Aston Martin DB12"]),
    ("veh-aston-martin-vantage", "Aston Martin", "Vantage", ["Aston Martin Vantage (2024)"]),
    ("veh-vinfast-vf-6", "VinFast", "VF 6", ["VinFast VF 6"]),
    ("veh-vinfast-vf-7", "VinFast", "VF 7", ["VinFast VF 7"]),
    ("veh-tata-sierra", "Tata Motors", "Sierra", ["Tata Sierra"]),
    ("veh-maruti-suzuki-dzire", "Maruti Suzuki", "Dzire", ["Suzuki Dzire"]),
    ("veh-skoda-kodiaq", "Skoda", "Kodiaq", ["Škoda Kodiaq II"]),
    ("veh-volkswagen-taigun", "Volkswagen", "Taigun", ["Volkswagen Taigun"]),
]

INT_RE = re.compile(r"interior|dashboard|cockpit|cabin|innen|interieur|habitacle|steering|instrument|console|infotainment|center", re.I)

def main():
    b4i = json.loads((QA / "b4-interiors.json").read_text(encoding="utf-8")) if (QA / "b4-interiors.json").exists() else {}
    pending = [t for t in TARGETS if b4i.get(t[0], {}).get("downloadResult") != "ok"]
    print(f"=== Batch 5 Interior Deep Scan ({len(pending)} models) ===", flush=True)

    # Also grab global Wikimedia Commons "Interiors of ..." category lists if available!
    extra_pools = {}
    for bcat in ["Interiors_of_BMW_automobiles", "Interiors_of_Mercedes-Benz_automobiles", "Interiors_of_Audi_automobiles",
                 "Interiors_of_Volvo_automobiles", "Interiors_of_Porsche_automobiles", "Interiors_of_Ferrari_automobiles",
                 "Interiors_of_Lamborghini_automobiles", "Interiors_of_Rolls-Royce_automobiles", "Interiors_of_Bentley_automobiles",
                 "Interiors_of_Land_Rover_automobiles", "Interiors_of_Lexus_automobiles", "Interiors_of_Hyundai_automobiles",
                 "Interiors_of_Kia_automobiles", "Interiors_of_Tesla_automobiles", "Interiors_of_BYD_automobiles",
                 "Interiors_of_MG_automobiles", "Interiors_of_Jeep_automobiles", "Interiors_of_Lotus_automobiles",
                 "Interiors_of_Maserati_automobiles", "Interiors_of_Aston_Martin_automobiles", "Interiors_of_Suzuki_automobiles"]:
        fs, _ = cat_files(bcat, limit=50)
        if fs:
            extra_pools[bcat] = fs

    veh_files = {}
    all_titles = []
    for vid, brand, model, cats in pending:
        found = []
        for cat in cats:
            fs, ss = cat_files(cat, limit=50)
            found.extend([f for f in fs if INT_RE.search(f)])
            # Peek subcat `Interior` if present
            for s in ss:
                if INT_RE.search(s):
                    sf, _ = cat_files(s.replace("Category:", ""), limit=30)
                    found.extend(sf)
        # Also scan matching brand interior pool by model token!
        toks = [tok for tok in re.findall(r"[a-z0-9]+", model.lower()) if len(tok) >= 2 and tok not in ("lwb","ev","se","gt","rs","series","class","range","rover","door")]
        for bname, flist in extra_pools.items():
            if brand.split()[0].lower().replace("suzuki","") in bname.lower() or (brand == "Maruti Suzuki" and "suzuki" in bname.lower()):
                for fn in flist:
                    if toks and all(tok in fn.lower() for tok in toks[:1]):
                        found.append(fn)
        uniq = list(dict.fromkeys(found))[:12]
        veh_files[vid] = uniq
        all_titles.extend(uniq)

    all_titles = list(dict.fromkeys(all_titles))
    print(f"Fetching imageinfo for {len(all_titles)} interior candidate titles...", flush=True)
    meta = img_info(all_titles) if all_titles else {}

    res = {}
    ok_c = 0
    for vid, brand, model, cats in pending:
        cands = []
        for t in veh_files.get(vid, []):
            c = meta.get(t)
            if not c or c["width"] < 1200 or c["height"] < 720 or not ok_lic(c["license"]): continue
            if c["mime"] not in ("image/jpeg","image/png","image/webp") or c["size"] > 22_000_000: continue
            ar = c["width"] / max(c["height"], 1)
            if ar < 1.15 or ar > 2.2: continue
            sc = (30 if c["width"] >= 1600 and c["height"] >= 900 else 0) + (20 if re.search(r"interior|dashboard|cockpit|innen|interieur", t, re.I) else 0)
            for yr, p in [("2026",25),("2025",22),("2024",18),("2023",14)]:
                if yr in t: sc += p; break
            cands.append({**c, "score": sc})
        cands.sort(key=lambda x: x["score"], reverse=True)
        rec = {"id":vid,"brand":brand,"model":model,"seen":len(cands),"bestCandidate":None,"downloadResult":"no-candidate","savedFile":None}
        if cands:
            best = cands[0]
            rec["bestCandidate"] = best
            ext = ".png" if best["mime"]=="image/png" else ".webp" if best["mime"]=="image/webp" else ".jpg"
            dest = INT_DIR / f"{vid.replace('veh-','')}-int5{ext}"
            try:
                _, ct, data = get(best["url"], 28, 25_000_000)
                if len(data) > 35_000 and (data.startswith(b"\xff\xd8") or data.startswith(b"\x89PNG") or data.startswith(b"RIFF")):
                    dest.write_bytes(data)
                    rec["downloadResult"] = "ok"
                    rec["savedFile"] = str(dest)
                    rec["downloadedBytes"] = len(data)
                    ok_c += 1
                    print(f"  [OK INT] {brand} {model} -> {best['width']}x{best['height']} {best['license']} | {best['title'][:52]}", flush=True)
                else:
                    rec["downloadResult"] = "failed"
            except Exception as e:
                rec["downloadResult"] = "failed"
                rec["downloadError"] = str(e)
        res[vid] = rec
    (QA / "b5-interiors.json").write_text(json.dumps(res, indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"Batch 5 INTERIORS DONE: {ok_c}/{len(pending)}", flush=True)

if __name__ == "__main__":
    main()
