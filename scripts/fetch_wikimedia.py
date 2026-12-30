import json, os, time, urllib.parse, urllib.request

DST = r"c:\Users\Prasanna Godiyal\Desktop\ReviewAI\indian-auto-archive\public\images"
os.makedirs(DST, exist_ok=True)
HEADERS = {"User-Agent": "IndianAutoArchive/1.0 (educational automotive archive; local dev)"}

# Strictly real-world Wikimedia Commons searches for currently sold Indian cars
TARGETS = [
    ("tata-altroz.jpg", ["Tata Altroz 2025", "Tata Altroz front 20230617", "Tata Altroz"]),
    ("tata-altroz-rear.jpg", ["Tata Altroz rear 20230617", "Tata Altroz rear"]),
    ("tata-altroz-side.jpg", ["Tata Altroz laterale sinistra", "Tata Altroz side"]),
    ("tata-nexon-ev.jpg", ["Tata Nexon EV 2024", "Tata Nexon EV 2023", "Tata Nexon EV"]),
    ("mahindra-scorpio-n.jpg", ["Mahindra Scorpio-N", "Mahindra Scorpio N"]),
    ("mahindra-thar-roxx.jpg", ["Mahindra Thar Roxx", "Mahindra Thar 2024"]),
    ("hyundai-creta.jpg", ["Hyundai Creta SU2 2024", "Hyundai Creta 2024", "Hyundai Creta facelift"]),
    ("hyundai-i20.jpg", ["Hyundai i20 BC3 2024", "Hyundai i20 2024", "Hyundai i20 BC3"]),
    ("maruti-swift.jpg", ["Suzuki Swift 2024 front", "Maruti Suzuki Swift 2024", "Suzuki Swift 2024"]),
    ("honda-city.jpg", ["Honda City GN2 facelift", "Honda City 2023", "Honda City GN2"]),
    ("vw-virtus.jpg", ["Volkswagen Virtus GT", "Volkswagen Virtus India", "Volkswagen Virtus"]),
]

def api_get(params):
    url = "https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode(params)
    req = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=20) as resp:
        return json.loads(resp.read().decode("utf-8"))

def search_best_image(queries):
    for q in queries:
        data = api_get({
            "action": "query",
            "generator": "search",
            "gsrsearch": f"filetype:bitmap {q}",
            "gsrnamespace": "6",
            "gsrlimit": "8",
            "prop": "imageinfo",
            "iiprop": "url|size|mime|extmetadata",
            "iiurlwidth": "1280",
            "format": "json",
        })
        pages = list((data.get("query") or {}).get("pages", {}).values())
        candidates = []
        for p in pages:
            title = p.get("title", "")
            tl = title.lower()
            if any(bad in tl for bad in ["logo", "icon", "diagram", "interior", "map", "chart", "stamp", "badge", "svg", "gif"]):
                continue
            ii = (p.get("imageinfo") or [{}])[0]
            mime = ii.get("mime", "")
            if mime not in ("image/jpeg", "image/png", "image/webp"):
                continue
            w = ii.get("width", 0)
            h = ii.get("height", 0)
            if w < 800 or h < 450:
                continue
            ratio = w / max(h, 1)
            if ratio < 1.15 or ratio > 2.3:
                continue
            url = ii.get("thumburl") or ii.get("url")
            ext = ii.get("extmetadata") or {}
            artist = (ext.get("Artist") or {}).get("value", "Wikimedia Commons contributor")
            lic = (ext.get("LicenseShortName") or {}).get("value", "CC BY-SA")
            candidates.append((abs(ratio - 1.6), url, title, artist, lic, p.get("pageid"), w, h))
        if candidates:
            candidates.sort(key=lambda x: x[0])
            best = candidates[0]
            return best
    return None

manifest = {}
for filename, queries in TARGETS:
    print(f"Searching {filename}...")
    try:
        hit = search_best_image(queries)
        if not hit:
            print(f"  NO MATCH for {filename}")
            continue
        _, img_url, title, artist, lic, pageid, w, h = hit
        req = urllib.request.Request(img_url, headers=HEADERS)
        with urllib.request.urlopen(req, timeout=25) as r:
            raw = r.read()
        out_path = os.path.join(DST, filename)
        with open(out_path, "wb") as f:
            f.write(raw)
        # strip HTML tags from artist
        import re
        clean_artist = re.sub(r"<[^>]+>", "", artist).strip()
        manifest[filename] = {
            "title": title,
            "author": clean_artist[:100],
            "license": lic,
            "commonsUrl": f"https://commons.wikimedia.org/wiki/{urllib.parse.quote(title.replace(' ', '_'))}",
            "bytes": len(raw),
            "dimensions": f"{w}x{h}",
        }
        print(f"  OK {filename} ({len(raw)} bytes) <- {title} [{lic}]")
        time.sleep(1.0)
    except Exception as e:
        print(f"  ERR {filename}: {e}")

with open(os.path.join(DST, "ATTRIBUTION.json"), "w", encoding="utf-8") as f:
    json.dump(manifest, f, indent=2, ensure_ascii=False)
print(f"\nDownloaded {len(manifest)}/{len(TARGETS)} real Wikimedia Commons photographs.")
