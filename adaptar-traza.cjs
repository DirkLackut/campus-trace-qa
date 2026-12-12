const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');

const flowPath = path.join(__dirname, '../PreseleccionSolution/Preseleccion/Preseleccion.flow');

function scriptNode(flow, id, vars = {}) {
  const node = flow.nodes.find(n => n.id === id);
  if (!node?.inputs?.script) throw Error(`Falta el script ${id}`);
  return JSON.parse(JSON.stringify(vm.runInNewContext(
    `(function(){${node.inputs.script}})()`, { $vars: vars }, { timeout: 1500 }
  )));
}

function adaptar(trace, flow) {
  // Reconstrucción desde lecturas reales, asociadas por el ID del input del AgentRun.
  // Los spans no exportan los valores de salida de ScriptTask.
  if (!Array.isArray(trace)) throw Error('Traza inválida');
  const spans = trace.map(span => ({ ...span, attrs: JSON.parse(span.Attributes || '{}') }));
  const process = spans.find(span => span.SpanType === 'ProcessRun');
  if (process?.attrs.status !== 'Completed') throw Error('La ejecución no terminó correctamente');
  const entrada = scriptNode(flow, 'entrada');
  const salidas = spans.filter(span => span.Name === 'Agent output')
    .sort((a, b) => a.StartTime.localeCompare(b.StartTime));
  const counts = [['lectura','lecturaReintento'], ['evaluar','evaluarReintento']].map(names => spans.filter(span => names.includes(span.Name) && span.attrs.status === 'Completed').length);
  if (salidas.length !== entrada.length || counts.some(n => n !== entrada.length) ||
      !spans.some(span => span.Name === 'conciliar' && span.attrs.status === 'Completed')) {
    throw Error('La traza no acredita un resultado por expediente y conciliación');
  }
  const lecturas = new Map();
  for (const span of salidas) {
    const parent = spans.find(p => p.Id === span.ParentId && p.attrs.spanType === 'AgentRun');
    const candidate = Object.entries(parent?.attrs.input || {}).find(([k]) => /^iterator\[\d+\]$/.test(k))?.[1]?.item;
    const original = entrada.find(c => c.id === candidate?.id);
    if (!original || lecturas.has(candidate.id) || ['resumen','promedio','egreso'].some(k => candidate[k] !== original[k])) {
      throw Error('Input del agente ausente, repetido o distinto del expediente original');
    }
    lecturas.set(candidate.id, span.attrs.output);
  }
  const salida = entrada.map(candidate => scriptNode(flow, 'evaluar', {
    expediente: { currentItem: candidate }, lectura: { output: lecturas.get(candidate.id) }
  }));
  return { entrada, salida };
}

if (require.main === module) {
  try {
    const file = process.argv[2];
    if (!file) throw Error('Uso: npm run verificar:traza -- ruta/traza.json');
    const trace = JSON.parse(fs.readFileSync(file, 'utf8'));
    const flow = JSON.parse(fs.readFileSync(flowPath, 'utf8'));
    const lote = adaptar(trace, flow);
    const { verificar } = require('./contrato.cjs');
    const fallos = verificar(lote.entrada, lote.salida);
    if (fallos.length) throw Error(fallos.join('\n'));
    if (process.argv[3]) fs.writeFileSync(process.argv[3], JSON.stringify(lote, null, 2) + '\n');
    const ref = require('./referencia.json');
    const diferencias = lote.salida.filter((r, i) => r.id !== ref[i].id || r.estado !== ref[i].estado);
    console.log(JSON.stringify({ total: lote.salida.length, estados: lote.salida.reduce((a, r) => (a[r.estado]++, a), { preseleccion: 0, revision: 0, fuera: 0 }), diferencias }, null, 2));
    if (diferencias.length) process.exitCode = 1;
  } catch (e) { console.error(e.message); process.exitCode = 1; }
}

module.exports = { adaptar };
