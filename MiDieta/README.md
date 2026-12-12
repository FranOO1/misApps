# Mi Dieta

Aplicación Android 8 o posterior. Usa Android System WebView actualizado. Los recursos y el diario (localStorage) se alojan en el dispositivo. Desinstalar la aplicación o borrar sus datos elimina los registros. La cámara se solicita solo al escanear. Open Food Facts recibe el código consultado y sirve las fotos remotas cuando hay conexión.

## Versión 2.0

Hay 16.061 fichas de ingredientes, incluidas 54 referencias de marca, y 223 recetas con sus variantes. Consulta [fuentes, licencias, actualización y límites de cobertura](SOURCES.md). La biblioteca forma parte del APK. No se necesita red para buscar en ella.

En Hoy → Añadir comida → Ingrediente puedes buscar, filtrar por categoría y tipo, o crear una ficha. Para los productos confirma el contenido de un solo envase. Al añadir una comida a Favoritos, el botón Añadir repite esa cantidad. Toca su nombre para ajustarla. Las recetas guardan raciones o piezas y admiten peso neto cocinado en gramos. «Ajustar mi plato» permite excluir ingredientes, sumar extras y guardar ese plato como una receta independiente. Si cambias la composición de una porción medida en gramos, la referencia sigue siendo el peso inicial del lote.

En Ajustes → Exportar copia, elige dónde guardar MiDieta.json. El archivo contiene datos privados sin cifrar. En el teléfono de destino abre Ajustes → Importar copia, selecciona el archivo y confirma la sustitución. La importación no fusiona diarios. La biblioteca de origen viene con la aplicación. Haz una copia antes de desinstalar o cambiar de dispositivo.

## Uso

En Recetas, toca una tarjeta para editarla. «Guardar receta» crea una versión personal o actualiza la tuya. «Ajustar mi plato» lleva los cambios al registro sin modificar la receta guardada. El peso cocinado es el peso neto de todo el plato. Los extras se suman después de calcular la porción. Los favoritos y recientes conservan la composición registrada.

En Hoy, pulsa la fecha para cambiar de día. En Progreso las semanas comienzan en lunes. El peso inicial y los objetivos se configuran en Ajustes.

## Compilación y pruebas

Con JDK 17 o superior, Android SDK Platform 35, Build Tools 35.0.0 y ANDROID_HOME definido, ejecuta desde MiDieta:

    bash build.sh

El resultado es MiDieta.apk de prueba. Se genera una clave temporal salvo que se indique KEYSTORE con una ruta externa persistente (contraseña de desarrollo android). Para actualizar sin perder datos se necesita la misma clave. El script también acepta BUILD_TOOLS, ANDROID_JAR y ECJ para herramientas independientes.

Ejecuta python smoke.py con Playwright para Python y Chromium en /usr/bin/chromium. Usa un perfil temporal sin red y simula el origen de los archivos locales a 393 × 851 px. La cámara, la instalación y la consulta real de productos requieren pruebas en dispositivo.

## Fuentes

- [USDA FoodData Central, SR Legacy](https://fdc.nal.usda.gov/fdc-datasets/FoodData_Central_sr_legacy_food_csv_2018-04.zip), dominio público. Ejecuta python catalog.py RUTA_CSV con el directorio descomprimido. Nutriente 1008 por 100 g. Las medidas se basan en food_portion, con redondeos y conversión de fl oz estadounidense a 29,57 ml. La lata USDA corresponde a 356 g y la copa a 147 g. La ficha histórica de jamón serrano aproximado FDC 168282 es jamón curado americano magro. Las recetas nuevas de jamón serrano usan una referencia española de Open Food Facts.
- [Open Food Facts](https://world.openfoodfacts.org/terms-of-use), datos ODbL y fotos CC BY-SA de sus colaboradores. Comprueba en la etiqueta la base de cálculo sugerida.
- Quagga2 1.8.4, licencia en LICENSE-quagga. Fotografías ilustrativas generadas para la aplicación y miniaturas de ingredientes mediante emoji del sistema.

## Versión 1.1

Hoy muestra el último pesaje disponible, su diferencia respecto al inicio configurado o al primer pesaje, y la semana de la fecha elegida. El recetario de la versión 1.1 incluía 7 originales y 25 familias mediterráneas con 4 variantes cada una. Los pesos de estas variantes son orientativos por persona y las fotos ilustran cada familia.

En Precocinados se filtra localmente por nombre, marca y categoría. Al pulsar «Buscar más en Open Food Facts» se envía la consulta al servicio de búsqueda, limitada a platos preparados comercializados en España. Las fotos de productos se descargan cuando hay conexión. Revisa las kcal y si corresponden a 100 g, 100 ml o un envase antes de registrar.

La base derivada assets/prepared.js se distribuye bajo [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/), © colaboradores de Open Food Facts. Para actualizarla descarga las páginas 1 a 5 de https://search.openfoodfacts.org/search con q=countries:"en:spain" AND categories:"en:meals", langs=es, page_size=100, sort_by=-popularity_key y fields=code,product_name,product_name_es,brands,nutriments,image_front_small_url,categories. Ejecuta python prepared.py con las rutas de los JSON en orden.

## Actualizaciones desde 1.2

La app consulta version.json al arrancar y desde Ajustes. Descarga el APK solo tras confirmar y comprueba su SHA-256, paquete, versión superior y certificado antes de abrir el instalador. Android puede pedir permiso para instalar aplicaciones desde Mi Dieta. No desinstales la versión anterior.

Para activar Actions, configura MIDIETA_KEYSTORE_BASE64 en los secretos de Actions del repositorio con el contenido de la clave original codificado en base64. Es privado. No lo incluyas en Git ni en registros. La publicación se ejecuta en main al modificar MiDieta o desde Run workflow. El código de versión es 6 más el número de ejecución. La rama independiente midieta-stable publica el APK y sus metadatos juntos.

## Versión 1.3

Desde Añadir comida → Bebidas se pueden registrar cafés, refrescos y batidos, o buscar por marca. Los botones en ml son cantidades rápidas. Las conversiones desde gramos usan los pesos USDA por onza líquida o taza. Las bebidas preparadas de la sección Recetas se calculan por ración y sus ingredientes son editables.

El catálogo de la versión 1.3 incluía 121 ingredientes USDA y 171 recetas incluidas sus variantes. El buscador combina texto con categorías, muestra recuentos y admite búsquedas sin tildes. Open Food Facts permite consultar también ingredientes desde el editor. Revisa siempre si la base de la etiqueta corresponde a gramos, mililitros o envase.

Para regenerar los 861 productos locales añade a los archivos de prepared.py la primera página de cada categoría de bebidas con los mismos parámetros de orden, país y tamaño de página indicados arriba. Sustituye meals por sodas, iced-teas, fruit-juices, energy-drinks, plant-milks o iced-coffees y guarda cada respuesta con ese nombre sin extensión. Se incluyen productos de cero kcal. El contenido de la API cambia con el tiempo.
