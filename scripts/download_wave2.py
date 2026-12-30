import json, os, re, time, urllib.parse, urllib.request

DST = r"c:\Users\Prasanna Godiyal\Desktop\ReviewAI\indian-auto-archive\public\images"
os.makedirs(DST, exist_ok=True)
HEADERS = {"User-Agent": "IndianAutoArchive/1.0 (https://github.com/indian-auto-archive; educational)"}

# Exact Wikimedia Commons filenames verified from search OR exact Category queries
EXACT_FILES = [
    ("tata-punch-ev.jpg", "File:Tata punch.ev.jpg"),
    ("tata-nexon.jpg", "File:2023 Tata Nexon XZA+ front view.jpg"),
    ("maruti-baleno.jpg", "File:2022 Maruti Suzuki Baleno Alpha (India) front view.jpg"),
    ("maruti-grand-vitara.jpg", "File:2022 Maruti Suzuki Grand Vitara Zeta Smart Hybrid (India) front view.jpg"),
    ("maruti-e-vitara.jpg", "File:2025 Suzuki e Vitara front view.jpg"),
]

# Category lookups (1 lightweight API call per category -> picks best clean landscape photo)
CATEGORIES = [
    ("hyundai-ioniq5.jpg", "Category:Hyundai Ioniq 5", ["ioniq 5"]),
    ("hyundai-verna.jpg", "Category:Hyundai Verna (BN7)", ["verna"]),
    ("hyundai-venue.jpg", "Category:Hyundai Venue", ["venue"]),
    ("hyundai-tucson.jpg", "Category:Hyundai Tucson (NX4)", ["tucson"]),
    ("kia-ev6.jpg", "Category:Kia EV6", ["ev6"]),
    ("kia-carens.jpg", "Category:Kia Carens (KY)", ["carens"]),
    ("kia-sonet.jpg", "Category:Kia Sonet", ["sonet"]),
    ("toyota-vellfire.jpg", "Category:Toyota Vellfire (AH40)", ["vellfire"]),
    ("toyota-lc300.jpg", "Category:Toyota Land Cruiser (J300)", ["land cruiser"]),
    ("skoda-kushaq.jpg", "Category:Škoda Kushaq", ["kushaq"]),
    ("skoda-kodiaq.jpg", "Category:Škoda Kodiaq II", ["kodiaq"]),
    ("renault-triber.jpg", "Category:Renault Triber", ["triber"]),
    ("mg-comet-ev.jpg", "Category:MG Comet EV", ["comet"]),
    ("mg-zs-ev.jpg", "Category:MG ZS EV", ["zs ev"]),
    ("byd-atto3.jpg", "Category:BYD Atto 3", ["atto 3"]),
    ("byd-sealion7.jpg", "Category:BYD Sealion 7", ["sealion"]),
    ("jeep-compass.jpg", "Category:Jeep Compass (MP)", ["compass"]),
    ("jeep-grand-cherokee.jpg", "Category:Jeep Grand Cherokee (WL)", ["cherokee"]),
    ("force-gurkha.jpg", "Category:Force Gurkha", ["gurkha"]),
    ("isuzu-dmax-rt.jpg", "Category:Isuzu D-Max (second generation)", ["v-cross", "d-max"]),
    ("bmw-x5.jpg", "Category:BMW G05", ["x5"]),
    ("bmw-i7.jpg", "Category:BMW i7", ["i7"]),
    ("mercedes-g63.jpg", "Category:Mercedes-AMG G 63 (W465)", ["g 63", "g63"]),
    ("mercedes-sclass.jpg", "Category:Mercedes-Benz W223", ["s-class", "w223", "s 500"]),
    ("audi-q8.jpg", "Category:Audi Q8 (facelift)", ["q8"]),
    ("volvo-xc60.jpg", "Category:Volvo XC60 II", ["xc60"]),
    ("volvo-ex90.jpg", "Category:Volvo EX90", ["ex90"]),
    ("porsche-taycan.jpg", "Category:Porsche Taycan (facelift)", ["taycan"]),
    ("porsche-macan-ev.jpg", "Category:Porsche Macan (Type XAB)", ["macan"]),
    ("lexus-rx.jpg", "Category:Lexus RX (AL30)", ["rx"]),
    ("mini-countryman.jpg", "Category:MINI U25 Countryman", ["countryman"]),
    ("range-rover.jpg", "Category:Range Rover (L460)", ["range rover"]),
    ("range-rover-sport.jpg", "Category:Range Rover Sport (L461)", ["sport"]),
    ("mahindra-thar-3door.jpg", "Category:Mahindra Thar (second generation)", ["thar"]),
]

def api_get(params):
    url = "https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode(params)
    req = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=25) as r:
        return json.loads(r.read().decode("utf-8"))

manifest_path = os.path.join(DST, "ATTRIBUTION.json")
manifest = json.load(open(manifest_path, "r", encoding="utf-8")) if os.path.exists(manifest_path) else {}

def save_from_ii(local_name, wiki_title, ii):
    dl_url = ii.get("thumburl") or ii.get("url")
    ext = ii.get("extmetadata") or {}
    artist = re.sub(r"<[^>]+>", "", (ext.get("Artist") or {}).get("value", "Wikimedia Commons contributor"))
    artist = re.sub(r"\s+", " ", artist).strip()[:120]
    lic = (ext.get("LicenseShortName") or {}).get("value", "CC BY-SA")
    commons_url = f"https://commons.wikimedia.org/wiki/{urllib.parse.quote(wiki_title.replace(' ', '_'))}"
    out_path = os.path.join(DST, local_name)
    raw = urllib.request.urlopen(urllib.request.Request(dl_url, headers=HEADERS), timeout=30).read()
    with open(out_path, "wb") as f:
        f.write(raw)
    manifest[local_name] = {
        "title": wiki_title,
        "author": artist,
        "license": lic,
        "commonsUrl": commons_url,
        "bytes": len(raw),
    }
    print(f"OK {local_name} ({len(raw):,} B) [{lic}] <- {wiki_title}")

# 1. Batch download exact verified titles
titles_param = "|".join(t for _, t in EXACT_FILES)
data = api_get({
    "action": "query",
    "titles": titles_param,
    "prop": "imageinfo",
    "iiprop": "url|size|extmetadata",
    "iiurlwidth": "1200",
    "format": "json",
})
by_title = {p["title"]: p["imageinfo"][0] for p in data.get("query", {}).get("pages", {}).values() if "title" in p and "imageinfo" in p}
ok = 0
for local_name, wiki_title in EXACT_FILES:
    ii = by_title.get(wiki_title) or by_title.get(wiki_title.replace("_", " "))
    if not ii:
        print(f"MISS exact: {wiki_title}")
        continue
    try:
        save_from_ii(local_name, wiki_title, ii)
        ok += 1
    except Exception as e:
        print(f"ERR {local_name}: {e}")
    time.sleep(1.0)

# 2. Category lookups with polite pacing
for local_name, cat, hints in CATEGORIES:
    if os.path.exists(os.path.join(DST, local_name)):
        continue
    try:
        d = api_get({
            "action": "query",
            "generator": "categorymembers",
            "gcmtitle": cat,
            "gcmtype": "file",
            "gcmlimit": "18",
            "prop": "imageinfo",
            "iiprop": "url|size|mime|extmetadata",
            "iiurlwidth": "1200",
            "format": "json",
        })
        pages = list((d.get("query") or {}).get("pages", {}).values())
        best = None
        for p in pages:
            title = p.get("title", "")
            tl = title.lower()
            if any(b in tl for b in ["interior", "logo", "diagram", "rear", "back", "engine", "wheel", "badge", "crash", "police", "taxi", "wreck", "camo"]):
                continue
            ii = (p.get("imageinfo") or [{}])[0]
            if ii.get("mime") not in ("image/jpeg", "image/png"):
                continue
            w, h = ii.get("width", 0), ii.get("height", 0)
            if w < 800 or h < 450:
                continue
            ratio = w / max(h, 1)
            if ratio < 1.2 or ratio > 2.2:
                continue
            score = abs(ratio - 1.55)
            if "front" in tl or "1x7a" in tl or "img_" in tl:
                score -= 0.4
            if any(ht in tl for ht in hints):
                score -= 0.2
            if best is None or score < best[0]:
                best = (score, title, ii)
        if best:
            save_from_ii(local_name, best[1], best[2])
            ok += 1
        else:
            print(f"MISS cat: {local_name} ({cat})")
    except Exception as e:
        print(f"ERR {local_name}: {e}")
    time.sleep(1.6)

with open(manifest_path, "w", encoding="utf-8") as f:
    json.dump(manifest, f, indent=2, ensure_ascii=False)
print(f"\nWave downloaded {ok} new photos. Total tracked in ATTRIBUTION.json: {len(manifest)}")
