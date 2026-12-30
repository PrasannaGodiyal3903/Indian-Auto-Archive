"""Extract candidate exterior images from official India brochures for review."""
import concurrent.futures
import json
import pathlib
import sys
import subprocess
import urllib.request
sys.path.insert(0, str(pathlib.Path(".qa/pydeps").resolve()))
import pymupdf

root = pathlib.Path(sys.argv[2] if len(sys.argv) > 2 else ".qa/official-brochures")
root.mkdir(parents=True, exist_ok=True)
cars = json.loads(pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else ".qa/official-brochures.json").read_text(encoding="utf-8-sig"))
def collect(car):
    try:
        response = subprocess.run(["curl.exe", "-sS", "-L", "--fail", "--max-time", "75",
            "--max-filesize", "25000000", car["url"]], capture_output=True, timeout=80)
        if response.returncode:
            return []
        data = response.stdout
        if len(data) > 25_000_000 or not data.startswith(b"%PDF"):
            return []
        doc = pymupdf.open(stream=data, filetype="pdf")
        images, used = [], set()
        for page_index in range(min(5, len(doc))):
            page = doc[page_index]
            ranked = sorted(page.get_images(full=True), key=lambda x:x[2]*x[3], reverse=True)
            for item in ranked:
                xref, _, width, height = item[:4]
                if xref in used or width < 600 or height < 300 or width / height < 1.1:
                    continue
                used.add(xref)
                image = doc.extract_image(xref)
                if image["ext"] not in ("jpeg", "jpg", "png", "webp"):
                    continue
                filename = car["id"] + "-p" + str(page_index + 1) + "." + image["ext"]
                (root / filename).write_bytes(image["image"])
                images.append({**car, "file":filename, "page":page_index + 1})
                break
            if len(images) >= 2:
                break
        doc.close()
        return images
    except Exception as exc:
        print(car["name"], str(exc)[:100], flush=True)
        return []

results = []
with concurrent.futures.ThreadPoolExecutor(max_workers=6) as pool:
    for task in concurrent.futures.as_completed([pool.submit(collect, car) for car in cars]):
        results.extend(task.result())
        (root / "metadata.json").write_text(json.dumps(results, indent=2, ensure_ascii=False), encoding="utf-8")
print("Extracted", len(results), "brochure candidates")
