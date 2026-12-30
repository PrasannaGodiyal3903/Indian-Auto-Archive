import concurrent.futures, json, pathlib, subprocess, sys
sys.path.insert(0, str(pathlib.Path(".qa/pydeps").resolve()))
import pymupdf
root=pathlib.Path(".qa/official-covers"); root.mkdir(exist_ok=True)
cars=json.loads(pathlib.Path(".qa/official-brochures-more.json").read_text(encoding="utf-8-sig"))
def process(car):
    try:
        p=subprocess.run(["curl.exe","-sS","-L","--fail","--max-time","50","--max-filesize","25000000",car["url"]],capture_output=True,timeout=55)
        if p.returncode or not p.stdout.startswith(b"%PDF"): return None
        doc=pymupdf.open(stream=p.stdout,filetype="pdf")
        for n in range(min(2,len(doc))):
            page=doc[n]
            page.get_pixmap(matrix=pymupdf.Matrix(1100/page.rect.width,1100/page.rect.width),alpha=False).save(str(root / (car["id"]+"-cover"+str(n+1)+".png")))
        doc.close()
        return car
    except Exception as e: print(car["id"],repr(e),flush=True); return None
out=[]
with concurrent.futures.ThreadPoolExecutor(max_workers=8) as pool:
    for item in pool.map(process,cars):
        if item: out.append(item)
(root/"metadata.json").write_text(json.dumps(out,indent=2),encoding="utf-8")
print("Rendered",len(out))

