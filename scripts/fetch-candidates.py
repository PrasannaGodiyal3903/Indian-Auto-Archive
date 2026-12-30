import hashlib, urllib.request, urllib.parse, pathlib
files = ["2022 Tata Tiago XZA+ front 20230512.jpg", "4th International Auto Show, Bangalore (2025) 81.jpg", "Tata Nexon 2023 Rear View 2.jpg"]
out = pathlib.Path(".qa/candidates"); out.mkdir(parents=True, exist_ok=True)
for f in files:
    name=f.replace(" ","_")
    h=hashlib.md5(name.encode()).hexdigest()
    url="https://upload.wikimedia.org/wikipedia/commons/"+h[0]+"/"+h[:2]+"/"+urllib.parse.quote(name)
    try:
        req=urllib.request.Request(url,headers={"User-Agent":"IndianAutoArchive/1.0 (educational photo audit)"})
        data=urllib.request.urlopen(req,timeout=30).read()
        (out/f).write_bytes(data)
        print(f,len(data))
    except Exception as e: print(f,str(e))
