import os, re

ROOT = r"c:\Users\Prasanna Godiyal\Desktop\ReviewAI\indian-auto-archive\src"

updated = []
for dirpath, _, filenames in os.walk(ROOT):
    for fn in filenames:
        if not (fn.endswith(".tsx") or fn.endswith(".ts")):
            continue
        p = os.path.join(dirpath, fn)
        txt = open(p, "r", encoding="utf-8").read()
        orig = txt

        # Remove all monospace font utility classes & replace with natural sans-serif
        txt = re.sub(r"\bfont-mono\b\s*", "", txt)
        txt = re.sub(r"Space Grotesk", "Inter", txt)
        txt = re.sub(r"space-grotesk", "inter", txt)

        # Upgrade tiny typewriter-style sizes and excessive uppercase tracking
        if fn.endswith(".tsx"):
            txt = txt.replace("text-[9px]", "text-xs")
            txt = txt.replace("text-[10px]", "text-xs")
            txt = txt.replace("text-[11px]", "text-xs")
            txt = re.sub(r"tracking-\[0\.(1[4-9]|2[0-9]|3[0-9])em\]", "tracking-normal", txt)
            txt = txt.replace(" uppercase ", " ")
            txt = txt.replace('"uppercase ', '"')
            txt = txt.replace(' uppercase"', '"')
            # Clean double spaces inside className strings
            txt = re.sub(r"  +(?=[a-zA-Z0-9\-\[\]:/])", " ", txt)

        # Normalize Škoda manufacturer display name (keep file URLs untouched!)
        if "data" in dirpath and fn.endswith(".ts"):
            txt = txt.replace('manufacturerName: "Škoda"', 'manufacturerName: "Skoda"')
            txt = txt.replace('mfrName: "Škoda"', 'mfrName: "Skoda"')

        if txt != orig:
            open(p, "w", encoding="utf-8").write(txt)
            updated.append(os.path.relpath(p, ROOT))

print(f"Updated {len(updated)} files:")
for u in updated:
    print("  -", u)
