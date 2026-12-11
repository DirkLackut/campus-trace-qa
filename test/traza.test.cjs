const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const file = path.join(__dirname, '../../PreseleccionSolution/Preseleccion/Preseleccion.flow');
test('RF-07 · traza asocia TC-007 reintentado al final por ID, no por posición', {skip:!fs.existsSync(file)}, () => {
  const {adaptar} = require('../adaptar-traza.cjs');
  const lote = require('../../docs/evidencia/lote-automate.json');
  const flow = JSON.parse(fs.readFileSync(file));
  const span = (Name, attrs, extra={}) => ({Name, Attributes:JSON.stringify(attrs), ...extra});
  const trace = [span('process', {status:'Completed'}, {SpanType:'ProcessRun'}), span('conciliar', {status:'Completed'})];
  const order = [0,1,2,3,4,5,7,8,9,6];
  order.forEach((i, n) => {
    const nivel = i===3||i===9?'ausente':i===7?'ambiguo':'acreditado';
    trace.push(span('agent', {spanType:'AgentRun', input:{'iterator[0]':{item:lote.entrada[i]}}}, {Id:'parent'+i}));
    trace.push(span('Agent output', {output:{nivel,cita:lote.salida[i].evidencia||''}}, {ParentId:'parent'+i,StartTime:String(n).padStart(2,'0')}));
    trace.push(span(i===6?'lecturaReintento':'lectura',{status:'Completed'}));
    trace.push(span(i===6?'evaluarReintento':'evaluar',{status:'Completed'}));
  });
  assert.deepEqual(adaptar(trace, flow), lote);
  const corrupt = structuredClone(trace);
  corrupt.find(s=>s.Id==='parent6').Attributes = JSON.stringify({spanType:'AgentRun',input:{}});
  assert.throws(()=>adaptar(corrupt, flow), /Input del agente/);
});
