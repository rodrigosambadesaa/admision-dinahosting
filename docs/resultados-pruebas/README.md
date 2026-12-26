# Resultados de la validación externa de Fibonacci

**Resultado: 2.020 de 2.020 casos correctos (100 %), sin fallos.**

- Revisión evaluada: [`a89762b`](https://github.com/rodrigosambadesaa/admision-dinahosting/commit/a89762b3555077ec555af813903ecd587519dde0).
- JavaScript: 30 de noviembre de 2026.
- PHP: 1 de diciembre de 2026 (fecha UTC registrada en el entorno de ejecución).
- Publicación del informe: 26 de diciembre de 2026.
- Todos los intervalos se interpretan en UTC.

En el momento de publicar estos resultados se comprobó que la revisión previa de `master` (`ff7516a`) solo introducía cambios de documentación respecto a la revisión evaluada. No se modificó la implementación durante la validación externa.

## Resultados por categoría

| Categoría | PHP | JavaScript | Total |
| --- | ---: | ---: | ---: |
| Mes completo | 132/132 | 132/132 | 264/264 |
| Mes invertido | 132/132 | 132/132 | 264/264 |
| Casos especiales | 9/9 | 9/9 | 18/18 |
| Límites exactos | 216/216 | 216/216 | 432/432 |
| Intervalos aleatorios | 500/500 | 500/500 | 1.000/1.000 |
| Entradas inválidas | 10/10 | 10/10 | 20/20 |
| Casos adicionales | 11/11 | 11/11 | 22/22 |
| **Total** | **1.010/1.010** | **1.010/1.010** | **2.020/2.020** |
| **Fallos** | **0** | **0** | **0** |

En ambos lenguajes se empleó el mismo conjunto de 1.010 casos; los 1.000 intervalos válidos produjeron el resultado esperado y las 10 entradas inválidas se rechazaron correctamente. Un caso inválido cuenta como superado cuando se rechaza conforme a lo previsto.

### Comprobaciones automáticas adicionales

| Comprobación | PHP | JavaScript |
| --- | ---: | ---: |
| Mes vigente | 1.000/1.000 | 1/1 |
| Año vigente | 1.000/1.000 | 1/1 |

Las comprobaciones de PHP se realizaron dentro de las invocaciones CLI con entradas válidas, y las de JavaScript fuera de los 1.010 casos. No se contabilizan como casos independientes en el total principal.

## Evidencias completas

- [Registro de PHP](pruebas_admision_dinahosting_PHP.txt): 1.010 invocaciones reales del CLI, con cada entrada, resultado esperado, salida JSON real o error, código de salida y verificaciones automáticas. PHP 8.4.24 CLI; oráculo independiente en Python con fechas UTC y enteros de precisión arbitraria. Se verificaron los hashes Git SHA-1 de los 13 archivos PHP antes de ejecutar.
- [Listado de JavaScript](pruebas_admision_dinahosting.txt): los 1.010 casos, con las entradas y los resultados esperados recalculados de forma determinista con Python, y el estado según el resumen de ejecución original de JavaScript. No constituye una captura individual de stdout.

Se conservan los dos TXT originales sin modificaciones. Al preparar la publicación se contrastaron los identificadores, las categorías, ambas fechas y el resultado esperado de cada caso entre los dos registros: **1.010/1.010 coincidencias**.

## Casos representativos

| Inicio UTC | Fin UTC | Fibonacci esperados |
| --- | --- | --- |
| 1969-12-31 23:59:59 | 1970-01-01 00:00:02 | 0, 1, 1, 2 |
| 1970-01-01 00:00:01 | 1970-01-01 00:00:01 | 1, 1 |
| 2026-01-01 00:00:00 | 2026-12-31 23:59:59 | Ninguno |
| 2028-03-10 14:38:23 | 2028-03-10 14:38:23 | 1836311903 |
| 2028-03-10 14:38:24 | 2028-03-10 14:38:24 | Ninguno |
| 2064-02-01 00:00:00 | 2064-02-29 23:59:59 | 2971215073 |
| 2122-05-01 00:00:00 | 2122-05-31 23:59:59 | 4807526976 |
| 2023-02-29 00:00:00 | 2026-01-01 00:00:00 | Rechazo de entrada |

También se verificaron rangos anteriores a 1970, el umbral de 32 bits de 2038, el año 9999 y la normalización de intervalos invertidos.

## Alcance y limitaciones

El informe recoge una validación funcional histórica del cálculo de Fibonacci, no una certificación de ausencia de errores ni de seguridad. Las fechas relativas al mes y al año vigentes dependen de la fecha de cada ejecución. Los resultados son independientes de las pruebas automatizadas mantenidas en [`tests/`](../../tests/) y de los workflows de CI del repositorio. La publicación no implica que se hayan vuelto a ejecutar esos workflows ni que se haya ampliado la cobertura a otros ejercicios de la prueba técnica.

## Integridad de los informes

SHA-256 de los archivos originales, conservados en la publicación:

```text
0152c38d20f76c468add6dce5f52279d5b927b573c508382500a6d9c2ef9b126  pruebas_admision_dinahosting_PHP.txt
1a28a8241c3ad4677a8d543a635034afe797c81445b55479ae36aac18d36d257  pruebas_admision_dinahosting.txt
```
