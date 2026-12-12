"""Genera assets/foods.js desde el CSV descomprimido de USDA FDC SR Legacy."""
import csv, json, sys
from pathlib import Path

rows = """
Verduras
170457 🍅 Tomate|unidad=123,taza=180
168409 🥒 Pepino
170427 🫑 Pimiento verde
169230 🧄 Ajo|diente=3
170000 🧅 Cebolla
170393 🥕 Zanahoria
170026 🥔 Patata cruda
168462 🥬 Espinacas crudas
168448 🎃 Calabaza cruda
169228 🍆 Berenjena
169247 🥬 Lechuga romana
169251 🍄 Champiñón
169291 🥒 Calabacín
170108 🫑 Pimiento rojo
170379 🥦 Brócoli
170419 🫛 Guisantes crudos
Fruta
167746 🍋 Limón
167762 🍓 Fresa
169094 🫒 Aceitunas negras
170187 🌰 Nueces
170567 🌰 Almendras
171705 🥑 Aguacate
173944 🍌 Plátano|unidad=118
Legumbres
175203 🫘 Alubias blancas cocidas
172420 🫘 Lentejas secas
172421 🫘 Lentejas cocidas|taza=198
173756 🫘 Garbanzos secos
173757 🫘 Garbanzos cocidos|taza=164
Pan y cereales
168917 🌾 Quinoa cocida
169737 🍝 Pasta cocida
173904 🌾 Avena en copos
172675 🥖 Pan de barra
168877 🍚 Arroz crudo
168878 🍚 Arroz cocido|taza=158
Carne y pescado
171955 🐟 Bacalao crudo
173709 🐟 Atún al natural escurrido
174217 🦪 Mejillones cocidos
175139 🐟 Sardinas en aceite escurridas
175180 🦐 Gambas cocidas
168282 🥩 Jamón serrano (aprox.)
171477 🍗 Pechuga de pollo asada
175167 🐟 Salmón crudo
Huevos y lácteos
170845 🧀 Mozzarella
171247 🧀 Parmesano
173420 🧀 Queso feta
171287 🥚 Huevo crudo|unidad=50
171284 🥛 Yogur natural|taza=245
171265 🥛 Leche entera|taza=244,ml=1.031
Aceites y aliños
169640 🍯 Miel
171413 🫒 Aceite de oliva|cucharada=13.5,cucharadita=4.5,taza=216,ml=0.913
172240 🍾 Vinagre de vino|cucharada=14.9,cucharadita=5,taza=239
Bebidas
168746 🍺 Cerveza|ml=1.004,lata=356
173190 🍷 Vino tinto|ml=0.994,copa=147
"""
with (Path(sys.argv[1])/'food_nutrient.csv').open() as f:
    kcal = {r['fdc_id']:float(r['amount']) for r in csv.DictReader(f) if r['nutrient_id']=='1008'}
foods = {}
for row in rows.strip().splitlines():
    if not row[0].isdigit():
        category = row
        continue
    code, icon, name = row.split(' ',2)
    name, _, measures = name.partition('|')
    units = {'g':1}
    for pair in filter(bool, measures.split(',')):
        key,value = pair.split('=')
        units[key] = float(value)
    foods[code] = dict(id=code,n=name,icon=icon,cat=category,k=kcal[code],u=units,source='USDA FDC '+code)
Path('assets/foods.js').write_text('const foods = '+json.dumps(foods,ensure_ascii=False,indent=2))
