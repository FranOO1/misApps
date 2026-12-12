# Mi Dieta

Aplicación Android 8 o posterior. Usa Android System WebView actualizado. Los recursos y el diario (localStorage) se alojan en el dispositivo. Desinstalar la aplicación o borrar sus datos elimina los registros. La cámara se solicita solo al escanear. Open Food Facts recibe el código consultado y sirve las fotos remotas cuando hay conexión.

## Uso

En Recetas, toca una tarjeta para editarla. «Guardar receta» crea una versión personal o actualiza la tuya. «Usar en mi plato» lleva los cambios al registro sin modificar la receta guardada. El peso cocinado es el peso neto de todo el plato. Los extras se suman después de calcular la porción. Los favoritos y recientes conservan la composición registrada.

En Hoy, pulsa la fecha para cambiar de día. En Progreso las semanas comienzan en lunes. El peso inicial y los objetivos se configuran en Ajustes.

## Compilación y pruebas

Con JDK 17 o superior, Android SDK Platform 35, Build Tools 35.0.0 y ANDROID_HOME definido, ejecuta desde MiDieta:

    bash build.sh

El resultado es MiDieta.apk de prueba. Se genera una clave temporal salvo que se indique KEYSTORE con una ruta externa persistente (contraseña de desarrollo android). Para actualizar sin perder datos se necesita la misma clave. El script también acepta BUILD_TOOLS, ANDROID_JAR y ECJ para herramientas independientes.

Ejecuta python smoke.py con Playwright para Python y Chromium en /usr/bin/chromium. Usa un perfil temporal sin red y simula el origen de los archivos locales a 393 × 851 px. La cámara, la instalación y la consulta real de productos requieren pruebas en dispositivo.

## Fuentes

- [USDA FoodData Central, SR Legacy](https://fdc.nal.usda.gov/fdc-datasets/FoodData_Central_sr_legacy_food_csv_2018-04.zip), dominio público. Ejecuta python catalog.py RUTA_CSV con el directorio descomprimido. Nutriente 1008 por 100 g. Las medidas se basan en food_portion, con redondeos y conversión de fl oz estadounidense a 29,57 ml. La lata USDA corresponde a 356 g y la copa a 147 g. Jamón serrano usa como aproximación jamón curado americano magro FDC 168282.
- [Open Food Facts](https://world.openfoodfacts.org/terms-of-use), datos ODbL y fotos CC BY-SA de sus colaboradores. Comprueba en la etiqueta la base de cálculo sugerida.
- Quagga2 1.8.4, licencia en LICENSE-quagga. Fotografías ilustrativas generadas para la aplicación y miniaturas de ingredientes mediante emoji del sistema.
