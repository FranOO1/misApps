from playwright.sync_api import sync_playwright
from pathlib import Path
import tempfile

with sync_playwright() as pw, tempfile.TemporaryDirectory() as profile:
    def launch():
        global ctx,p
        ctx=pw.chromium.launch_persistent_context(profile,executable_path='/usr/bin/chromium',viewport={'width':393,'height':851},is_mobile=True,has_touch=True,offline=True)
        p=ctx.new_page()
        p.on("pageerror",lambda e: print(e))
        p.set_default_timeout(2200)
        p.route('https://appassets.androidplatform.net/**',lambda r:r.fulfill(path=Path('assets')/r.request.url.split('/')[-1]))
        p.goto('https://appassets.androidplatform.net/index.html')
    def tap(s):
        p.get_by_text(s,exact=True).first.tap()
        assert p.evaluate("document.body.scrollWidth <= innerWidth")
    def fill(id,v):
        p.locator('#'+id).fill(v)
    def state():
        return p.evaluate('JSON.parse(localStorage.dieta)')
    launch()
    tap('Recetas')
    p.locator('.card').first.tap()
    fill('name','Mi gazpacho con jamón')
    fill('q4','2')
    p.locator('select').nth(4).select_option(label='cucharada')
    tap('＋ Añadir ingrediente')
    fill('search','jamon')
    p.locator('.item').first.tap()
    fill('q6','30')
    tap('Guardar receta')
    p.locator('.card').first.tap()
    tap('Usar en mi plato')
    tap('½ ración')
    p.locator('footer button').first.tap()
    today=p.evaluate('day')
    x=state()['days'][today][0]
    assert x['q']==.5 and x['parts'][4]['unit']=='cucharada' and x['parts'][6]['q']==30
    tap('‹')
    yesterday=p.evaluate('day')
    tap('＋ Añadir comida')
    p.locator('.item').first.tap()
    p.locator('footer button').first.tap()
    p.locator('.item').first.tap()
    tap('1 ración')
    tap('Guardar cambios')
    assert state()['days'][yesterday][0]['kcal']==2*x['kcal']
    tap('Progreso')
    n=7-p.locator('.missing').count()
    assert n in (1,2)
    assert str(n)+' de 7' in p.inner_text('main')
    tap('＋ Registrar peso')
    fill('wd',yesterday)
    fill('kg','91,2')
    tap('Guardar peso')
    before=state()
    assert before['weights'][yesterday]==91.2
    ctx.close()
    launch()
    assert state()==before
    tap('＋ Añadir comida')
    p.locator('.item').first.tap()
    tap('＋ Extra sin repartir')
    fill('search','jamon')
    p.locator('.item').first.tap()
    fill('q','30')
    tap('Añadir al plato')
    tap('☆ Guardar cantidad en favoritos')
    p.locator('footer button').first.tap()
    assert state()['days'][today][-1]['kcal']==2*x['kcal']+58.5
    tap('Progreso')
    p.locator('.week button:not(:has(.missing))').first.tap()
    assert p.evaluate('day') in [today,yesterday]
    tap('Hoy')
    assert p.locator('.mini button').count()==7
    assert '91,2 kg' in p.inner_text('.weight')
    for start, expected in [('93','-1,8 kg'),('90','+1,2 kg')]:
        tap('⚙ Ajustes')
        fill('start',start)
        fill('goal','2100')
        tap('Guardar ajustes')
        assert expected in p.inner_text('.weight')
    p.screenshot(path='/tmp/home.png')
    tap('Recetas')
    tap('Recetas de diario')
    assert p.evaluate('defaults.length===107 && defaults.every(r=>batch(r)>0)')
    fill('find','salmon')
    assert p.locator('.card').count()==4
    p.screenshot(path='/tmp/med.png')
    fill('find','')
    p.locator('select').select_option(label='Arroces')
    assert p.locator('.card').count()==12
    tap('Precocinados')
    fill('find','gazpacho')
    p.locator('#catalog .item').first.tap()
    assert p.locator('#k').input_value()
    tap('Guardar producto y continuar')
    p.locator('footer button').first.tap()
    assert len(state()['products'])==1
    print('OK')
    ctx.close()
