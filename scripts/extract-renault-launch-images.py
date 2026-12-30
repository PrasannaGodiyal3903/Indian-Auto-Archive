import pathlib
import sys
sys.path.insert(0, str(pathlib.Path(".qa/pydeps").resolve()))
import pymupdf

root = pathlib.Path(".qa/renault-launch")
root.mkdir(exist_ok=True)
for model in ("triber", "duster"):
    doc = pymupdf.open(f".qa/{model}-press.pdf")
    seen = set()
    for page in doc:
        for image in page.get_images(full=True):
            xref, _, width, height = image[:4]
            if xref in seen or width < 1200 or height < 675:
                continue
            seen.add(xref)
            data = doc.extract_image(xref)
            if data["ext"] in ("jpeg", "png", "webp"):
                (root / f"{model}-{page.number + 1}-{xref}.{data['ext']}").write_bytes(data["image"])
