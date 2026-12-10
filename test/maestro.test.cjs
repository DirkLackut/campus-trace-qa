const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const vm=require("node:vm");
const {verificar}=require("../contrato.cjs");
const referencia=require("../referencia.json");
const file=process.env.CAMPUS_FLOW||path.join(__dirname,"../../PreseleccionSolution/Preseleccion/Preseleccion.flow");
const options={skip:!fs.existsSync(file)&&!process.env.CAMPUS_FLOW?"Flow hermano no disponible":false};
function scripts(){
 const nodes=JSON.parse(fs.readFileSync(file,"utf8")).nodes;
 const read=id=>nodes.find(n=>n.id===id);
 assert.equal(read("expediente").type,"core.logic.loop");
 assert.equal(read("lectura").type,"uipath.agent.autonomous");
 assert.equal(read("lectura").parentId,"expediente");
 return (id,data={})=>JSON.parse(JSON.stringify(vm.runInNewContext("(function(){"+read(id).inputs.script+"})()",{$vars:data},{timeout:1500})));
}
test("RF-04/05/06 · scripts del Flow compilado sobre lecturas controladas",options,()=>{
 const run=scripts();
 const entrada=run("entrada");
 assert.equal(run("comprobarEntrada",{entrada:{output:entrada}}),10);
 const salida=entrada.map((c,i)=>{
  const nivel=i===3||i===9?"ausente":i===7?"ambiguo":"acreditado";
  return run("evaluar",{expediente:{currentItem:c},lectura:{output:{nivel,cita:nivel==="ausente"?"":c.resumen}}});
 });
 assert.deepEqual(salida.map(({id,estado})=>({id,estado})),referencia);
 assert.deepEqual(salida[9].motivos,["promedio_insuficiente","sql_ausente"]);
 const lote=run("conciliar",{entrada:{output:entrada},resultados:salida});
 assert.deepEqual(verificar(lote.entrada,lote.salida),[]);
 assert.throws(()=>run("conciliar",{entrada:{output:entrada},resultados:[...salida.slice(0,9),salida[0]]}),/conciliar/);
 assert.throws(()=>run("comprobarEntrada",{entrada:{output:[entrada[0],entrada[0]]}}),/identificadores/);
 assert.throws(()=>run("evaluar",{expediente:{currentItem:entrada[0]},lectura:{output:{nivel:"acreditado",cita:"Cita inventada"}}}),/Lectura inválida/);
});
