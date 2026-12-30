import json, os, re, time, urllib.parse, urllib.request

DST = r"c:\Users\Prasanna Godiyal\Desktop\ReviewAI\indian-auto-archive\public\images"
os.makedirs(DST, exist_ok=True)
HEADERS = {"User-Agent": "IndianAutoArchive/1.0 (https://github.com/indian-auto-archive; educational)"}

BATCH = [
    ("tata-curvv-ev.jpg", "File:Tata Curvv.EV.jpg"),
    ("mahindra-xuv700.jpg", "File:2023 Mahindra XUV700 AX7L front.jpg"),
    ("mahindra-xuv-3xo.jpg", "File:2025 Mahindra XUV 3XO AX7L front.jpg"),
    ("mahindra-be6.jpg", "File:Mahindra BE6 pic 1 (cropped).jpg"),
    ("mahindra-xev-9e.jpg", "File:Mahindra XEV 9E.jpg"),
    ("maruti-fronx.jpg", "File:Suzuki Fronx (front).jpg"),
    ("maruti-jimny.jpg", "File:Suzuki Jimny 1.5 GLX 5-Door 2024 (1).jpg"),
    ("kia-seltos.jpg", "File:Kia Seltos 2024 2.jpg"),
    ("kia-ev9.jpg", "File:Kia EV9 1X7A2472.jpg"),
    ("toyota-hycross.jpg", "File:Toyota Zenix 2.0 V 2023 (1).jpg"),
    ("toyota-fortuner.jpg", "File:Toyota Fortuner Full (cropped).jpg"),
    ("toyota-camry.jpg", "File:2025 Toyota Camry HEV.jpg"),
    ("honda-elevate.jpg", "File:2023 Honda Elevate VX (India) front view.jpg"),
    ("skoda-slavia.jpg", "File:Skoda Slavia Side view.jpg"),
    ("vw-taigun.jpg", "File:Volkswagen Taigun front 20230528.jpg"),
    ("renault-kiger.jpg", "File:Renault Kiger front 20230602.jpg"),
    ("nissan-magnite.jpg", "File:Nissan Magnite 2025 1.0 Exclusive at WTC Montevideo - 04.jpg"),
    ("mg-cyberster.jpg", "File:MG Cyberster IAA 2023 1X7A0183.jpg"),
    ("citroen-basalt.jpg", "File:Citroen Basalt Turbo 200 Shine 2025.jpg"),
    ("jeep-wrangler.jpg", "File:Jeep Wrangler JL - 01.jpg"),
    ("bmw-m2.jpg", "File:BMW M2 (G87) IMG 5400.jpg"),
    ("mercedes-e-class.jpg", "File:Mercedes-Benz W214 1X7A1841.jpg"),
    ("audi-rs-q8.jpg", "File:Audi RSQ8 Facelift IMG 3647.jpg"),
    ("volvo-ex30.jpg", "File:Volvo EX30 Plus – f 08032025.jpg"),
    ("porsche-911.jpg", "File:Porsche 911 992 GT3 Rear.jpg"),
    ("lexus-lm.jpg", "File:Lexus LM 350h (AAWH10) Auto Zuerich 2023 1X7A1400.jpg"),
    ("mini-cooper-se.jpg", "File:MINI J01 Cooper SE Favoured Blazing Blue (3).jpg"),
    ("defender-110.jpg", "File:Land Rover Defender 110 L663 black (2).jpg"),
]

# Batch metadata lookup (max 50 titles per Wikimedia API request)
titles_param = "|".join(t for _, t in BATCH)
url = "https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode({
    "action": "query",
    "titles": titles_param,
    "prop": "imageinfo",
    "iiprop": "url|size|extmetadata",
    "iiurlwidth": "1200",
    "format": "json",
})
req = urllib.request.Request(url, headers=HEADERS)
data = json.loads(urllib.request.urlopen(req, timeout=30).read().decode("utf-8"))

by_title = {}
for p in data.get("query", {}).get("pages", {}).values():
    if "title" in p and "imageinfo" in p:
        by_title[p["title"]] = p["imageinfo"][0]

# Normalize filename lookups
manifest_path = os.path.join(DST, "ATTRIBUTION.json")
manifest = json.load(open(manifest_path, "r", encoding="utf-8")) if os.path.exists(manifest_path) else {}

ok = 0
for local_name, wiki_title in BATCH:
    norm_title = wiki_title.replace("_", " ")
    ii = by_title.get(wiki_title) or by_title.get(norm_title)
    if not ii:
        print(f"MISSING meta: {wiki_title}")
        continue
    dl_url = ii.get("thumburl") or ii.get("url")
    ext = ii.get("extmetadata") or {}
    artist = re.sub(r"<[^>]+>", "", (ext.get("Artist") or {}).get("value", "Wikimedia Commons contributor"))
    artist = re.sub(r"\s+", " ", artist).strip()[:120]
    lic = (ext.get("LicenseShortName") or {}).get("value", "CC BY-SA")
    commons_url = f"https://commons.wikimedia.org/wiki/{urllib.parse.quote(wiki_title.replace(' ', '_'))}"
    out_path = os.path.join(DST, local_name)
    try:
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
        ok += 1
        print(f"OK {local_name} ({len(raw):,} bytes) [{lic}] by {artist}")
    except Exception as e:
        print(f"ERR {local_name}: {e}")
    time.sleep(1.3)

with open(manifest_path, "w", encoding="utf-8") as f:
    json.dump(manifest, f, indent=2, ensure_ascii=False)
print(f"\nDownloaded {ok}/{len(BATCH)} expansion photos. Total tracked in ATTRIBUTION.json: {len(manifest)}")
