"""Rebuild the reviewed Open Food Facts selection by code, never by result position."""

import html
import json
import sys
from pathlib import Path

entries = {}
for term, (cat, code) in json.load(open("data/selection.json")).items():
    rows = json.load(open(Path(sys.argv[1]) / (term + ".json")))["hits"]
    x = next((x for x in rows if x["code"] == code), None)
    if not x:
        raise ValueError(f"Review missing product {term} ({code})")
    kcal = x["nutriments"]["energy-kcal_100g"]
    assert 0 <= kcal <= 900
    name = html.unescape(x.get("product_name_es") or x["product_name"])
    brand = html.unescape((x.get("brands") or ["OFF " + code])[0].removeprefix("xx:"))
    entries[term.removeprefix("world-")] = [
        code,
        name,
        brand,
        kcal,
        cat,
        x.get("quantity", ""),
        x.get("image_front_small_url", ""),
    ]
Path("assets/spain.js").write_text(
    "const spanishBrands=" + json.dumps(entries, ensure_ascii=False, indent=1)
)
print(len(entries))
