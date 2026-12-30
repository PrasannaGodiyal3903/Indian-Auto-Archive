"""
Diagnose official site download failures and fetch full-resolution Wikimedia Commons
metadata & originals for active Indian Auto Archive vehicles.
Saves real attempt history to .qa/commons-research-batch1.json and .qa/downloader-diagnostics.json.
"""
import json
import os
import pathlib
import re
import ssl
import time
import urllib.error
import urllib.parse
import urllib.request

ROOT = pathlib.Path(".")
QA = ROOT / ".qa"
CAND_DIR = QA / "commons_hi"
CAND_DIR.mkdir(parents=True, exist_ok=True)

USER_AGENT = "IndianAutoArchive/1.0 (https://github.com/indian-auto-archive; automotive encyclopedia research)"
API = "https://commons.wikimedia.org/w/api.php"

def http_get(url, headers=None, timeout=20, max_bytes=18_000_000):
    hdrs = {"User-Agent": USER_AGENT}
    if headers:
        hdrs.update(headers)
    req = urllib.request.Request(url, headers=hdrs)
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        ct = resp.headers.get("Content-Type", "")
        data = resp.read(max_bytes)
        return resp.status, ct, resp.geturl(), data

def diagnose_official_sites():
    """Test representative official URLs from official-images.json and catalog to log exact failure reasons."""
    samples = [
        ("Tata Motors", "https://cars.tatamotors.com/suv/nexon"),
        ("Mahindra", "https://auto.mahindra.com/suv/thar-roxx/TH5D.html"),
        ("Maruti Suzuki", "https://www.marutisuzuki.com/arena/swift"),
        ("Hyundai India", "https://www.hyundai.com/in/en/find-a-car/creta/exterior"),
        ("MG Motor India", "https://www.mgmotor.co.in/vehicles/mghector"),
        ("BMW India", "https://www.bmw.in/en/all-models.html"),
        ("Mercedes-Benz India", "https://www.mercedes-benz.co.in/passengercars/models.html"),
        ("Toyota India Brochure", "https://www.toyotabharat.com/documents/brochures/e-brochure-hycross.pdf"),
    ]
    results = []
    for label, url in samples:
        entry = {"source": label, "url": url, "status": None, "contentType": None, "finalUrl": None, "bytes": 0, "error": None, "note": None}
        try:
            st, ct, final, data = http_get(url, headers={"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0 Safari/537.36"}, timeout=15, max_bytes=200_000)
            entry["status"] = st
            entry["contentType"] = ct
            entry["finalUrl"] = final
            entry["bytes"] = len(data)
            if "text/html" in ct and b"__NEXT_DATA__" in data or b"<div id=\"root\"" in data or b"react" in data.lower():
                entry["note"] = "Client-side JS/SPA rendered page; static HTML img parsing misses dynamic galleries"
            elif b"captcha" in data.lower() or b"cloudflare" in data.lower() or b"access denied" in data.lower():
                entry["note"] = "Bot-protection / WAF challenge detected"
            elif "application/pdf" in ct:
                entry["note"] = "PDF brochure reachable; requires PDF image extraction / rasterization"
            else:
                entry["note"] = "HTML reachable"
        except urllib.error.HTTPError as e:
            entry["status"] = e.code
            entry["error"] = f"HTTP {e.code}: {e.reason}"
            if e.code in (403, 406):
                entry["note"] = "Blocked by bot protection / WAF / User-Agent policy"
            elif e.code == 404:
                entry["note"] = "URL changed or expired"
        except Exception as e:
            entry["error"] = f"{type(e).__name__}: {e}"
            entry["note"] = "Connection / TLS / timeout failure"
        results.append(entry)
        print(f"[DIAG] {label}: status={entry['status']} err={entry['error']} note={entry['note']}")
    (QA / "downloader-diagnostics.json").write_text(json.dumps(results, indent=2), encoding="utf-8")

def commons_api(params, retries=3):
    q = urllib.parse.urlencode({"format": "json", **params})
    url = f"{API}?{q}"
    for attempt in range(retries):
        try:
            st, ct, final, data = http_get(url, timeout=25)
            return json.loads(data.decode("utf-8"))
        except urllib.error.HTTPError as e:
            if e.code == 429 and attempt < retries - 1:
                wait = 3.0 * (attempt + 1)
                print(f"  [429] backing off {wait}s...")
                time.sleep(wait)
                continue
            raise
        except Exception:
            if attempt < retries - 1:
                time.sleep(2.0)
                continue
            raise

def clean_html(s):
    if not s:
        return ""
    s = re.sub(r"<[^>]+>", "", s)
    return re.sub(r"\s+", " ", s).strip()

def batch_imageinfo(titles):
    """Fetch full-resolution metadata for up to 50 File: titles per API call (NO iiurlwidth!)."""
    out = {}
    for i in range(0, len(titles), 40):
        chunk = titles[i:i+40]
        try:
            res = commons_api({
                "action": "query",
                "titles": "|".join(chunk),
                "prop": "imageinfo",
                "iiprop": "url|size|mime|extmetadata",
                "iiextmetadatafilter": "Artist|LicenseShortName|UsageTerms|DateTimeOriginal|ImageDescription",
            })
            pages = res.get("query", {}).get("pages", {})
            for p in pages.values():
                title = p.get("title")
                ii_list = p.get("imageinfo") or []
                if not title or not ii_list:
                    continue
                ii = ii_list[0]
                ext = ii.get("extmetadata") or {}
                out[title] = {
                    "title": title,
                    "url": ii.get("url"),
                    "descriptionurl": ii.get("descriptionurl"),
                    "width": ii.get("width", 0),
                    "height": ii.get("height", 0),
                    "size": ii.get("size", 0),
                    "mime": ii.get("mime", ""),
                    "artist": clean_html((ext.get("Artist") or {}).get("value", "")),
                    "license": clean_html((ext.get("LicenseShortName") or {}).get("value", "")),
                    "date": clean_html((ext.get("DateTimeOriginal") or {}).get("value", "")),
                    "desc": clean_html((ext.get("ImageDescription") or {}).get("value", ""))[:180],
                }
        except Exception as e:
            print(f"  [ERR] batch_imageinfo chunk {i}: {e}")
        time.sleep(0.9)
    return out

def ok_license(lic):
    if not lic:
        return False
    l = lic.lower()
    return any(k in l for k in ["cc by", "cc-by", "cc0", "public domain", "pdm", "ogl"])

def score_candidate(c, brand, model):
    t = (c["title"] + " " + c.get("desc", "")).lower()
    # Reject obviously bad / non-exterior / old shots
    bad = ["interior", "dashboard", "cockpit", "engine", "motor", "wheel", "rim", "logo", "emblem",
           "badge", "logo", "icon", "diagram", "drawing", "sketch", "crash", "damaged", "accident",
           "toy", "scale model", "diecast", "concept", "rally", "police", "taxi", "ambulance",
           "brochure", "poster", "flyer", "key", "seat", "trunk", "boot", "taillight", "headlight",
           "instrument", "infotainment", "screen", "steering", "charging port", "badge", "plate",
           "199", "200", "2010", "2011", "2012", "2013", "2014", "2015", "2016", "2017", "2018", "2019"]
    if any(b in t for b in bad):
        return -1000
    if c["width"] < 1600 or c["height"] < 900:
        return -500
    if c["mime"] not in ("image/jpeg", "image/png", "image/webp"):
        return -1000
    if not ok_license(c.get("license", "")):
        return -1000
    ar = c["width"] / max(c["height"], 1)
    if ar < 1.15 or ar > 2.2:
        return -200
    score = 0
    # Prefer recent years
    for yr, pts in [("2026", 45), ("2025", 40), ("2024", 35), ("2023", 25), ("2022", 12)]:
        if yr in t:
            score += pts
            break
    # Prefer exterior front/3-4 angles
    for w, pts in [("front", 18), ("facelift", 16), ("india", 15), ("auto show", 12), ("zuerich", 12),
                   ("iaa", 12), ("geneva", 12), ("salon", 10), ("bharat", 15), ("expo", 10),
                   ("three-quarter", 14), ("3/4", 12), ("1x7a", 10), ("img_", 4), ("rear", 3)]:
        if w in t:
            score += pts
    # Prefer clean landscape aspect around 1.5-1.78
    score += max(0, 15 - int(abs(ar - 1.55) * 20))
    # Cap resolution bonus so huge 6000px isn't automatically better than 2400px clean shot
    if 1920 <= c["width"] <= 5000:
        score += 10
    # Prefer brand/model tokens present
    for tok in re.findall(r"[a-z0-9]+", model.lower()):
        if len(tok) >= 2 and tok in t:
            score += 8
    return score

def download_file(url, dest_path, timeout=25):
    try:
        st, ct, final, data = http_get(url, timeout=timeout, max_bytes=20_000_000)
        if not (data.startswith(b"\xff\xd8") or data.startswith(b"\x89PNG") or data.startswith(b"RIFF")):
            return False, f"Invalid image signature (content-type={ct}, bytes={len(data)})", 0
        if len(data) < 40_000:
            return False, f"File suspiciously small ({len(data)} bytes)", len(data)
        dest_path.write_bytes(data)
        return True, None, len(data)
    except urllib.error.HTTPError as e:
        return False, f"HTTP {e.code}: {e.reason}", 0
    except Exception as e:
        return False, f"{type(e).__name__}: {e}", 0

def main():
    print("=== 1. Diagnosing official site reachability ===")
    diagnose_official_sites()

    matrix = json.loads((QA / "active-matrix.json").read_text(encoding="utf-8"))
    existing_attr = json.loads((ROOT / "public/images/ATTRIBUTION.json").read_text(encoding="utf-8"))
    qa_cands = json.loads((QA / "commons/candidates.json").read_text(encoding="utf-8"))
    qa_cand_map = {c["id"]: c.get("files", []) for c in qa_cands}

    # Step 2: Upgrade existing Commons titles for vehicles not yet hiRes Exact Match
    need_hi = [m for m in matrix if not (m["hi"] and m["rev"] == "Exact Match")]
    existing_titles = list(dict.fromkeys(m["commonsTitle"] for m in need_hi if m.get("commonsTitle")))
    print(f"\n=== 2. Fetching full-res metadata for {len(existing_titles)} existing Commons titles ===")
    existing_meta = batch_imageinfo(existing_titles) if existing_titles else {}
    print(f"Got metadata for {len(existing_meta)} existing titles")

    # Step 3: For the 56 vehicles with .qa/commons/candidates.json, pick top ~12 candidate filenames per vehicle
    # Prefer recent-year / exterior filenames before hitting API
    def prefilter_filenames(files, model):
        scored = []
        for fn in files:
            fl = fn.lower()
            if not re.search(r"\.(jpe?g|png|webp)$", fl):
                continue
            if any(b in fl for b in ["interior", "dashboard", "cockpit", "engine", "wheel", "logo", "emblem", "badge", "crash", "damaged", "toy", "scale", "rally", "police", "taxi", "diagram", "199", "200", "2010", "2011", "2012", "2013", "2014", "2015", "2016", "2017", "2018", "2019"]):
                continue
            s = 0
            for yr, pts in [("2026", 50), ("2025", 45), ("2024", 40), ("2023", 30), ("2022", 15)]:
                if yr in fl:
                    s += pts
                    break
            if any(w in fl for w in ["facelift", "front", "india", "bharat", "auto_zuerich", "iaa", "salon", "expo", "1x7a"]):
                s += 20
            scored.append((s, fn))
        scored.sort(key=lambda x: x[0], reverse=True)
        return ["File:" + fn.replace("_", " ") if not fn.startswith("File:") else fn.replace("_", " ") for _, fn in scored[:12]]

    veh_to_titles = {}
    all_cand_titles = []
    for m in need_hi:
        files = qa_cand_map.get(m["id"], [])
        if files:
            pick = prefilter_filenames(files, m["model"])
            veh_to_titles[m["id"]] = pick
            all_cand_titles.extend(pick)

    all_cand_titles = list(dict.fromkeys(all_cand_titles))
    print(f"\n=== 3. Fetching full-res metadata for {len(all_cand_titles)} filtered .qa candidate titles across {len(veh_to_titles)} vehicles ===")
    cand_meta = batch_imageinfo(all_cand_titles) if all_cand_titles else {}
    print(f"Got metadata for {len(cand_meta)} candidate titles")

    # Save everything + try downloading best 1 candidate (>=1600x900) per vehicle where we have one
    report = {}
    upgraded = 0
    cand_downloaded = 0
    failed_dl = 0

    for m in need_hi:
        vid = m["id"]
        rec = {
            "id": vid,
            "brand": m["brand"],
            "model": m["model"],
            "existingTitle": m.get("commonsTitle"),
            "existingMeta": None,
            "candidateCount": len(veh_to_titles.get(vid, [])),
            "bestCandidate": None,
            "downloadResult": None,
            "downloadError": None,
            "savedFile": None,
        }
        options = []
        if m.get("commonsTitle") and m["commonsTitle"] in existing_meta:
            em = existing_meta[m["commonsTitle"]]
            rec["existingMeta"] = em
            sc = score_candidate(em, m["brand"], m["model"])
            # Always consider existing reviewed/mapped title with small bonus if high-res & valid license
            if em["width"] >= 1600 and em["height"] >= 900 and ok_license(em.get("license", "")):
                options.append((sc + 50, "existing-title", em))

        for t in veh_to_titles.get(vid, []):
            # Match normalized title
            meta = cand_meta.get(t) or cand_meta.get(t.replace("_", " "))
            if not meta:
                continue
            sc = score_candidate(meta, m["brand"], m["model"])
            if sc > -100:
                options.append((sc, "qa-candidate", meta))

        options.sort(key=lambda x: x[0], reverse=True)
        if options:
            best_sc, origin, best = options[0]
            rec["bestCandidate"] = {**best, "score": best_sc, "origin": origin}
            # Download into .qa/commons_hi/ for visual review!
            ext = ".png" if best["mime"] == "image/png" else ".webp" if best["mime"] == "image/webp" else ".jpg"
            safe_slug = re.sub(r"[^a-z0-9-]+", "-", f"{m['slug']}-{m['mSlug']}".lower()).strip("-")
            dest = CAND_DIR / f"{safe_slug}-commons{ext}"
            ok, err, nbytes = download_file(best["url"], dest)
            if ok:
                rec["downloadResult"] = "ok"
                rec["savedFile"] = str(dest)
                rec["downloadedBytes"] = nbytes
                if origin == "existing-title":
                    upgraded += 1
                else:
                    cand_downloaded += 1
                print(f"  [OK] {m['brand']} {m['model']} ({origin}) -> {best['width']}x{best['height']} {best['license']} ({nbytes//1024}KB)")
            else:
                rec["downloadResult"] = "failed"
                rec["downloadError"] = err
                failed_dl += 1
                print(f"  [FAIL] {m['brand']} {m['model']}: {err}")
            time.sleep(0.35)
        else:
            rec["downloadResult"] = "no-hi-res-candidate"
        report[vid] = rec

    (QA / "commons-research-batch1.json").write_text(json.dumps(report, indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"\n=== BATCH 1 SUMMARY ===")
    print(f"Upgraded existing Commons titles: {upgraded}")
    print(f"New candidates from .qa/commons: {cand_downloaded}")
    print(f"Download failures: {failed_dl}")
    print(f"Still needing search: {sum(1 for r in report.values() if r['downloadResult'] != 'ok')}")

if __name__ == "__main__":
    main()
