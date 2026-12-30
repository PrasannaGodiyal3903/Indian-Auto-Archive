"""Collect Commons gallery candidates for visual review. Never approves images."""
import concurrent.futures
import hashlib
import html
import json
import pathlib
import re
import urllib.parse
import urllib.request

ROOT = pathlib.Path(".qa/commons")
ROOT.mkdir(parents=True, exist_ok=True)
HEADERS = {"User-Agent": "IndianAutoArchive/1.0 (vehicle photo research)"}

def fetch(url):
    with urllib.request.urlopen(urllib.request.Request(url, headers=HEADERS), timeout=35) as response:
        return response.read()

def discover(vehicle):
    name = vehicle["manufacturerName"] + " " + vehicle["name"]
    aliases = [name]
    brand = vehicle["manufacturerName"]
    model = vehicle["name"]
    if brand == "Maruti Suzuki":
        aliases += ["Maruti " + model, "Suzuki " + model]
    if brand == "MG Motor":
        aliases += ["MG " + model]
    if brand == "Force Motors":
        aliases += ["Force " + model]
    if brand == "Land Rover":
        aliases += [model]
    normalize = lambda x: x.replace("Š", "S").replace("ë", "e").replace(" ", "_")
    category = urllib.parse.quote(normalize(name), safe="")
    try:
        files = []
        visited = set()
        def collect(cat, follow):
            if cat in visited:
                return
            visited.add(cat)
            try:
                page = fetch("https://commons.wikimedia.org/wiki/Category:" + urllib.parse.quote(cat, safe="_()")).decode("utf-8")
            except Exception:
                return
            gallery = re.findall(r'<li[^>]*class="[^"]*gallerybox[^"]*".*?</li>', page, re.S)
            for entry in gallery:
                match = re.search(r'href="(/wiki/File:[^"]+)"', entry)
                if match:
                    files.append(urllib.parse.unquote(html.unescape(match.group(1).split("/wiki/File:", 1)[1])))
            if follow:
                subcats = re.findall(r'href="/wiki/Category:([^"]+)"', page)
                subcats = [urllib.parse.unquote(html.unescape(c)) for c in subcats]
                relevant = [c for c in subcats if re.search(r'\b202[3-6]\b', c)
                    and any(normalize(a).lower() in c.lower() for a in aliases)]
                for sub in sorted(set(relevant), reverse=True)[:3]:
                    collect(sub, False)
        for alias in aliases:
            collect(normalize(alias), True)
        result = {"id": vehicle["id"], "name": name, "category": category, "files": list(dict.fromkeys(files))}
    except Exception as exc:
        result = {"id": vehicle["id"], "name": name, "category": category, "files": [], "error": str(exc)}
    return result

if __name__ == "__main__":
    import subprocess
    raw = subprocess.check_output(["node", "-e", "require('./scripts/load-catalog.cjs');console.log(JSON.stringify(require('./src/data/vehicles.ts').VEHICLES.map(({id,manufacturerName,name})=>({id,manufacturerName,name}))))"])
    vehicles = json.loads(raw)
    with concurrent.futures.ThreadPoolExecutor(max_workers=6) as pool:
        results = list(pool.map(discover, vehicles))
    (ROOT / "candidates.json").write_text(json.dumps(results, indent=2, ensure_ascii=False), encoding="utf-8")
    print("Categories with gallery files:", sum(bool(r["files"]) for r in results), "of", len(results))
