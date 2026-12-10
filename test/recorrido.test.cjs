const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const {verificar}=require("../contrato.cjs"),referencia=require("../referencia.json");
const carpeta=process.env.CAMPUS_DISENO||path.join(__dirname,"../../diseno");
const presente=fs.existsSync(path.join(carpeta,"recorrido.js"));
const options={skip:!presente&&!process.env.CAMPUS_DISENO?"Mockup hermano no disponible en esta copia del repo":false};
function montar(){
 const elementos=new Map();function elemento(id){if(!elementos.has(id))elementos.set(id,{addEventListener(){},focus(){}});return elementos.get(id);}
 const ctx=vm.createContext({document:{documentElement:{},body:elemento("body"),querySelector:elemento}});
 for(const f of ["muestra.js","recorrido.js"])vm.runInContext(fs.readFileSync(path.join(carpeta,f),"utf8"),ctx);
 return {leer:exp=>JSON.parse(JSON.stringify(vm.runInContext(exp,ctx))),paso:op=>vm.runInContext("advance("+JSON.stringify(op)+")",ctx),escena:value=>elemento("#scenario").onchange({target:{value}}),idioma:()=>elemento("#language").onclick(),vista:()=>elemento("#vista").innerHTML};
}
test("RF-04/05 · precedencia académica y conservación de los motivos",options,()=>{
 const m=montar();
 for(const [promedio,egreso,estado,motivos] of [
  [78,2026,"fuera",["promedio_insuficiente","sql_ausente"]],
  [80,2026,"revision",["sql_ausente"]],
  [90,2025,"fuera",["egreso_fuera","sql_ausente"]]
 ]){
  const r=m.leer(`evaluarExpediente({id:"P",promedio:${promedio},egreso:${egreso},resumen:"Uso Excel.",evidencia:""})`);
  assert.equal(r.estado,estado);assert.deepEqual(r.motivos,motivos);
 }
 assert.deepEqual(m.leer("salidaMuestra()[9].motivos"),["promedio_insuficiente","sql_ausente"]);
});
test("RF-02/03/04/05 · diez resultados del mockup contra expectativas independientes",options,()=>{
 const m=montar(),entrada=m.leer("muestraCampus"),salida=m.leer("salidaMuestra()");
 assert.deepEqual(verificar(entrada,salida),[]);assert.deepEqual(salida.map(({id,estado})=>({id,estado})),referencia);
 assert.equal(entrada[3].resumen.includes("SQL"),false);assert.equal(salida[3].estado,"revision");
});
test("RF-04/08 · folio, derivación e idioma conservan expediente y cita",options,()=>{
 const m=montar();for(const p of ["prepare","start","next","next","balance","revision","ficha/3","refer"])m.paso(p);
 m.idioma();assert.match(m.vista(),/Referred for human review/);assert.match(m.vista(),/TC-004/);assert.match(m.vista(),/reportes de inventario en Excel/);
 m.paso("return");assert.equal(m.leer("S.page"),"revision");m.paso("balance");assert.equal(m.leer("S.page"),"balance");
});
for(const scenario of ["dup","api"])test("RF-06/07 · bloqueo y recuperación sin duplicar · "+scenario,options,()=>{
 const m=montar();m.escena(scenario);for(const p of ["start","next","next","balance"])m.paso(p);
 assert.equal(m.leer("S.finished"),false);assert.match(m.vista(),/Cierre bloqueado/);
 const prev=m.leer("S.rows").filter(r=>!["TC-004","TC-007"].includes(r.id));
 m.paso("recover");m.paso("balance");assert.equal(m.leer("S.finished"),true);
 const final=m.leer("S.rows");assert.deepEqual(verificar(m.leer("muestraCampus"),final),[]);
 for(const r of prev)assert.deepEqual(final.find(x=>x.id===r.id),r);
});
test("RF-01/09 · corrección de entrada y retorno de páginas de error",options,()=>{
 const m=montar();m.escena("invalid");assert.match(m.vista(),/Identificador repetido/);assert.doesNotMatch(m.vista(),/data-op="start"/);
 m.paso("correct");assert.match(m.vista(),/data-op="start"/);
 for(const s of ["p404","p503","offline"]){m.escena(s);assert.match(m.vista(),/404|503|Sin conexión/);m.paso(s==="p404"?"lotes":"resume");assert.equal(m.leer("S.page"),"lotes");}
});
