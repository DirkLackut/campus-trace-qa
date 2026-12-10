const test=require("node:test"),assert=require("node:assert/strict");
const fs=require("node:fs"),path=require("node:path");
const presente=fs.existsSync(path.join(__dirname,"../../candidatos.cjs"));
const options={skip:!presente?"Producto no disponible en esta copia del repo QA":false};
const candidates=presente?require("../../candidatos.cjs"):null;
test("RF-11 · diez documentos completos conservan la evidencia del lote",options,()=>{
 assert.equal(candidates.length,10);
 for(const c of candidates){
  for(const k of ["nombre","correo","carrera","perfil","experiencia","proyecto","habilidades","cvTexto"])assert.ok(c[k].length>5,k);
  assert.ok(c.cvTexto.includes(c.resumen));
 }
 for(const id of ["TC-004","TC-010"])assert.doesNotMatch(candidates.find(c=>c.id===id).cvTexto,/\bSQL\b/i);
 assert.equal((candidates.find(c=>c.id==="TC-008").cvTexto.match(/SQL/g)||[]).length,1);
});

test("RF-11 · traducciones inglesas conservan hechos y ausencia de SQL",options,()=>{
 for(const c of candidates){
  for(const k of ["carrera","perfil","experiencia","proyecto","habilidades","resumen","cvTexto"])assert.ok(c.en[k].length>5,k);
  assert.ok(c.en.cvTexto.includes("Average: "+c.promedio+"/100"));
  assert.ok(c.en.cvTexto.includes("Graduation: "+c.egreso));
 }
 for(const id of ["TC-004","TC-010"])assert.doesNotMatch(candidates.find(c=>c.id===id).en.cvTexto,/\bSQL\b/i);
 assert.equal((candidates.find(c=>c.id==="TC-008").en.cvTexto.match(/SQL/g)||[]).length,1);
});
