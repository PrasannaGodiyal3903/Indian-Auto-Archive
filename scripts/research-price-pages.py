import concurrent.futures, json, pathlib, re, subprocess, html
root = pathlib.Path(".qa/price-pages")
root.mkdir(exist_ok=True)
models = {
    **{f"veh-hyundai-{m}": f"https://www.hyundai.com/in/en/find-a-car/{m}/price" for m in
       ["creta","verna","i20","i20-n-line","grand-i10-nios","aura","alcazar","exter","venue","venue-n-line","creta-n-line","creta-electric","tucson"]},
    **{f"veh-maruti-suzuki-{m}": f"https://www.marutisuzuki.com/{m}/price-in-new-delhi" for m in
       ["alto-k10","wagon-r","dzire","brezza","ertiga","s-presso","celerio","swift"]},
    **{f"veh-maruti-suzuki-{m}": f"https://www.marutisuzuki.com/nexa/{m}/price" for m in
       ["baleno","fronx","xl6","invicto","jimny","grand-vitara","victoris"]},
}
def fetch(item):
    key, url = item
    try:
        p = subprocess.run(["curl.exe","-L","-sS","--max-time","25",url], capture_output=True, timeout=30)
        text = p.stdout.decode("utf8","replace")
        meta = re.findall(r'<meta[^>]+(?:name|property)=["\x27](?:description|og:description)["\x27][^>]+>', text, re.I)
        title = re.search(r"<title[^>]*>(.*?)</title>",text,re.I|re.S)
        return dict(id=key,url=url,title=html.unescape(title.group(1)[:200]) if title else "",meta=html.unescape(" ".join(meta))[:900])
    except Exception:
        return dict(id=key,url=url,title="",meta="")
with concurrent.futures.ThreadPoolExecutor(max_workers=8) as pool:
    results = list(pool.map(fetch, models.items()))
(root/"results.json").write_text(json.dumps(results,indent=2,ensure_ascii=False),encoding="utf8")
print("Collected",len(results),"price pages")
