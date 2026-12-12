# campus-trace-qa

Repositorio Git local para las pruebas de Traza Campus. Node.js 22 o posterior. El contrato independiente no requiere descargar paquetes. Las pruebas integradas de PDF y Excel requieren instalar las dependencias del producto con `npm install` desde `campus-trace`.

**Integrado en main el 11 de diciembre de 2026:** PR #3 → #2 → #1, con autorización de Dirk. La suite completa previa al merge con el producto presente pasó **23 pruebas, cero fallidas y cero omitidas**. El árbol integrado coincide con la versión revisada 7541d38. Producto también está integrado en main. Los checks remotos contrato complementan la suite local; no acreditan por sí solos las llamadas Cloud.

- `npm test` ejecuta la suite. En la distribución de trabajo, la carpeta hermana `../diseno` habilita las pruebas del mockup. Con una copia aislada, la suite informa esos casos como omitidos. `CAMPUS_DISENO` permite exigir una ruta de diseño explícita.
- `npm run vigilar` en Windows observa las pruebas, el contrato y los archivos del mockup al desarrollar. Para una revisión puntual se usa `npm test`.
- `npm run verificar -- lote.json` comprueba una salida sintética exportada o adaptada desde Maestro. El formato es `{"entrada":[{"id":"TC-001","resumen":"Preparé consultas SQL."}],"salida":[{"id":"TC-001","estado":"preseleccion","evidencia":"consultas SQL"}]}`. Para revisión o fuera de criterio se admite evidencia nula. El comando devuelve fallo si hay pérdidas, duplicados, IDs ajenos, estados inválidos o citas preseleccionadas ausentes del texto. La suite comprueba por separado las decisiones esperadas del lote de referencia.
- El archivo de GitHub Actions ejecutará el contrato al publicar este repo y recibir un push o PR. La regla local de cierre también ejecuta las pruebas integradas del mockup. Una futura CI conjunta deberá disponer de ambas carpetas y fijar las revisiones que compara.

Los casos del navegador simulado ejercitan las transiciones y el contenido del mockup. El renderizado real, la calidad semántica de las citas y la ejecución de un agente de UiPath requieren evidencia adicional. La muestra de diez filas y su oráculo se mantienen por separado para detectar divergencias.

RF-15 comprueba que las consultas exigen una clasificación de alcance booleana. Una negativa devuelve el mensaje fijo del idioma activo, sin contenido ni citas ajenas, y no se guarda como contexto para futuras preguntas. Las respuestas permitidas siguen validando las fuentes. El proveedor controlado de estas pruebas verifica el contrato y la integración HTTP; la clasificación semántica real se registra por separado en el producto, docs/evidencia/alcance-asistente.json.
