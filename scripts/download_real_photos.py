import json, os, re, time, urllib.parse, urllib.request

DST = r"c:\Users\Prasanna Godiyal\Desktop\ReviewAI\indian-auto-archive\public\images"
os.makedirs(DST, exist_ok=True)
HEADERS = {"User-Agent": "IndianAutoArchive/1.0 (https://github.com/indian-auto-archive; educational)"}

FILES = [
    ("tata-altroz.jpg", "File:Tata Altroz front 20230617.jpg"),
    ("tata-altroz-rear.jpg", "File:Tata Altroz rear 20230617.jpg"),
    ("tata-altroz-side.jpg", "File:Tata Altroz laterale sinistra.jpg"),
    ("tata-nexon-ev.jpg", "File:Tata Nexon EV in Hyderabad 02.jpg"),
    ("mahindra-scorpio-n.jpg", "File:2024 Mahindra Scorpio Z8L front.jpg"),
    ("mahindra-thar-roxx.jpg", "File:Mahindra Thar ROXX on rocks (cropped).jpg"),
    ("hyundai-creta.png", "File:2024 Hyundai Creta 1.5 MPi SX(O) (India) front view.png"),
    ("hyundai-i20.jpg", "File:Hyundai i20 (BC3) Facelift Auto Zuerich 2023 1X7A0968.jpg"),
    ("maruti-swift.jpg", "File:Suzuki Swift (2024) hybrid IMG 2582.jpg"),
    ("honda-city.jpg", "File:Honda City GN2 1.5 RS Platinum White Pearl - front.jpg"),
    ("vw-virtus.jpg", "File:2023 Volkswagen Virtus Topline front 20230520.jpg"),
]

titles_param = "|".join(t for _, t in FILES)
url = "https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode({
    "action": "query",
    "titles": titles_param,
    "prop": "imageinfo",
    "iiprop": "url|size|extmetadata",
    "iiurlwidth": "1280",
    "format": "json",
})

req = urllib.request.Request(url, headers=HEADERS)
with urllib.request.urlopen(req, timeout=25) as r:
    data = json.loads(r.read().decode("utf-8"))

pages = data.get("query", {}).get("pages", {})
by_title = {}
for p in pages.values():
    if "title" in p and "imageinfo" in p:
        by_title[p["title"]] = p["imageinfo"][0]

manifest = {}
for local_name, wiki_title in FILES:
    ii = by_title.get(wiki_title)
    if not ii:
        print(f"MISSING metadata: {wiki_title}")
        continue
    dl_url = ii.get("thumburl") or ii.get("url")
    ext = ii.get("extmetadata") or {}
    artist_raw = (ext.get("Artist") or {}).get("value", "Wikimedia Commons contributor")
    artist = re.sub(r"<[^>]+>", "", artist_raw).strip()
    artist = re.sub(r"\s+", " ", artist)[:120]
    lic = (ext.get("LicenseShortName") or {}).get("value", "CC BY-SA")
    commons_url = f"https://commons.wikimedia.org/wiki/{urllib.parse.quote(wiki_title.replace(' ', '_'))}"
    out_path = os.path.join(DST, local_name)
    try:
        r_img = urllib.request.Request(dl_url, headers=HEADERS)
        with urllib.request.urlopen(r_img, timeout=30) as resp:
            raw = resp.read()
        with open(out_path, "wb") as f:
            f.write(raw)
        manifest[local_name] = {
            "title": wiki_title,
            "author": artist,
            "license": lic,
            "commonsUrl": commons_url,
            "originalUrl": ii.get("url"),
            "bytes": len(raw),
        }
        print(f"OK {local_name} ({len(raw):,} bytes) [{lic}] by {artist}")
    except Exception as e:
        print(f"ERR {local_name}: {e}")
    time.sleep(2.0)

with open(os.path.join(DST, "ATTRIBUTION.json"), "w", encoding="utf-8") as f:
    json.dump(manifest, f, indent=2, ensure_ascii=False)
print(f"\nSaved {len(manifest)}/{len(FILES)} real photographs.")
