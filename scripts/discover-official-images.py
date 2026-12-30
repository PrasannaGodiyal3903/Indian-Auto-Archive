"""Find model-specific image candidates on manufacturer India pages for review."""
from html.parser import HTMLParser
import json
import pathlib
import re
import urllib.parse
import urllib.request
import concurrent.futures

class Page(HTMLParser):
    def __init__(self):
        super().__init__()
        self.images = []
        self.links = []
    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == "img":
            url = a.get("data-src") or a.get("src") or a.get("data-original")
            if url:
                self.images.append({"url": url, "alt": a.get("alt", "")})
        if tag == "meta" and a.get("property") == "og:image" and a.get("content"):
            self.images.append({"url": a["content"], "alt": "Open Graph image"})
        if tag == "a" and a.get("href"):
            self.links.append(a["href"])

def page(url):
    req = urllib.request.Request(url, headers={"User-Agent":"Mozilla/5.0"})
    with urllib.request.urlopen(req, timeout=12) as response:
        raw = response.read().decode("utf-8", "replace")
    p = Page()
    p.feed(raw)
    return p

HOMES = {
    "hyundai":"https://www.hyundai.com/in/en/find-a-car",
    "kia":"https://www.kia.com/in/our-vehicles.html",
    "maruti-suzuki":"https://www.marutisuzuki.com/arena",
    "tata":"https://cars.tatamotors.com/",
    "mahindra":"https://auto.mahindra.com/suv",
    "byd":"https://www.bydautoindia.com/",
    "honda":"https://www.hondacarindia.com/",
    "volkswagen":"https://www.volkswagen.co.in/en/models.html",
    "toyota":"https://www.toyotabharat.com/",
    "nissan":"https://www.nissan.in/vehicles/new.html",
    "skoda":"https://www.skoda-auto.co.in/models/range",
    "renault":"https://www.renault.co.in/",
    "citroen":"https://www.citroen.in/citroen-range.html",
    "mg-motor":"https://www.mgmotor.co.in/",
    "jeep":"https://www.jeep-india.com/",
    "porsche":"https://www.porsche.com/india/",
    "bmw":"https://www.bmw.in/en/all-models.html",
    "mercedes-benz":"https://www.mercedes-benz.co.in/passengercars/models.html",
    "audi":"https://www.audi.in/",
    "volvo":"https://www.volvocars.com/in/",
    "lexus":"https://www.lexusindia.co.in/",
    "mini":"https://www.mini.in/",
    "land-rover":"https://www.landrover.in/",
    "isuzu":"https://www.isuzu.in/",
    "force-motors":"https://www.forcemotors.com/",
}
TEMPLATES = {
    "hyundai":["https://www.hyundai.com/in/en/find-a-car/{slug}/exterior"],
    "kia":["https://www.kia.com/in/our-vehicles/{slug}/showroom.html"],
    "maruti-suzuki":["https://www.marutisuzuki.com/arena/{slug}","https://www.marutisuzuki.com/nexa/{slug}"],
    "skoda":["https://www.skoda-auto.co.in/models/{slug}/{slug}/"],
    "renault":["https://www.renault.co.in/cars/{slug}.html"],
    "nissan":["https://www.nissan.in/vehicles/new/{slug}.html"],
    "volkswagen":["https://www.volkswagen.co.in/en/models/{slug}.html"],
    "mg-motor":["https://www.mgmotor.co.in/vehicles/{slug}"],
}
def norm(s):
    return re.sub(r"[^a-z0-9]", "", s.lower())
def fetch_page(url):
    try:
        return page(url)
    except Exception:
        return Page()

def collect(vehicle):
    brand, slug = vehicle["brand"], vehicle["slug"]
    home = HOMES.get(brand)
    if not home:
        return None
    urls = [t.format(slug=slug) for t in TEMPLATES.get(brand, [])]
    if vehicle.get("src", "").startswith(home.split("/")[0] + "//"):
        urls.append(vehicle["src"])
    if home in homes:
        for link in homes[home].links:
            absolute = urllib.parse.urljoin(home, link)
            if norm(slug) in norm(urllib.parse.urlparse(absolute).path) and absolute.startswith("https://"):
                urls.append(absolute)
    urls.append(home)
    candidates = []
    for url in dict.fromkeys(urls):
        p = homes[home] if url == home and home in homes else fetch_page(url)
        for image in p.images:
            src = urllib.parse.urljoin(url, image["url"])
            label = (image["alt"] + " " + src).lower()
            if not src.startswith("https://") or not re.search(r"\.(jpg|jpeg|png|webp)(\?|$)", src, re.I):
                continue
            if re.search(r"logo|icon|interior|wheel|seat|head.?lamp|tail.?lamp|dashboard|brochure|sprite|banner|facebook|doubleclick|grille|grill|bumper|mirror|fog.?lamp|skid.?plate|hood|antenna|dr[l]|tyre|tire|roof|light.?bar|turn.?signal", label):
                continue
            if norm(slug) not in norm(label):
                continue
            score = 2
            if "front" in label: score += 5
            if "exterior" in label: score += 3
            if "thumbnail" in label: score += 15
            if "car" in image["alt"].lower(): score += 3
            if "front view" in image["alt"].lower(): score += 6
            if "highlights" in label or "hero" in label: score += 2
            if "n-line" not in slug and "n line" in label: score -= 8
            candidates.append((score, src, url, image["alt"]))
        if candidates and max(c[0] for c in candidates) >= 7:
            break
    if not candidates:
        return None
    _, src, source, alt = max(candidates)
    try:
        req = urllib.request.Request(src, headers={"User-Agent":"Mozilla/5.0", "Referer":source})
        with urllib.request.urlopen(req, timeout=15) as response:
            data = response.read()
            if not response.headers.get("Content-Type", "").startswith("image/") or len(data) < 12000:
                return None
        filename = vehicle["id"] + ".original"
        (OUT / filename).write_bytes(data)
        return {**vehicle, "file":filename, "imageUrl":src, "sourcePage":source, "alt":alt}
    except Exception:
        return None

if __name__ == "__main__":
    OUT = pathlib.Path(".qa/official-v2")
    OUT.mkdir(parents=True, exist_ok=True)
    vehicles = json.loads(pathlib.Path(".qa/catalog-official-input.json").read_text(encoding="utf-8-sig"))
    with concurrent.futures.ThreadPoolExecutor(max_workers=14) as pool:
        home_list = list(dict.fromkeys(HOMES.values()))
        homes = dict(zip(home_list, pool.map(fetch_page, home_list)))
        results = []
        for r in pool.map(collect, vehicles):
            if r:
                results.append(r)
                (OUT / "candidates.json").write_text(json.dumps(results, indent=2, ensure_ascii=False), encoding="utf-8")
                print("Found", r["name"], flush=True)
    (OUT / "candidates.json").write_text(json.dumps(results, indent=2, ensure_ascii=False), encoding="utf-8")
    print("Official image candidates", len(results), "of", len(vehicles))
