"""Collect candidates from manufacturer pages found in India model searches."""
import concurrent.futures
import importlib.util
import json
import pathlib
import re
import urllib.parse
import urllib.request

spec = importlib.util.spec_from_file_location("official", "scripts/discover-official-images.py")
official = importlib.util.module_from_spec(spec)
spec.loader.exec_module(official)
root = pathlib.Path(".qa/official-v3")
root.mkdir(parents=True, exist_ok=True)
cars = json.loads(pathlib.Path(".qa/official-page-search.json").read_text(encoding="utf-8-sig"))

def collect(car):
    url = car["url"]
    p = official.fetch_page(url)
    candidates = []
    for image in p.images:
        src = urllib.parse.urljoin(url, image["url"])
        label = (image["alt"] + " " + src).lower()
        if not src.startswith("https://"):
            continue
        if re.search(r"logo|icon|interior|wheel|seat|head.?lamp|tail.?lamp|dashboard|brochure|sprite|banner|facebook|doubleclick|grille|grill|bumper|mirror|fog.?lamp|skid.?plate|hood|antenna|tyre|tire|roof|light.?bar|turn.?signal", label):
            continue
        if not re.search(r"\.(jpg|jpeg|png|webp)(\?|$)", src):
            continue
        if official.norm(car["slug"]) not in official.norm(label):
            continue
        score = 0
        for term, points in [("thumbnail",15),("front view",8),("exterior",5),("front",4),("car",2),("hero",3)]:
            if term in label: score += points
        candidates.append((score, src, image["alt"]))
    for _, src, alt in sorted(candidates, reverse=True)[:3]:
        try:
            req = urllib.request.Request(src, headers={"User-Agent":"Mozilla/5.0", "Referer":url})
            with urllib.request.urlopen(req, timeout=15) as response:
                data = response.read()
                if not response.headers.get("Content-Type", "").startswith("image/") or len(data) < 12000:
                    continue
            file = car["id"] + ".original"
            (root / file).write_bytes(data)
            return {**car, "file":file, "imageUrl":src, "sourcePage":url, "alt":alt}
        except Exception:
            pass
    return None

results = []
with concurrent.futures.ThreadPoolExecutor(max_workers=14) as pool:
    for task in concurrent.futures.as_completed([pool.submit(collect, car) for car in cars]):
        result = task.result()
        if result:
            results.append(result)
            (root / "candidates.json").write_text(json.dumps(results, indent=2, ensure_ascii=False), encoding="utf-8")
            print("Found", result["name"], flush=True)
print("Candidates", len(results), "of", len(cars))
