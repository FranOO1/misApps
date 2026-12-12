# Biblioteca instalada en Mi Dieta 2.0

## Inventario del 12 de diciembre de 2026

La biblioteca de ingredientes tiene **16.061 fichas**. Se pueden usar por separado, dentro de una receta o como extra. Los 121 ingredientes iniciales se integran por identificador FDC, sin contarlos dos veces. El recetario reúne 223 opciones (7 originales, 164 variantes de 41 familias y 52 incorporaciones). Las fotos son ilustrativas y algunas variantes comparten foto. Los 861 productos de Precocinados y bebidas son un catálogo adicional, fuera del recuento de ingredientes. La consulta en línea y los registros privados tampoco se cuentan.

| Fuente | Versión | Fichas tras importar | Condiciones |
|---|---|---:|---|
| USDA FoodData Central, Foundation Foods | JSON 2026-10-29 | 374 | Dominio público, CC0 |
| USDA SR Legacy | CSV 2018-04 | 7.440 | Dominio público, CC0 |
| USDA FNDDS | CSV 2024-10-31 | 5.347 | Dominio público, CC0 |
| Public Health England, McCance and Widdowson, CoFID | 2021 | 2.846 | Open Government Licence v3.0 |
| Colaboradores de Open Food Facts | Consulta del 12-12-2026 | 54 | ODbL 1.0, contenidos individuales DbCL 1.0, imágenes CC BY-SA |

[USDA, descargas](https://fdc.nal.usda.gov/download-datasets) · [Licencia USDA](https://fdc.nal.usda.gov/api-guide) · [CoFID](https://www.gov.uk/government/publications/composition-of-foods-integrated-dataset-cofid) · [OGL v3.0](https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/) · [Open Food Facts](https://world.openfoodfacts.org/terms-of-use) · [ODbL](https://opendatacommons.org/licenses/odbl/1-0/)

Contains public sector information licensed under the Open Government Licence v3.0. Las bases derivadas de Open Food Facts en assets/spain.js y assets/prepared.js se distribuyen bajo ODbL 1.0, © colaboradores de Open Food Facts. Las fotos externas se solicitan por URL cuando hay red. Las ilustraciones de platos se generaron para esta app. Los iconos de categoría son caracteres emoji del sistema.

[Consorcio BEDCA y AESAN](https://www.bedca.net/bdpub/) indica «todos los derechos reservados». No se redistribuyen sus fichas. Se revisó también [ANSES-Ciqual](https://www.data.gouv.fr/datasets/table-de-composition-nutritionnelle-des-aliments-ciqual/), con licencia abierta, pero el enlace de descarga XML 2020 del registro consultado no entregó el archivo. La fuente europea genérica incluida es CoFID. Para cocina española hay también productos de marca distribuidos en España. No hay un convenio de datos directo con supermercados.

## Reconstrucción

Desde MiDieta, usa Python 3.11 o posterior con openpyxl, curl, unzip y sha256sum. Usa una carpeta temporal vacía para cada edición. Los archivos grandes de origen quedan fuera del repositorio.

    python -m pip install openpyxl
    bash data/rebuild.sh /tmp/midieta-fuentes
    python data/spain.py /tmp/midieta-off
    python data/brands.py /tmp/midieta-off
    node data/check.js

El script de datos oficiales fija URLs y sumas SHA-256. Para cambiar de edición revisa las columnas y sustituye los hashes tras verificar los ficheros. La API de Open Food Facts es mutable. Se conservan las 54 filas seleccionadas y sus códigos. Si desaparece una ficha de la respuesta, el proceso falla para permitir revisión antes de sustituirla. Para consultar datos nuevos emplea un directorio de caché distinto. La receta de reconstrucción de los 861 productos anteriores está en README.md.

## Criterios

- Cada registro de assets/library.js contiene nombre español, nombre de origen, kcal por 100 g, grupo, conjunto y factores por medida. La clave es el fdc_id o el Food Code británico con prefijo UK. En Foundation se prioriza energía de Atwater específica (2048), después 1008 y después 2047. En FNDDS el código de nutriente publicado es 208. CoFID usa la columna de kcal de la hoja 1.3. No se estiman valores a partir de macronutrientes. Se excluyen fichas sin energía numérica, controles e indicaciones de alimentación infantil. Los ceros válidos se conservan.
- Se descartan coincidencias de nombre de origen normalizado o de nombre visible normalizado con iguales kcal y medidas. Se preservan diferencias de composición, preparación y equivalencias. La deduplicación es conservadora y pueden existir alimentos muy parecidos de distintos países. Las categorías proceden de USDA, WWEIA y CoFID con ajustes para los cortes y legumbres. Los subgrupos de búsqueda se asignan por palabras del nombre.
- Las medidas convierten gram_weight dividido por la cantidad de la ficha. Para ml se usa la masa por onza líquida estadounidense y 29,5735295625 ml por onza, o el volumen documentado de la taza en el catálogo inicial. No se equiparan ml con gramos. El aguacate entero corresponde a 201 g de parte comestible según SR 171705. Los botones de ml son volúmenes rápidos editables. Las raciones y cantidades de las recetas son propuestas culinarias. El peso de la olla debe excluir el recipiente.
- El glosario data/es.json incluye traducciones automáticas de fragmentos mediante [Helsinki-NLP/opus-mt-en-es](https://huggingface.co/Helsinki-NLP/opus-mt-en-es). Se aplican correcciones gastronómicas en data/terms.txt y nombres específicos por ID en data/names.txt. No se ha revisado manualmente cada traducción. La pantalla de cantidad y el editor permiten consultar el original y la fuente. Para nuevos términos el importador genera /tmp/missing.json. Se pueden añadir manualmente o ejecutar data/translate.py con el directorio del modelo y ese JSON, revisar el diff y regenerar. El paso opcional usa ctranslate2 y sentencepiece, con el modelo convertido en ct y los archivos source.spm y target.spm en opus. No se requiere un traductor en el teléfono.
- Los productos se reconocen por código. Open Food Facts es colaborativa y puede contener errores. El usuario confirma los gramos o ml de **un envase**, incluso si el formato publicado indica un multipack. Sus correcciones prevalecen localmente. Los datos del fabricante en la etiqueta son la referencia prioritaria. El peso neto y el escurrido son diferentes.

## Límites de cobertura

Las búsquedas de prueba están en smoke.py. Secreto, presa y pluma ibéricos, carne mixta, salchichón, panko, harissa, zaatar y natillas tienen ejemplos comerciales, sin que estos valores representen a toda una categoría. No hay una tabla genérica española completa por corte, curación o porcentaje de grasa. Hay polenta hidratada y lenteja roja seca y cocida. Las fichas de Aldi, Dia, Mercadona y otras marcas dependen de la cobertura de Open Food Facts y del código concreto. No se verificaron físicamente los envases Milsani, Hacendado o Dia. Si falta una medida, define el peso o volumen propio. Si falta una variante, crea el ingrediente desde el buscador con los datos de su etiqueta.
