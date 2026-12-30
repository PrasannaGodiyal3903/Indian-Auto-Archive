"""Find model-specific image URLs embedded in manufacturer page markup."""
from pathlib import Path
from urllib.parse import urljoin, urlparse
import concurrent.futures
import json
import re
import subprocess

root = Path(".qa/embedded-review")
root.mkdir(exist_ok=True)
catalog = json.loads(Path(".qa/catalog-official-input.json").read_text(encoding="utf-8-sig"))
official = json.loads(Path("src/data/official-images.json").read_text(encoding="utf8"))
quality = json.loads(Path("src/data/image-quality.json").read_text(encoding="utf8"))
pages = {c["id"]:c.get("url") for c in json.loads(Path(".qa/official-page-search.json").read_text(encoding="utf-8-sig"))}
for c in catalog:
    source = official.get(c["id"], {}).get("sourcePage", "")
    if source and ".pdf" not in source.lower(): pages[c["id"]] = source
cars = [c for c in catalog if pages.get(c["id"]) and
        not quality.get(official.get(c["id"], {}).get("file"), {}).get("displayEligible")]
def norm(s): return re.sub(r"[^a-z0-9]", "", s.lower())
def fetch(url, referer=None):
    cmd = ["curl.exe", "-sS", "-L", "--fail", "--max-time", "16", "--max-filesize", "12000000", "-A", "Mozilla/5.0"]
    if referer: cmd += ["-e", referer]
    p = subprocess.run(cmd + [url], capture_output=True, timeout=20)
    return p.stdout if p.returncode == 0 else b""
def collect(c):
    try:
        page = pages[c["id"]]
        if ".pdf" in page.lower(): return []
        html = fetch(page).decode("utf8", "replace").replace("\\/", "/")
        urls = re.findall(r'https?://[^\s"\'<>]+?\.(?:jpg|jpeg|png|webp)(?:\?[^\s"\'<>]*)?|/app/site/[^\s"\'<>]+?\.(?:jpg|jpeg|png|webp)', html, re.I)
        candidates = []
        for raw in set(urls):
            url = urljoin(page, raw)
            label = url.lower()
            if norm(c["slug"]) not in norm(label): continue
            if re.search(r"mobile|thumb|logo|icon|interior|dashboard|seat|wheel|accessor|sprite|int-|intimage|\.svg", label): continue
            score = sum(n for word,n in [("gal-ext", 9), ("ext-desk", 8), ("front", 7), ("hero", 6), ("banner-desk", 5), ("desktop", 3), ("exterior", 3)] if word in label)
            if score: candidates.append((score,url))
        results = []
        for _, url in sorted(candidates, reverse=True)[:3]:
            data = fetch(url, page)
            if len(data) < 30000 or not (data.startswith(b"\xff\xd8") or data.startswith(b"\x89PNG") or data.startswith(b"RIFF")): continue
            file = c["id"] + "-" + str(len(results)) + ".image"
            (root / file).write_bytes(data)
            results.append({**c, "file":file, "imageUrl":url, "url":page})
        return results
    except Exception:
        return []
results = []
with concurrent.futures.ThreadPoolExecutor(max_workers=12) as pool:
    for batch in pool.map(collect, cars):
        results.extend(batch)
        (root / "metadata.json").write_text(json.dumps(results, indent=2), encoding="utf8")
print("Collected", len(results), "embedded candidates from", len(cars), "models")
