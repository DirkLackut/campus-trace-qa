const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const presente=fs.existsSync(path.join(__dirname,"../../servidor.cjs"));
const options={skip:!presente?"Producto no disponible en esta copia del repo QA":false};
const {extractPdf,createServer,workbook}=presente?require("../../servidor.cjs"):{};
const candidates=presente?require("../../candidatos.cjs"):null;
test("RF-12 · extrae los diez PDF y conserva promedios, años y evidencia",options,async()=>{
 for(const lang of ["es","en"])for(const c of candidates){
  const r=await extractPdf(fs.readFileSync(path.join(__dirname,"../../diseno/cv",lang==="en"?"en":"",c.id+".pdf")));
  assert.equal(r.campos.promedio,c.promedio);assert.equal(r.campos.egreso,c.egreso);
  assert.equal(r.estado,"pendiente_revision");
  assert.ok(r.texto.replace(/\s+/g," ").includes(lang==="en"?c.en.resumen:c.resumen));
 }
 await assert.rejects(extractPdf(Buffer.from("texto falso")),/no es un PDF/);
});
test("RF-12/14 · rutas HTTP y exportación XLSX",options,async()=>{
 const server=createServer();await new Promise(r=>server.listen(0,"127.0.0.1",r));
 const base="http://127.0.0.1:"+server.address().port;
 try{
  assert.equal((await fetch(base+"/")).status,200);
  assert.equal((await fetch(base+"/missing.html")).status,404);
  const source=fs.readFileSync(path.join(__dirname,"../../diseno/cv/TC-010.pdf"));
  const result=await fetch(base+"/api/pdf",{method:"POST",body:source});
  assert.equal((await result.json()).campos.promedio,78);
  const excel=await workbook();assert.equal(Buffer.from(excel).subarray(0,2).toString(),"PK");
  for(const lang of ["es","en"]){
   const download=await fetch(base+"/api/excel?lang="+lang);
   assert.equal(download.status,200);
   assert.ok(download.headers.get("content-disposition").includes("campus-trace-"+lang+".xlsx"));
  }
 }finally{await new Promise(r=>server.close(r));}
});
