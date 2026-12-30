import pathlib, sys
sys.path.insert(0,str(pathlib.Path(".qa/pydeps").resolve()))
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
root=pathlib.Path("src/assets/fonts")
for weight in (500,700,800):
    font=TTFont(root/"Manrope-variable.ttf")
    static=instantiateVariableFont(font,{"wght":weight},inplace=True)
    static.save(root/f"Manrope-{weight}.ttf")
