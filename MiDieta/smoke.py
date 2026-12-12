import tempfile
from pathlib import Path

from playwright.sync_api import sync_playwright

with sync_playwright() as pw, tempfile.TemporaryDirectory() as profile:

    def launch():
        global ctx, p
        ctx = pw.chromium.launch_persistent_context(
            profile,
            executable_path="/usr/bin/chromium",
            viewport={"width": 393, "height": 851},
            is_mobile=True,
            has_touch=True,
            offline=True,
        )
        p = ctx.new_page()
        p.on("pageerror", lambda e: print(e))
        p.set_default_timeout(5000)
        p.route(
            "https://appassets.androidplatform.net/**",
            lambda r: r.fulfill(path=Path("assets") / r.request.url.split("/")[-1]),
        )
        p.goto("https://appassets.androidplatform.net/index.html")

    def tap(s):
        p.get_by_text(s, exact=True).first.tap()
        assert p.evaluate("document.body.scrollWidth <= innerWidth")

    def fill(id, v):
        p.locator("#" + id).fill(v)

    def state():
        return p.evaluate("JSON.parse(localStorage.dieta)")

    launch()
    tap("Recetas")
    p.locator(".card").first.tap()
    fill("name", "Mi gazpacho con jamón")
    fill("q4", "2")
    p.locator("select").nth(4).select_option(label="cucharada")
    tap("＋ Añadir ingrediente")
    fill("search", "jamon")
    p.locator(".item").first.tap()
    fill("q6", "30")
    tap("Guardar receta")
    p.locator(".card").first.tap()
    tap("Ajustar mi plato")
    tap("½ ración")
    p.locator("footer button").first.tap()
    today = p.evaluate("day")
    x = state()["days"][today][0]
    assert (
        x["q"] == 0.5
        and x["parts"][4]["unit"] == "cucharada"
        and x["parts"][6]["q"] == 30
    )
    tap("‹")
    yesterday = p.evaluate("day")
    tap("＋ Añadir comida")
    p.locator(".item").first.tap()
    p.locator("footer button").first.tap()
    p.locator(".item").first.tap()
    tap("1 ración")
    tap("Guardar cambios")
    assert state()["days"][yesterday][0]["kcal"] == 2 * x["kcal"]
    tap("Progreso")
    n = 7 - p.locator(".missing").count()
    assert n in (1, 2)
    assert str(n) + " de 7" in p.inner_text("main")
    tap("＋ Registrar peso")
    fill("wd", yesterday)
    fill("kg", "91,2")
    tap("Guardar peso")
    before = state()
    assert before["weights"][yesterday] == 91.2
    ctx.close()
    launch()
    assert state() == before
    tap("＋ Añadir comida")
    p.locator(".item").first.tap()
    tap("＋ Extra sin repartir")
    fill("search", "jamon")
    p.locator(".item").first.tap()
    fill("q", "30")
    tap("Añadir al plato")
    tap("☆ Guardar cantidad en favoritos")
    p.locator("footer button").first.tap()
    assert state()["days"][today][-1]["kcal"] == 2 * x["kcal"] + 58.5
    tap("Progreso")
    p.locator(".week button:not(:has(.missing))").first.tap()
    assert p.evaluate("day") in [today, yesterday]
    tap("Hoy")
    assert p.locator(".mini button").count() == 7
    assert "91,2 kg" in p.inner_text(".weight")
    for start, expected in [("93", "-1,8 kg"), ("90", "+1,2 kg")]:
        tap("⚙ Ajustes")
        fill("start", start)
        fill("goal", "2100")
        tap("Guardar ajustes")
        assert expected in p.inner_text(".weight")
    p.screenshot(path="/tmp/home.png")
    tap("Recetas")
    tap("Recetas de diario")
    assert p.evaluate("defaults.length===223 && defaults.every(r=>batch(r)>0)")
    fill("find", "salmon")
    assert p.locator(".card").count() == 4
    p.screenshot(path="/tmp/med.png")
    fill("find", "")
    tap("Ver todas las categorías")
    p.locator(".categoryGrid button").filter(has_text="Arroces").tap()
    assert p.locator(".card").count() == 16
    tap("Precocinados")
    fill("find", "gazpacho")
    p.locator("#catalog .item").first.tap()
    assert p.locator("#k").input_value()
    tap("Guardar producto y continuar")
    p.locator("footer button").first.tap()
    assert len(state()["products"]) == 1
    tap("＋ Añadir comida")
    tap("Bebidas")
    fill("search", "cafe")
    assert "Café con leche" in p.inner_text("#results")
    p.screenshot(path="/tmp/bebidas.png")
    p.locator(".item").filter(has_text="Café solo").first.tap()
    tap("150 ml")
    p.locator("footer button").first.tap()
    assert state()["days"][today][-1]["unit"] == "ml"
    tap("＋ Añadir comida")
    tap("Bebidas")
    tap("Refresco")
    p.locator(".item").filter(has_text="Refresco de cola").first.tap()
    tap("330 ml")
    p.locator("footer button").first.tap()
    assert state()["days"][today][-1]["q"] == 330
    tap("Recetas")
    tap("Recetas de diario")
    fill("find", "cafe leche")
    assert p.locator(".card").count() >= 2
    tap("Limpiar filtros")
    tap("Ver todas las categorías")
    p.screenshot(path="/tmp/categorias.png")
    tap("Hoy")
    tap("＋ Añadir comida")
    tap("Bebidas")
    fill("search", "cola zero")

    def drink_response(route):
        assert (
            "en%3Abeverages" in route.request.url
            and "en%3Ameals" not in route.request.url
        )
        route.fulfill(
            json={
                "hits": [
                    {
                        "code": "1234567890123",
                        "product_name": "Cola Zero prueba",
                        "categories": ["en:beverages"],
                        "nutriments": {"energy-kcal_100g": 0},
                    }
                ],
                "page_count": 1,
            }
        )

    p.route("https://search.openfoodfacts.org/**", drink_response)
    tap("Buscar en Open Food Facts")
    p.locator("#online .item").first.tap()
    assert p.locator("#k").input_value() == "0"
    assert p.locator("select").input_value() == "100 ml"
    tap("Guardar producto y continuar")
    tap("330 ml")
    p.locator("footer button").first.tap()
    assert state()["days"][today][-1]["kcal"] == 0
    # Independent offline library, not the prepared meals search.
    tap("＋ Añadir comida")
    tap("Ingrediente")
    for term in [
        "secreto iberico",
        "carne picada de cerdo",
        "pan rallado",
        "perejil",
        "vino blanco",
        "panko",
        "lenteja roja",
        "yuca",
        "leche de coco",
        "tahini",
        "miso",
        "harissa",
        "polenta",
        "salchichon",
        "natillas",
        "frijoles",
        "judías",
        "alubias",
        "sumac",
        "zaatar",
    ]:
        fill("search", term)
        assert p.locator("#results .item").count(), term
    fill("search", "picada")
    assert all(
        t in p.inner_text("#results").lower() for t in ["cerdo", "ternera", "mixta"]
    )
    p.screenshot(path="/tmp/catalogo.png")
    tap("‹")
    tap("‹")
    tap("Recetas")
    tap("＋ Crear receta")
    fill("name", "Prueba en gramos")
    fill("count", "2")
    fill("mass", "400")
    tap("＋ Añadir ingrediente")
    fill("search", "aguacate")
    p.locator("#results .item").first.tap()
    fill("q0", "0,5")
    p.locator("select").first.select_option(label="unidad")
    tap("＋ Añadir ingrediente")
    fill("search", "aceite oliva")
    p.locator("#results .item").first.tap()
    fill("q1", "1")
    p.locator("select").nth(1).select_option(label="cucharadita")
    tap("Guardar receta")
    p.locator(".card").filter(has_text="Prueba en gramos").tap()
    tap("Ajustar mi plato")
    p.locator("select").first.select_option(label="g")
    fill("q", "100")
    p.locator("footer button").first.tap()
    assert (
        abs(state()["days"][today][-1]["kcal"] - (201 * 0.5 * 1.6 + 4.5 * 8.84) / 4)
        < 1e-6
    )
    tap("Recetas")
    tap("Recetas de diario")
    fill("find", "albondigas cerdo tomate")
    p.locator(".card").first.tap()
    fill("name", "Mis albóndigas")
    fill("q0", "620")
    fill("q5", "30")
    fill("count", "16")
    tap("Guardar receta")
    p.locator(".card").filter(has_text="Mis albóndigas").tap()
    tap("Ajustar mi plato")
    fill("q", "4")
    tap("＋ Extra sin repartir")
    fill("search", "patata")
    p.locator("#results .item").first.tap()
    fill("q", "150")
    tap("Añadir al plato")
    p.locator("footer button").first.tap()
    entry = state()["days"][today][-1]
    expected = (
        sum(part["q"] * part["k"] / 100 for part in entry["parts"]) / 4 + 150 * 0.77
    )
    assert abs(entry["kcal"] - expected) < 1e-6, entry
    tap("Recetas")
    p.locator(".card").filter(has_text="Mis albóndigas").tap()
    fill("q0", "800")
    tap("Guardar receta")
    assert state()["days"][today][-1] == entry
    tap("Hoy")
    tap("＋ Añadir comida")
    tap("Ingrediente")
    fill("search", "mi yogur")
    tap("＋ Crear ingrediente")
    fill("k", "80")
    fill("pack", "125")
    tap("Guardar producto y continuar")
    tap("☆ Guardar cantidad en favoritos")
    p.locator("footer button").first.tap()
    assert state()["days"][today][-1]["kcal"] == 100
    assert state()["days"][today][-1]["unit"] == "envase"
    before = state()
    backup = p.evaluate(
        """() => {window.Files={exportData:s=>window.snapshot=s};exportBackup();return snapshot}"""
    )
    p.evaluate("localStorage.clear();db.days={};db.products={};settings()")
    p.on("dialog", lambda dialog: dialog.accept())
    p.evaluate("s=>restoreBackup(s)", backup)
    assert p.inner_text("h1") == "Mi Dieta"
    assert p.evaluate("db") == state() == before
    tap("＋ Añadir comida")
    tap("Añadir")
    assert state()["days"][today][:-1] == before["days"][today]
    before = state()
    ctx.close()
    launch()
    assert state() == before
    print("OK")
    ctx.close()
