const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const file = path.join(__dirname, '../../PreseleccionSolution/Preseleccion/Preseleccion.flow');
test('RF-07 · conservar nueve, reintentar solo el ID perdido y guardar sin duplicados', {skip: !fs.existsSync(file)}, () => {
  const flow = JSON.parse(fs.readFileSync(file));
  const run = (id, vars) => JSON.parse(JSON.stringify(vm.runInNewContext(
    `(function(){${flow.nodes.find(n => n.id === id)?.inputs.script}})()`, {$vars:vars}, {timeout:1500})));
  const entrada = run('entrada', {});
  const salida = require('../../docs/evidencia/lote-automate.json').salida;
  const nueve = salida.filter(r => r.id !== 'TC-007');
  assert.deepEqual(run('pendientes', {entrada:{output:entrada}, resultados:nueve}).map(c => c.id), ['TC-007']);
  const reparado = run('guardarReintento', {resultados:nueve, evaluarReintento:{output:salida[6]}});
  assert.equal(reparado.length, 10);
  assert.deepEqual(run('guardarReintento', {resultados:reparado, evaluarReintento:{output:salida[6]}}), reparado);
  assert.deepEqual(run('pendientes', {entrada:{output:entrada}, resultados:reparado}), []);
  assert.throws(() => run('conciliar', {entrada:{output:entrada},resultados:nueve}), /conciliar/);
  assert.equal(run('conciliar', {entrada:{output:entrada},resultados:reparado}).salida.length, 10);
  for (const id of ['lectura','evaluar','lecturaReintento','evaluarReintento']) {
    const edge = flow.edges.find(e => e.sourceNodeId === id && e.sourcePort === 'error');
    assert.ok(edge, `Falta ruta de error ${id}`);
    assert.ok(flow.edges.some(e => e.sourceNodeId === edge.targetNodeId && e.targetPort === 'continue'));
  }
});
