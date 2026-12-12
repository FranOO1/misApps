"""Extract a compact ODbL catalog from Open Food Facts Search API pages."""
import json,sys,html
from pathlib import Path
products={}
for path in sys.argv[1:]:
    for p in json.loads(Path(path).read_text())['hits']:
        n=p.get('product_name_es') or p.get('product_name')
        k=p.get('nutriments',{}).get('energy-kcal_100g')
        drink=Path(path).name in {'sodas','iced-teas','fruit-juices','energy-drinks','plant-milks','iced-coffees'}
        if not n or k is None or not 0<=k<=(160 if drink else 900): continue
        brand=(p.get('brands') or [''])[0].removeprefix('xx:')
        products[p['code']]=[html.unescape(n),html.unescape(brand),k,p.get('image_front_small_url')]+(['Bebidas'] if drink else [])
Path('assets/prepared.js').write_text('const prepared = '+json.dumps(products,ensure_ascii=False,indent=1))
print(len(products))
