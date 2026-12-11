# Verificación local · 10 de diciembre de 2026

Antes de preparar la historia inicial de Git se ejecutó `npm test` con el producto presente: **16 aprobadas, 0 fallos, 0 omitidas**. Incluye reglas, integridad por ID, transiciones, scripts compilados de Maestro, diez CV, extracción real de sus PDF y rutas HTTP/Excel.

Se probó además una copia aislada del repositorio QA: **6 aprobadas, 0 fallos, 10 omitidas**. Son las seis pruebas independientes del contrato. Las diez integradas se omiten explícitamente porque requieren los archivos del producto. Esta ejecución comprueba la distribución independiente; no sustituye la suite completa.

Las pruebas de documentos detectan la presencia del producto antes de importar sus módulos. Si el producto existe pero faltan sus dependencias, la ejecución debe fallar y solicitar su instalación, no omitir silenciosamente los casos.

Pendiente: ejecución real en UiPath Community, medición de consumo y revisión semántica de las respuestas del agente. Las pruebas locales no acreditan estas integraciones.

Tras incorporar documentos bilingües: **17 aprobadas, 0 fallos, 0 omitidas**. La prueba PDF verifica las veinte versiones ES/EN. La prueba de traducción comprueba que los casos TC-004 y TC-010 continúen sin SQL y TC-008 conserve su mención ambigua. HTTP verifica los nombres de descarga por idioma. Navegador: 390 y 1280 px, contenido traducido y enlace Excel con idioma activo. Inspección independiente de los XLSX guardados: tres hojas, 10 registros, 6 preselecciones, tipos numéricos, filtros, cita original y traducción. Se renderizaron y revisaron los veinte PDF y las tablas de Excel.

## Verificación con Cloud · 10 de diciembre

La ejecución #4 en Maestro Automate terminó con diez lecturas y diez evaluaciones. verificar:traza reconstruye el lote desde las respuestas reales del Agent y los scripts del Flow; la traza de spans no exporta los resultados de los scripts. Solo se admite el orden del Loop secuencial de esta muestra. No acredita recuperación, PDF completo ni precisión general. Resultado: 6 preselecciones, 2 revisiones, 2 fuera, cero diferencias; verificar confirmó diez IDs y citas. npm test: 17 aprobadas, cero fallidas y cero omitidas. Evidencia sintética en el producto: docs/evidencia/lote-automate.json. Traza original en tmp, excluida de Git.
