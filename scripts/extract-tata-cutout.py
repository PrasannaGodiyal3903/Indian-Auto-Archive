import pathlib, sys
sys.path.insert(0, str(pathlib.Path(".qa/pydeps").resolve()))
import pymupdf as p
d = p.open(".qa/tata-refresh/punch.pdf")
image = p.Pixmap(d, 177)
mask = p.Pixmap(d, 175)
if image.alpha:
    image = p.Pixmap(image, 0)
combined = p.Pixmap(image, mask)
combined.save(".qa/tata-refresh/punch-cutout.png")
