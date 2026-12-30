"""Fetch selected Commons files with metadata. Approval remains a visual decision."""
import html
import json
import pathlib
import time
import urllib.parse
import urllib.request

root = pathlib.Path(".qa/commons")
catalog = json.loads((root / "candidates.json").read_text(encoding="utf-8"))
choices = {
    "Maruti Suzuki Dzire": "Suzuki_Dzire_2024_ZXI+.jpg",
    "Maruti Suzuki Fronx": "2024_Suzuki_Fronx_in_Splendid_Silver",
    "Maruti Suzuki Jimny 5-Door": "2024_Suzuki_Jimny_1.5_GLX_5dr",
    "Maruti Suzuki S-Presso": "2024_Suzuki_S-Presso_01.jpg",
    "Hyundai Creta N Line": "2025_Hyundai_Creta_N_Line.jpg",
    "Kia Carens Clavis": "2025_kia_Carens_Clavis_Facelift_1.5_T-GDi_7DCT_(2).jpg",
    "BYD eMAX 7": "BYD_E-Max_7_Superior_Captain_2025_(1).jpg",
    "Honda Elevate": "4th_International_Auto_Show,_Bangalore_(2025)_69.jpg",
    "Nissan Magnite": "4th_International_Auto_Show,_Bangalore_(2025)_67.jpg",
    "Renault Kiger": "4th_International_Auto_Show,_Bangalore_(2025)_28.jpg",
    "Renault Triber": "4th_International_Auto_Show,_Bangalore_(2025)_26.jpg",
    "Mahindra Thar": "4th_International_Auto_Show,_Bangalore_(2025)_142.jpg",
    "Toyota Urban Cruiser Taisor": "4th_International_Auto_Show,_Bangalore_(2025)_113.jpg",
    "Toyota Urban Cruiser Hyryder": "4th_International_Auto_Show,_Bangalore_(2025)_114.jpg",
    "Renault Kwid": "4th_International_Auto_Show,_Bangalore_(2025)_27.jpg",
    "Honda Amaze": "4th_International_Auto_Show,_Bangalore_(2025)_68.jpg",
    "Kia Sonet": "2025_Kia_Sonet_1.5_EX_in_Vivid_Red,_front_left",
    "MG Motor Cyberster": "2024_MG_Cyberster_1.jpg",
}
headers = {"User-Agent": "IndianAutoArchive/1.0 (vehicle photo research)"}
def fetch(url):
    for attempt in range(4):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=headers), timeout=45) as response:
                return response.read()
        except urllib.error.HTTPError as exc:
            if exc.code != 429 or attempt == 3:
                raise
            time.sleep(5 * (attempt + 1))

selected = []
for vehicle in catalog:
    prefix = choices.get(vehicle["name"])
    title = next((f for f in vehicle["files"] if prefix and f.startswith(prefix)), None)
    if title:
        selected.append((vehicle, title))
out = root / "more-review"
out.mkdir(exist_ok=True)
metadata = []
for vehicle, title in selected:
    try:
        query = urllib.parse.urlencode({"action":"query","format":"json","prop":"imageinfo",
            "iiprop":"extmetadata|url","titles":"File:" + title})
        data = json.loads(fetch("https://commons.wikimedia.org/w/api.php?" + query))
        info = next(iter(data["query"]["pages"].values()))["imageinfo"][0]
        ext = info.get("extmetadata", {})
        license_name = ext.get("LicenseShortName", {}).get("value", "")
        if not (license_name.startswith("CC BY") or license_name in ("CC0", "Public domain")):
            continue
        url = info["url"].split("?")[0]
        blob = fetch(url)
        filename = vehicle["id"] + pathlib.Path(title).suffix.lower()
        (out / filename).write_bytes(blob)
        metadata.append({"id":vehicle["id"], "name":vehicle["name"], "file":filename,
            "title":title, "source":info["descriptionurl"], "original":url,
            "license":license_name, "authorHtml":ext.get("Artist", {}).get("value", "")})
        print(vehicle["name"], "downloaded", flush=True)
        time.sleep(1)
    except Exception as exc:
        print(vehicle["name"], str(exc), flush=True)
(out / "metadata.json").write_text(json.dumps(metadata, indent=2, ensure_ascii=False), encoding="utf-8")
