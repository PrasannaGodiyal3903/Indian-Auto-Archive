"""Collect embedded high-resolution brochure images for manual visual review."""
import concurrent.futures
import json
import pathlib
import subprocess
import sys

sys.path.insert(0, str(pathlib.Path(".qa/pydeps").resolve()))
import pymupdf

root = pathlib.Path(".qa/brochure-review")
root.mkdir(exist_ok=True)
quality = json.loads(pathlib.Path("src/data/image-quality.json").read_text(encoding="utf8"))
official = json.loads(pathlib.Path("src/data/official-images.json").read_text(encoding="utf8"))
sources = {}
for name in ["official-brochures.json", "official-brochures-more.json", "tata-brochures.json"]:
    for item in json.loads((pathlib.Path(".qa") / name).read_text(encoding="utf-8-sig")):
        if not quality.get(official.get(item["id"], {}).get("file"), {}).get("displayEligible"):
            sources[item["id"]] = item

def collect(item):
    try:
        response = subprocess.run(["curl.exe", "-sS", "-L", "--fail", "--max-time", "45",
            "--max-filesize", "25000000", item["url"]], capture_output=True, timeout=50)
        if response.returncode or not response.stdout.startswith(b"%PDF"):
            return []
        doc = pymupdf.open(stream=response.stdout, filetype="pdf")
        seen, results = set(), []
        for page_index in range(min(15, len(doc))):
            images = sorted(doc[page_index].get_images(full=True), key=lambda x: x[2]*x[3], reverse=True)
            for image in images:
                xref, _, width, height = image[:4]
                if xref in seen or width < 1200 or height < 675 or width / height < 1.1:
                    continue
                seen.add(xref)
                extracted = doc.extract_image(xref)
                if extracted["ext"] not in ["jpeg", "jpg", "png", "webp"]:
                    continue
                filename = item["id"] + "-p" + str(page_index+1) + "-" + str(xref) + "." + extracted["ext"]
                (root / filename).write_bytes(extracted["image"])
                results.append({**item, "file":filename, "page":page_index+1})
                break
            if len(results) >= 4:
                break
        doc.close()
        return results
    except Exception as exc:
        print(item["id"], str(exc)[:80], flush=True)
        return []

results = []
with concurrent.futures.ThreadPoolExecutor(max_workers=8) as pool:
    for batch in pool.map(collect, sources.values()):
        results.extend(batch)
        (root / "metadata.json").write_text(json.dumps(results, indent=2), encoding="utf8")
print("Collected", len(results), "candidates from", len(sources), "sources")
