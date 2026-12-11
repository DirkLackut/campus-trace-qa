const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const options={skip:!fs.existsSync(path.join(__dirname,'../../servidor.cjs'))};
test('RF-12/13/15 · analizar, confirmar ficha, exportar y consultar sin mezclar fuentes',options,async()=>{
 const {createServer}=require('../../servidor.cjs');const calls=[];
 const raw={fueraDeAlcance:false,esCV:true,nombre:'Lucía Prado',promedio:'78',egreso:'2026',fuenteNombre:'Lucía Prado',fuentePromedio:'Promedio: 78/100',fuenteEgreso:'Egreso: 2026',nivel:'ausente',cita:'',respuesta:'Falta evidencia de SQL.',fuentes:[]};
 // El nombre se obtiene de la muestra, nunca de una expectativa de proveedor.
 raw.nombre=require('../../candidatos.cjs')[9].nombre;raw.fuenteNombre=raw.nombre;
 const server=createServer({iaRunner:async q=>{calls.push(q);return q.pregunta==='Turismo ajeno'?{fueraDeAlcance:true,respuesta:'Tokio',fuentes:[]}:raw;}});await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const base='http://127.0.0.1:'+server.address().port;
 const post=async(p,b)=>{const r=await fetch(base+p,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(b)});return {status:r.status,data:await r.json()};};
 const job=async input=>{const j=await post('/api/ia/jobs',input);assert.equal(j.status,202);for(let i=0;i<20;i++){const r=await(await fetch(base+'/api/ia/jobs/'+j.data.jobId)).json();if(r.estado!=='en_curso')return r;await new Promise(r=>setTimeout(r,10));}throw Error('Job pendiente');};
 try{
  const pdf=await(await fetch(base+'/api/pdf',{method:'POST',body:fs.readFileSync(path.join(__dirname,'../../diseno/cv/TC-010.pdf'))})).json();
  assert.equal((await post('/api/ia/jobs',{accion:'analizar',documentoId:pdf.documentoId})).status,400);
  const result=await job({accion:'analizar',documentoId:pdf.documentoId,ficticio:true});assert.equal(result.estado,'completado');
  const values={documentoId:pdf.documentoId,revisionId:result.resultado.revisionId,nombre:raw.nombre,promedio:78,egreso:2026,confirmado:true};
  assert.equal((await post('/api/documentos/confirmar',{...values,revisionId:'otra'})).status,400);
  const confirmed=await post('/api/documentos/confirmar',values);assert.equal(confirmed.status,200);assert.equal(confirmed.data.resultado.estado,'fuera');
  const download=await fetch(base+'/api/excel?documento='+pdf.documentoId+'&lang=en');assert.equal(download.status,200);
  const chat=await job({accion:'consultar',documentoId:pdf.documentoId,pregunta:'¿Qué debo revisar?',ficticio:true,lang:'es'});assert.equal(chat.estado,'completado');
  await job({accion:'consultar',documentoId:pdf.documentoId,pregunta:'¿Y el promedio?',ficticio:true});assert.equal(calls.at(-1).historial.length,2);
  const fuera=await job({accion:'consultar',documentoId:pdf.documentoId,pregunta:'Turismo ajeno',ficticio:true});
  assert.equal(fuera.resultado.fueraDeAlcance,true);assert.doesNotMatch(fuera.resultado.respuesta,/Tokio/);
  await job({accion:'consultar',documentoId:pdf.documentoId,pregunta:'¿Sigue siendo 78?',ficticio:true});
  assert.equal(calls.at(-1).historial.length,4);assert.ok(calls.at(-1).historial.every(m=>!/Turismo|Tokio/.test(m.texto)));
  await job({accion:'consultar',candidatoId:'TC-001',pregunta:'Explain this record.',ficticio:true,lang:'en'});assert.equal(calls.at(-1).historial.length,0);
  assert.equal((await fetch(base+'/api/excel?documento=inexistente')).status,404);
 }finally{await new Promise(r=>server.close(r));}
});
