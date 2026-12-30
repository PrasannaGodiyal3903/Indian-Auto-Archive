"""Download explicitly selected Commons files and metadata for visual review."""
import json
import pathlib
import urllib.parse
import urllib.request

root = pathlib.Path(".qa/commons")
catalog = json.loads((root / "candidates.json").read_text(encoding="utf-8"))
selection = {
    "Mahindra XUV 3XO": "2025_Mahindra_XUV_3XO_AX7L_front.jpg",
    "Hyundai Creta N Line": "2025_Hyundai_Creta_N_Line.jpg",
    "Hyundai Creta Electric": "Hyundai_Creta_Electric_SU2_EV_PE_(1).jpg",
    "Kia Syros": "2025_Kia_Syros_1.5_HTX+_(O)_(India)_front_view_01.jpg",
    "Kia Carens Clavis": "2025_kia_Carens_Clavis_Facelift_1.5_T-GDi_7DCT_(2).jpg",
    "BYD eMAX 7": "BYD_E-Max_7_Superior_Captain_2025_(1).jpg",
    "Honda Elevate": "2023_Honda_Elevate_VX_(India)_front_view.jpg",
    "Mahindra BE 6": "Mahindra_BE6_pic_1.jpg",
    "Mahindra XEV 9e": "Green_Vehicle_Expo_2025_(Bangalore_International_Exhibition_Centre)_06.jpg",
    "Hyundai Exter": "2023_Hyundai_Exter.jpg",
    "Toyota Urban Cruiser Hyryder": "4th_International_Auto_Show,_Bangalore_(2025)_114.jpg",
    "Mahindra Thar": "4th_International_Auto_Show,_Bangalore_(2025)_142.jpg",
    "Kia EV6": "0_Kia_EV6_0.jpg",
    "Volkswagen Virtus": "2022_Volkswagen_Virtus_1.5_GT_(India)_front_view_01.png",
}
headers = {"User-Agent": "IndianAutoArchive/1.0 (vehicle photo research)"}
def fetch(url):
    with urllib.request.urlopen(urllib.request.Request(url, headers=headers), timeout=45) as response:
        return response.read()

out = root / "review"
out.mkdir(exist_ok=True)
metadata = []
for vehicle in catalog:
    title = selection.get(vehicle["name"])
    if not title or title not in vehicle["files"]:
        continue
    try:
        query = urllib.parse.urlencode({"action":"query","format":"json","prop":"imageinfo",
            "iiprop":"extmetadata|url","titles":"File:" + title})
        data = json.loads(fetch("https://commons.wikimedia.org/w/api.php?" + query))
        page = next(iter(data["query"]["pages"].values()))
        info = page["imageinfo"][0]
        ext = info.get("extmetadata", {})
        license_name = ext.get("LicenseShortName", {}).get("value", "")
        if not (license_name.startswith("CC BY") or license_name in ("CC0", "Public domain")):
            print("Skipping license", title, license_name)
            continue
        url = info["url"].split("?")[0]
        blob = fetch(url)
        filename = vehicle["id"] + pathlib.Path(title).suffix.lower()
        (out / filename).write_bytes(blob)
        metadata.append({"id":vehicle["id"], "name":vehicle["name"], "file":filename,
            "title":title, "source":info["descriptionurl"], "original":url,
            "license":license_name, "authorHtml":ext.get("Artist", {}).get("value", "")})
        print(vehicle["name"], license_name, len(blob))
    except Exception as exc:
        print(vehicle["name"], str(exc))
(out / "metadata.json").write_text(json.dumps(metadata, indent=2, ensure_ascii=False), encoding="utf-8")
