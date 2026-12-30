"""Collect manufacturer website image candidates for visual review."""
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urljoin, urlparse
import concurrent.futures
import json
import re
import subprocess

class Images(HTMLParser):
    def __init__(self):
        super().__init__()
        self.items = []
    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == "img":
            for key in ("src", "data-src", "data-original"):
                if a.get(key): self.items.append((a[key], a.get("alt", "")))
            for key in ("srcset", "data-srcset"):
                for part in (a.get(key) or "").split(","):
                    if part.strip(): self.items.append((part.strip().split()[0], a.get("alt", "")))
        if tag == "meta" and a.get("property") == "og:image" and a.get("content"):
            self.items.append((a["content"], ""))

def fetch(url, referer=None):
    args = ["curl.exe", "-sS", "-L", "--fail", "--max-time", "18", "--max-filesize", "12000000", "-A", "Mozilla/5.0"]
    if referer: args += ["-e", referer]
    result = subprocess.run(args + [url], capture_output=True, timeout=22)
    return result.stdout if result.returncode == 0 else b""

def norm(s): return re.sub(r"[^a-z0-9]", "", s.lower())
root = Path(".qa/website-review")
root.mkdir(exist_ok=True)
cars = json.loads(Path(".qa/official-page-search.json").read_text(encoding="utf-8-sig"))
official = json.loads(Path("src/data/official-images.json").read_text(encoding="utf8"))
quality = json.loads(Path("src/data/image-quality.json").read_text(encoding="utf8"))
cars = [c for c in cars if not quality.get(official.get(c["id"], {}).get("file"), {}).get("displayEligible")]

def collect(car):
    try:
        page = fetch(car["url"]).decode("utf8", "replace")
        parser = Images()
        parser.feed(page)
        candidates = []
        for raw, alt in parser.items:
            url = urljoin(car["url"], raw)
            label = (url + " " + alt).lower()
            if urlparse(url).scheme != "https" or not re.search(r"\.(jpg|jpeg|png|webp)(\?|$)", url, re.I): continue
            if norm(car["slug"]) not in norm(label): continue
            if re.search(r"thumbnail|logo|icon|interior|dashboard|wheel|seat|headlamp|taillamp|grille|bumper|sprite|accessor", label): continue
            score = sum(n for word, n in [("hero", 5), ("exterior", 4), ("front", 4), ("desktop", 3), ("gallery", 2)] if word in label)
            candidates.append((score, url, alt))
        results, used = [], set()
        for _, url, alt in sorted(candidates, reverse=True):
            if url in used: continue
            used.add(url)
            data = fetch(url, car["url"])
            if len(data) < 30000 or not (data.startswith(b"\xff\xd8") or data.startswith(b"\x89PNG") or data.startswith(b"RIFF")): continue
            file = car["id"] + "-" + str(len(results)) + ".image"
            (root / file).write_bytes(data)
            results.append({**car, "file": file, "imageUrl": url, "alt": alt})
            if len(results) == 3: break
        return results
    except Exception:
        return []

results = []
with concurrent.futures.ThreadPoolExecutor(max_workers=12) as pool:
    for batch in pool.map(collect, cars):
        results.extend(batch)
        (root / "metadata.json").write_text(json.dumps(results, indent=2), encoding="utf8")
print("Collected", len(results), "website candidates from", len(cars), "models")
