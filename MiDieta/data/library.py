"""Rebuild the offline generic-food catalog. Inputs and attribution in SOURCES.md."""

import collections
import csv
import json
import re
import sys
import unicodedata
from pathlib import Path

import openpyxl

base = Path(sys.argv[1])


def read(path):
    with open(path, encoding="utf-8-sig") as f:
        yield from csv.DictReader(f)


def norm(s):
    return re.sub(
        "[^a-z0-9]+",
        " ",
        unicodedata.normalize("NFD", s.lower()).encode("ascii", "ignore").decode(),
    ).strip()


categories = [
    "Otros",
    "Huevos y lácteos",
    "Hierbas y especias",
    "Infantil",
    "Aceites y grasas",
    "Aves",
    "Caldos y salsas",
    "Embutidos",
    "Cereales",
    "Fruta",
    "Cerdo",
    "Verduras",
    "Frutos secos y semillas",
    "Vacuno",
    "Bebidas",
    "Pescado y marisco",
    "Legumbres",
    "Otras carnes",
    "Pan y masas",
    "Dulces",
    "Arroz y pasta",
    "Comida rápida",
    "Platos preparados",
    "Aperitivos",
    "Tradicional",
    "Restauración",
    "Productos",
    "Otros",
    "Bebidas",
]
icons = "🍽️ 🥚 🌿 🍼 🫒 🍗 🥣 🥓 🌾 🍎 🐖 🥬 🌰 🥩 🥤 🐟 🫘 🍖 🥖 🍫 🍚 🍔 🍲 🍿 🥘 🍽️ 🏷️ 🥣 🍷".split()
uk = dict(zip("DHGFJPWAMBQSOC", [11, 2, 12, 9, 15, 14, 0, 20, 13, 1, 28, 23, 4, 22]))


def survey(c):
    k = int(c) // 100
    return {
        20: 13,
        22: 5,
        24: 15,
        25: 1,
        26: 7,
        28: 16,
        42: 18,
        44: 18,
        46: 8,
        48: 8,
        55: 19,
        57: 19,
        58: 19,
        60: 9,
        64: 11,
        68: 11,
        75: 28,
        80: 4,
        84: 6,
        88: 19,
        38: 6,
    }.get(
        k, {1: 1, 2: 17, 3: 22, 4: 20, 5: 23, 6: 9, 7: 14, 8: 6, 9: 0}.get(k // 10, 0)
    )


def energy(n):
    for i in ["2048", "1008", "2047"]:
        if n.get(i) is not None:
            return float(n[i])


def label(s):
    return re.sub(r" \(Includes foods for USDA.*", "", s, flags=re.I)


def rows():
    file = next(base.glob("Food*foundation*.json"))
    category = {
        r["description"]: int(r["id"])
        for r in read(next(base.glob("Food*sr*/food_category.csv")))
    }
    for x in json.load(open(file))["FoundationFoods"]:
        k = energy(
            {str(n["nutrient"]["id"]): n.get("amount") for n in x["foodNutrients"]}
        )
        portions = [
            (p["measureUnit"]["name"], p.get("amount"), p.get("gramWeight"))
            for p in x["foodPortions"]
            if not p.get("modifier")
        ]
        yield (
            str(x["fdcId"]),
            x["description"],
            k,
            category.get(x["foodCategory"]["description"], 0),
            "Foundation",
            portions,
        )
    for dataset, title in [("sr_legacy", "SR Legacy"), ("survey", "FNDDS")]:
        folder = next(base.glob("Food*" + dataset + "*/food.csv")).parent
        nutrients = collections.defaultdict(dict)
        for r in read(folder / "food_nutrient.csv"):
            if dataset == "survey" and r["nutrient_id"] == "208":
                r["nutrient_id"] = "1008"
            if r["nutrient_id"] in ["1008", "2047", "2048"] and r["amount"]:
                nutrients[r["fdc_id"]][r["nutrient_id"]] = r["amount"]
        portions = collections.defaultdict(list)
        for r in read(folder / "food_portion.csv"):
            name, amount = r["modifier"], r["amount"]
            if dataset == "survey":
                m = re.fullmatch(r"([0-9.]+) (.+)", r["portion_description"])
                if not m:
                    continue
                amount, name = m.groups()
            portions[r["fdc_id"]].append((name, amount, r["gram_weight"]))
        for r in read(folder / "food.csv"):
            code, c = r["fdc_id"], r["food_category_id"]
            if not c:
                continue
            yield (
                code,
                r["description"],
                energy(nutrients[code]),
                survey(c) if dataset == "survey" else int(c),
                title,
                portions[code],
            )
    book = openpyxl.load_workbook(base / "uk.xlsx", read_only=True, data_only=True)
    for r in book["1.3 Proximates"].iter_rows(min_row=4, values_only=True):
        if not r[0] or not r[1] or not str(r[12]).replace(".", "").isdigit():
            continue
        yield "UK" + r[0], r[1], float(r[12]), uk.get(r[3][0], 0), "CoFID", []


units = {
    "cup": "taza",
    "tablespoon": "cucharada",
    "tbsp": "cucharada",
    "tsp": "cucharadita",
    "teaspoon": "cucharadita",
    "slice": "rebanada",
    "piece": "pieza",
    "can": "lata",
    "container": "envase",
    "bottle": "botella",
    "package": "paquete",
    "clove": "diente",
    "fruit": "pieza",
    "leaf": "hoja",
    "sprig": "ramita",
    "small": "pieza pequeña",
    "large": "pieza grande",
    "medium": "pieza mediana",
    "fillet": "filete",
    "fl oz": "ml",
    "avocado, NS as to Florida or California": "unidad",
}


def measures(portions, cat):
    u = {"g": 1}
    for unit, a, g in portions:
        if unit not in units or not a or not g or not float(a) > 0 or not float(g) > 0:
            continue
        key = units[unit]
        if key == "rebanada" and cat in (1, 7, 10, 13):
            key = "loncha"
        u.setdefault(
            key, round(float(g) / float(a) / (29.5735295625 if key == "ml" else 1), 5)
        )
    return u


es = json.load(open("data/es.json"))
es.update(
    dict(line.strip().split("=", 1) for line in open("data/terms.txt") if "=" in line)
)
names = dict(
    line.strip().split(" ", 1) for line in open("data/names.txt") if line.strip()
)
existing = json.loads(Path("assets/foods.js").read_text().split("=", 1)[1])
records = {}
seen = set()
visible = set()
missing = set()
for code, original, k, cat, src, portions in rows():
    if (
        k == None
        or not 0 <= k <= 910
        or cat in (3, 27)
        or re.search("infant formula|baby food|babyfood|human milk", original, re.I)
    ):
        continue
    tokens = [v.strip().lower() for v in label(original).split(",") if v.strip()]
    missing.update(t for t in tokens if t not in es)
    trans = ", ".join(
        es.get(t, t).strip(" .") for t in tokens if es.get(t, t).strip(" .")
    )
    n = names.get(code, trans[:1].upper() + trans[1:])
    if not n:
        continue
    # Some national categories combine several meat or vegetable families.
    if src in ("CoFID", "FNDDS"):
        first = original.split(",")[0].lower()
        for pattern, group in [
            (r"^pork", 10),
            (r"^(chicken|turkey|duck)", 5),
            (r"^(lamb|rabbit|venison)", 17),
            (r"^(ham|bacon|sausage)", 7),
            (r"^(beans|lentils|tofu|chickpeas|soybeans|tempeh)", 16),
            (r"^(bread|bagel)", 18),
        ]:
            if re.search(pattern, first):
                cat = group
                break
    u = measures(portions, cat)
    old = existing.get(code)
    if old:
        u.update(old["u"])
        n = old["n"]
    # Preserve different compositions and measures, even for identical display names.
    if code in ("UK13-657", "UK13-658"):
        cat = 16
    key = (norm(label(original)), k, tuple(sorted(u.items())))
    display = (norm(n), k, tuple(sorted(u.items())))
    if (key in seen or display in visible) and not old:
        continue
    visible.add(display)
    seen.add(key)
    records[code] = [n, original, k, cat, src, u]
if missing:
    Path("/tmp/missing.json").write_text(json.dumps(sorted(missing)))
    raise SystemExit(f"{len(missing)} untranslated terms")
assert not existing.keys() - records.keys()
data = Path("assets/library.js")
data.write_text(
    "const familiesES="
    + json.dumps(categories, ensure_ascii=False)
    + ";\nconst foodIcons="
    + json.dumps(icons, ensure_ascii=False)
    + ";\nconst library="
    + json.dumps(records, ensure_ascii=False, separators=(",", ":")).replace(
        '],"', '],\n"'
    )
)
print(len(records), collections.Counter(x[4] for x in records.values()))
