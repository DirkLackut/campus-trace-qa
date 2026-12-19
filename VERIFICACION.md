# Verification record

## Current documentation and coverage check

The QA README is now in English and links to the product's project presentation, setup guide and real Cloud evidence. It documents the expected nested checkout, independent contract mode, controlled-provider integration, browser checks, trace adaptation and the scope of CI.

| Execution | Result | Coverage |
|---|---|---|
| npm test with the product and dependencies present | 23 passed, 0 failed, 0 skipped | Full local integrated suite. |
| A fresh isolated copy of the tracked QA files, node --test --test-reporter=spec | 6 passed, 0 failed, 17 skipped | Product-dependent tests are intentionally skipped. |
| GitHub Actions command: node --test test/contrato.test.cjs | Independent contract only | Does not check all 23 integrated cases or run UiPath. |

The current integrated check used the published product main containing the English README and participation record. No test logic or workflow was changed for this documentation update, and no Cloud executions were started. The previous records below are retained as development history; earlier totals and pending items do not supersede this current coverage statement.

## Historical verification notes (Spanish)

### Verificación local · 10 de diciembre de 2026

Antes de preparar la historia inicial de Git se ejecutó `npm test` con el producto presente: **16 aprobadas, 0 fallos, 0 omitidas**. Incluye reglas, integridad por ID, transiciones, scripts compilados de Maestro, diez CV, extracción real de sus PDF y rutas HTTP/Excel.

Se probó además una copia aislada del repositorio QA: **6 aprobadas, 0 fallos, 10 omitidas**. Son las seis pruebas independientes del contrato. Las diez integradas se omiten explícitamente porque requieren los archivos del producto. Esta ejecución comprueba la distribución independiente; no sustituye la suite completa.

Las pruebas de documentos detectan la presencia del producto antes de importar sus módulos. Si el producto existe pero faltan sus dependencias, la ejecución debe fallar y solicitar su instalación, no omitir silenciosamente los casos.

Pendiente: ejecución real en UiPath Community, medición de consumo y revisión semántica de las respuestas del agente. Las pruebas locales no acreditan estas integraciones.

Tras incorporar documentos bilingües: **17 aprobadas, 0 fallos, 0 omitidas**. La prueba PDF verifica las veinte versiones ES/EN. La prueba de traducción comprueba que los casos TC-004 y TC-010 continúen sin SQL y TC-008 conserve su mención ambigua. HTTP verifica los nombres de descarga por idioma. Navegador: 390 y 1280 px, contenido traducido y enlace Excel con idioma activo. Inspección independiente de los XLSX guardados: tres hojas, 10 registros, 6 preselecciones, tipos numéricos, filtros, cita original y traducción. Se renderizaron y revisaron los veinte PDF y las tablas de Excel.

## Verificación con Cloud · 10 de diciembre

La ejecución #4 en Maestro Automate terminó con diez lecturas y diez evaluaciones. verificar:traza reconstruye el lote desde las respuestas reales del Agent y los scripts del Flow; la traza de spans no exporta los resultados de los scripts. Solo se admite el orden del Loop secuencial de esta muestra. No acredita recuperación, PDF completo ni precisión general. Resultado: 6 preselecciones, 2 revisiones, 2 fuera, cero diferencias; verificar confirmó diez IDs y citas. npm test: 17 aprobadas, cero fallidas y cero omitidas. Evidencia sintética en el producto: docs/evidencia/lote-automate.json. Traza original en tmp, excluida de Git.

## Bloque RF-07

Se cubre guardado idempotente, conservación de nueve resultados, selección del ID perdido, bloqueo de cierre incompleto y asociación de una lectura reintentada al final por su ID. Suite: 19 aprobadas, cero fallidas u omitidas. Cloud #5 con fallo sintético antes del agente recuperó TC-007 al final, conservó diez resultados únicos y dio balance adaptado 6/2/2 sin diferencias. La recuperación no equivale a persistencia entre instancias. El nuevo adaptador usa el input del AgentRun en lugar de confiar en el orden temporal.

## Integración documental y asistente

Actualización de cierre del 11 de diciembre: npm test con producto presente, **23 aprobadas, cero fallidas y cero omitidas**, incluyendo negativa contextual e historial. Producto y QA integrados en main por solicitud de Dirk; QA PR #3, #2 y #1 fusionados, integración funcional d96b14517dafb13700be8241990b552bf91b80ae. El árbol integrado coincide con 7541d38, sin cambios funcionales durante el merge. La evidencia Cloud y la entrega del formulario se conservan en producto. Los recuentos anteriores de este documento son históricos.

22 aprobadas, cero fallidas u omitidas. Nuevas pruebas de citas, datos desconocidos, confirmación, revisión obsoleta, exportación de ficha y aislamiento del historial. Chrome verificó revisión PDF, confirmación, Excel y chat a 390/1280 px en ES/EN y con teclado, usando proveedor controlado. El producto ejecutó por separado los diez PDF completos con UiPath real, dos consultas HTTP con historial y un documento ajeno adversario. La normalización cerrada de claves ES/EN se comprobó contra la última respuesta real inglesa guardada. Ver producto docs/pdf-asistente.md y docs/evidencia.
