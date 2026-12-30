import pathlib, sys, json
sys.path.insert(0, str(pathlib.Path(".qa/pydeps").resolve()))
import pymupdf

root = pathlib.Path(".qa/studio-research")
entries = []
for model in ("city", "virtus"):
    file = root / f"{model}.pdf"
    if not file.exists():
        continue
    doc = pymupdf.open(file)
    (root / f"{model}-text.txt").write_text("\n".join(p.get_text() for p in doc), encoding="utf8")
    seen = set()
    model_entries = []
    for page in doc:
        for item in page.get_images(full=True):
            xref, mask, w, h = item[:4]
            if xref in seen or w < 850 or h < 450:
                continue
            seen.add(xref)
            data = doc.extract_image(xref)
            if data["ext"] not in ("jpeg", "png", "webp"):
                continue
            name = f"{model}-p{page.number+1}-{xref}.{data['ext']}"
            (root / name).write_bytes(data["image"])
            entry = dict(file=name, model=model, page=page.number+1, width=w, height=h)
            entries.append(entry)
            model_entries.append(entry)
(root / "extract.json").write_text(json.dumps(entries, indent=2), encoding="utf8")
