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
Verduras
168389 🌱 Espárragos
168421 🥬 Col rizada
168482 🍠 Boniato crudo
169205 🌱 Alcachofa
169246 🌱 Puerro
169276 🌱 Rábano
169975 🥬 Repollo
169986 🥦 Coliflor
169988 🌱 Apio
169998 🌽 Maíz dulce crudo
Fruta
167755 🍓 Frambuesa
167765 🍉 Sandía
168153 🥝 Kiwi
169097 🍊 Naranja
169118 🍐 Pera
169124 🍍 Piña
169910 🥭 Mango
169928 🍑 Melocotón
171688 🍎 Manzana
171711 🫐 Arándanos
174683 🍇 Uvas
Semillas y frutos secos
170184 🥜 Pistachos
170554 🌱 Semillas de chía
Pan y cereales
169700 🌾 Cuscús cocido
169703 🍚 Arroz integral crudo
172684 🍞 Pan de centeno
172688 🍞 Pan integral
175036 🫓 Tortilla de maíz
Legumbres
172475 🧊 Tofu firme
173735 🫘 Alubias negras cocidas
Carne y pescado
168249 🥩 Solomillo de cerdo crudo
171077 🍗 Pechuga de pollo cruda
171496 🍗 Pechuga de pavo asada
174030 🥩 Ternera picada 10 % grasa cruda
174218 🐙 Pulpo crudo
174223 🦑 Calamar crudo
Huevos y lácteos
170851 🧀 Ricotta
170894 🥣 Yogur griego desnatado
173410 🧈 Mantequilla con sal
173435 🧀 Queso de cabra
171267 🥛 Leche semidesnatada 2 %|ml=1.031,taza=244
171269 🥛 Leche desnatada|ml=1.035,taza=245
Despensa
169655 🍬 Azúcar|cucharadita=4.2
169593 🍫 Cacao puro sin azúcar
170273 🍫 Chocolate negro 70–85 %
Bebidas
171890 ☕ Café solo americano|ml=1.001
171891 ☕ Café expreso (espresso)|ml=1.001
171889 ☕ Café descafeinado|ml=1.001
174125 ☕ Café expreso descafeinado|ml=1.001
171917 🍵 Té verde|ml=1.001
173227 🍵 Té negro|ml=1.001
174156 🌼 Infusión de manzanilla|ml=1.001
173647 💧 Agua|ml=1.001
174842 🫧 Agua con gas|ml=1.001
174852 🥤 Refresco de cola|ml=1.038
174850 🥤 Refresco de cola light|ml=1.001
174851 🥤 Refresco de cola sin cafeína|ml=1.038
174854 🍊 Refresco de naranja|ml=1.048
173205 🍋 Refresco de lima-limón|ml=1.042
173206 🥤 Sprite|ml=1.042
171869 🥤 Tónica|ml=1.031
174846 🥤 Ginger ale|ml=1.031
169098 🍊 Zumo de naranja natural|ml=1.048
173933 🍎 Zumo de manzana|ml=1.048
174832 🥛 Bebida de almendra sin azúcar|ml=1.107
172446 🥛 Bebida de soja|ml=1.035
174837 🥂 Vino blanco|ml=0.994,copa=147
168749 🍺 Cerveza ligera|ml=0.998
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
