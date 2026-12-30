import pathlib
import urllib.request

root = pathlib.Path(".qa/studio-research")
root.mkdir(parents=True, exist_ok=True)
sources = {
    "virtus-new": ["https://www.volkswagen.co.in/idhub/content/dam/onehub_pkw/importers/in/models/the-new-virtus/brochure.pdf"],
    "city": ["https://www.hondacarindia.com/web-data/brochures/pdfs/New%20Honda%20City_1Dec26.pdf",
             "https://www.hondacarindia.com/web-data/brochures/pdfs/01052026_City_Brochure_1may26.pdf"],
    "virtus": ["https://www.volkswagen.co.in/idhub/content/dam/onehub_pkw/importers/in/pdf/volkswagen-virtus-ebrochure.pdf",
               "https://www.volkswagen.co.in/idhub/content/dam/onehub_pkw/importers/in/models/virtus/virtus-brochure.pdf"],
}
for name, urls in sources.items():
    for url in urls:
        try:
            request = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
            with urllib.request.urlopen(request, timeout=90) as response:
                content = response.read()
            if not content.startswith(b"%PDF"):
                raise ValueError("Not a PDF")
            (root / f"{name}.pdf").write_bytes(content)
            (root / f"{name}.source").write_text(url, encoding="utf8")
            print(name, len(content), url, flush=True)
            break
        except Exception as error:
            print(name, url, error, flush=True)
