"""Crop the official December 2026 brochure's photographs, without page text."""
import pathlib
import sys
sys.path.insert(0, str(pathlib.Path(".qa/pydeps").resolve()))
import pymupdf

root = pathlib.Path(".qa/studio-research")
doc = pymupdf.open(root / "virtus-new.pdf")
crops = {
    "hero": (0, (15, 310, 580, 640)),
    "motion": (1, (45, 540, 550, 735)),
    "cabin": (3, (0, 480, 595, 760)),
    "rear": (2, (30, 342, 280, 460)),
    "detail": (2, (310, 342, 560, 460)),
    "side": (9, (65, 540, 525, 745)),
}
for name, (page, rect) in crops.items():
    doc[page].get_pixmap(matrix=pymupdf.Matrix(4, 4), clip=pymupdf.Rect(rect), alpha=False).save(root / f"vn-{name}.png")
