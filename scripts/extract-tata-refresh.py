import pathlib, sys, json
sys.path.insert(0, str(pathlib.Path(".qa/pydeps").resolve()))
import pymupdf
root = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else ".qa/tata-refresh")
models = sys.argv[2:] or ["punch", "altroz"]
entries = []
for model in models:
    path = root / (model + ".pdf")
    if not path.read_bytes().startswith(b"%PDF"):
        continue
    doc = pymupdf.open(path)
    seen = set()
    for page in doc:
        for image in page.get_images(full=True):
            xref, _, w, h = image[:4]
            if xref in seen or w < 600 or h < 350:
                continue
            seen.add(xref)
            data = doc.extract_image(xref)
            if data["ext"] not in ("jpeg", "png", "webp"):
                continue
            name = f"{model}-p{page.number+1}-{xref}.{data['ext']}"
            (root / name).write_bytes(data["image"])
            entries.append(dict(file=name, model=model, page=page.number+1, width=w, height=h))
    doc.close()
(root / "extract.json").write_text(json.dumps(entries, indent=2), encoding="utf8")
