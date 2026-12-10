# Verificación local · 10 de diciembre de 2026

Antes de preparar la historia inicial de Git se ejecutó `npm test` con el producto presente: **16 aprobadas, 0 fallos, 0 omitidas**. Incluye reglas, integridad por ID, transiciones, scripts compilados de Maestro, diez CV, extracción real de sus PDF y rutas HTTP/Excel.

Se probó además una copia aislada del repositorio QA: **6 aprobadas, 0 fallos, 10 omitidas**. Son las seis pruebas independientes del contrato. Las diez integradas se omiten explícitamente porque requieren los archivos del producto. Esta ejecución comprueba la distribución independiente; no sustituye la suite completa.

Las pruebas de documentos detectan la presencia del producto antes de importar sus módulos. Si el producto existe pero faltan sus dependencias, la ejecución debe fallar y solicitar su instalación, no omitir silenciosamente los casos.

Pendiente: ejecución real en UiPath Community, medición de consumo y revisión semántica de las respuestas del agente. Las pruebas locales no acreditan estas integraciones.

Tras incorporar documentos bilingües: **17 aprobadas, 0 fallos, 0 omitidas**. La prueba PDF verifica las veinte versiones ES/EN. La prueba de traducción comprueba que los casos TC-004 y TC-010 continúen sin SQL y TC-008 conserve su mención ambigua. HTTP verifica los nombres de descarga por idioma. Navegador: 390 y 1280 px, contenido traducido y enlace Excel con idioma activo. Inspección independiente de los XLSX guardados: tres hojas, 10 registros, 6 preselecciones, tipos numéricos, filtros, cita original y traducción. Se renderizaron y revisaron los veinte PDF y las tablas de Excel.
