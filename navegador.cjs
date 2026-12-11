const {spawn}=require("node:child_process");
const {once}=require("node:events");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const os=require("node:os");
const path=require("node:path");
const {pathToFileURL}=require("node:url");
const dir=fs.mkdtempSync(path.join(os.tmpdir(),"traza-qa-"));
const browser=spawn(process.env.CAMPUS_BROWSER||"C:/Program Files/Google/Chrome/Application/chrome.exe",
 ["--headless","--no-first-run","--disable-extensions","--disable-gpu","--remote-debugging-pipe","--user-data-dir="+dir,"about:blank"],
 {stdio:["ignore","ignore","ignore","pipe","pipe"],windowsHide:true});
let buffer="",sequence=0,session;
const requests=new Map();
browser.stdio[4].on("data",chunk=>{
 buffer+=chunk.toString();
 let end;
 while((end=buffer.indexOf("\0"))>=0){
  const msg=JSON.parse(buffer.slice(0,end));buffer=buffer.slice(end+1);
  const resolve=requests.get(msg.id);
  if(resolve){requests.delete(msg.id);resolve(msg);}
 }
});
function call(method,params={},scope=session){
 const id=++sequence;
 const result=new Promise(resolve=>requests.set(id,resolve));
 browser.stdio[3].write(JSON.stringify({id,method,params,sessionId:scope})+"\0");
 return result.then(msg=>{if(msg.error)throw Error(msg.error.message);return msg.result;});
}
async function evaluate(expression){
 const r=await call("Runtime.evaluate",{expression,returnByValue:true,awaitPromise:true});
 if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);
 return r.result.value;
}
async function until(expression){
 for(let i=0;i<60;i++){if(await evaluate(expression))return;await new Promise(r=>setTimeout(r,60));}
 throw Error("Vista no disponible: "+expression);
}
async function main(){
 const {targetId}=await call("Target.createTarget",{url:"about:blank"});
 session=(await call("Target.attachToTarget",{targetId,flatten:true})).sessionId;
 const url=pathToFileURL(path.join(__dirname,"../diseno/inicio.html")).href;
 for(const width of [390,1280]){
  await call("Emulation.setDeviceMetricsOverride",{width,height:700,deviceScaleFactor:1,mobile:false});
  await call("Emulation.setEmulatedMedia",{features:[{name:"prefers-reduced-motion",value:width===390?"reduce":"no-preference"}]});
  await call("Page.navigate",{url});
  await until("document.querySelector('#leer')?.onclick && document.readyState==='complete'");
  assert.ok(await evaluate("document.documentElement.scrollWidth<=innerWidth"));
  await evaluate("window.scrollTo(0, document.documentElement.scrollHeight)");
  await until("window.scrollY > 0");
  assert.ok(await evaluate("Math.abs(document.querySelector('header').getBoundingClientRect().top)<1"),"Cabecera visible al desplazarse");
  await evaluate("window.scrollTo(0,0)");
  await until("document.querySelector('#escrito').textContent.endsWith('listo.')");
  await evaluate("document.querySelector('#leer').click()");
  await until("document.querySelector('#informe').textContent.includes('Falta evidencia de SQL')");
  assert.ok(await evaluate("document.querySelector('#informe').textContent.includes('Promedio inferior')"));
  if(width===1280 && process.argv.includes("--captura")){
   const shot=await call("Page.captureScreenshot",{format:"png"});
   fs.writeFileSync(path.join(__dirname,"../diseno/portada.png"),Buffer.from(shot.data,"base64"));
  }
  await evaluate("document.querySelector('#idioma').click();document.querySelector('[data-access]').click()");
  assert.ok(await evaluate("document.querySelector('dialog').open"));
  await call("Input.dispatchKeyEvent",{type:"keyDown",key:"Escape",code:"Escape",windowsVirtualKeyCode:27});
  await call("Input.dispatchKeyEvent",{type:"keyUp",key:"Escape",code:"Escape",windowsVirtualKeyCode:27});
  await until("!document.querySelector('dialog').open");
  await evaluate("document.querySelector('[data-access]').click();document.querySelector('#demoLink').focus()");
  await call("Input.dispatchKeyEvent",{type:"keyDown",key:"Enter",code:"Enter",windowsVirtualKeyCode:13});
  await call("Input.dispatchKeyEvent",{type:"keyUp",key:"Enter",code:"Enter",windowsVirtualKeyCode:13});
  await until("document.querySelector('#vista h1')?.textContent==='Screening batches'");
  assert.ok(await evaluate("document.documentElement.scrollWidth<=innerWidth"));
  console.log(width+"px · saludo, lectura, ES/EN, acceso por teclado y recorrido OK");
 }
}
async function printCVs(){
 if(!process.argv.includes("--pdf"))return;
 const targetDir=path.join(__dirname,"../diseno/cv");
 fs.mkdirSync(targetDir,{recursive:true});
 await call("Emulation.setDeviceMetricsOverride",{width:1000,height:1200,deviceScaleFactor:1,mobile:false});
 const pageUrl=pathToFileURL(path.join(__dirname,"../diseno/documentos.html")).href;
 for(const lang of ["es","en"])for(let i=1;i<=10;i++){
  const id="TC-"+String(i).padStart(3,"0");
  await call("Page.navigate",{url:pageUrl+"?id="+id+"&lang="+lang});
  await until("document.querySelector('#curriculo h2') && document.readyState==='complete'");
  const pdf=await call("Page.printToPDF",{printBackground:true,preferCSSPageSize:true});
  const folder=lang==="en"?path.join(targetDir,"en"):targetDir;
  fs.mkdirSync(folder,{recursive:true});
  fs.writeFileSync(path.join(folder,id+".pdf"),Buffer.from(pdf.data,"base64"));
  if(i===4&&lang==="es"){
   const shot=await call("Page.captureScreenshot",{format:"png",captureBeyondViewport:true});
   fs.writeFileSync(path.join(__dirname,"../diseno/curriculo.png"),Buffer.from(shot.data,"base64"));
  }
 }
 console.log("Diez CV en ES y diez en EN generados desde su vista imprimible.");
}
async function checkDocuments(){
 const {createServer}=require("../servidor.cjs");
 // Transporte controlado para probar UI; las pruebas reales de Cloud se registran aparte.
 const c=require('../candidatos.cjs')[9];
 const server=createServer({iaRunner:async q=>({fueraDeAlcance:false,esCV:true,nombre:c.nombre,promedio:'78',egreso:'2026',fuenteNombre:c.nombre,fuentePromedio:'Promedio: 78/100',fuenteEgreso:'Egreso: 2026',nivel:'ausente',cita:'',respuesta:q.idioma==='en'?'Review the average: 78/100. No SQL evidence.':'Revisa el promedio: 78/100. Falta evidencia de SQL.',fuentes:['Promedio: 78/100']})});
 await new Promise(resolve=>server.listen(0,"127.0.0.1",resolve));
 const url="http://127.0.0.1:"+server.address().port+"/documentos.html?id=TC-010";
 try{
  for(const width of [390,1280]){
   await call("Emulation.setDeviceMetricsOverride",{width,height:800,deviceScaleFactor:1,mobile:false});
   await call("Page.navigate",{url});
   await until("document.querySelector('#curriculo h2') && document.readyState==='complete'");
   assert.ok(await evaluate("document.documentElement.scrollWidth<=innerWidth"));
   const {root}=await call("DOM.getDocument");
   const {nodeId}=await call("DOM.querySelector",{nodeId:root.nodeId,selector:"#pdf"});
   await call("DOM.setFileInputFiles",{nodeId,files:[path.join(__dirname,"../diseno/cv/TC-010.pdf")]});
   await until("document.querySelector('#uploadStatus').textContent.includes('Texto extraído')");
   assert.ok(await evaluate("document.querySelector('#campos').textContent.includes('78')"));
   await evaluate("document.querySelector('#pdfFicticio').checked=true;document.querySelector('#analizarPDF').click()");
   await until("!document.querySelector('#revisionForm').hidden");
   assert.equal(await evaluate("document.querySelector('#revPromedio').value"),'78');
   await evaluate("document.querySelector('#revNombre').focus()");
   await call('Input.dispatchKeyEvent',{type:'keyDown',key:'Tab',code:'Tab',windowsVirtualKeyCode:9});
   await call('Input.dispatchKeyEvent',{type:'keyUp',key:'Tab',code:'Tab',windowsVirtualKeyCode:9});
   assert.equal(await evaluate('document.activeElement.id'),'srcNombre');
   await evaluate("document.querySelector('#confirmacion').checked=true;document.querySelector('#revisionForm').requestSubmit()");
   await until("!document.querySelector('#fichaPDF').hidden");
   assert.ok(await evaluate("document.querySelector('#fichaPDF').textContent.includes('Fuera de criterio')"));
   assert.ok(await evaluate("document.querySelector('#excelPDF').href.includes('documento=')"));
   assert.ok(await evaluate("!document.querySelector('#chatExcel').hidden && document.querySelector('#chatExcel').href.includes('documento=')"));
   assert.ok(await evaluate("document.documentElement.scrollWidth<=innerWidth"),'Revisión móvil sin desbordamiento');
   await evaluate("document.querySelector('#idioma').click();document.querySelector('#explicar').click()");
   assert.ok(await evaluate("document.querySelector('#curriculo').textContent.includes('Professional profile') && document.querySelector('#curriculo').textContent.includes('I prepared spreadsheets for quality control.')"));
   assert.ok(await evaluate("document.querySelector('#excel').href.endsWith('lang=en')"));
   assert.ok(await evaluate("document.querySelector('#respuesta').textContent.includes('Outside criteria')"));
   await evaluate("document.querySelector('#ayuda').click()");
   assert.ok(await evaluate("document.querySelector('#respuesta').textContent.includes('OCR')"));
   await evaluate("document.querySelector('#datosFicticios').checked=true;document.querySelector('#consulta').value='What should I review?';document.querySelector('#chatForm').requestSubmit()");
   await until("document.querySelectorAll('#chatHistory .chat-message').length===2");
   assert.ok(await evaluate("document.querySelector('#chatHistory').textContent.includes('Review the average')"));
   assert.ok(await evaluate("document.querySelector('#fichaPDF').textContent.includes('Outside criteria')"));
   assert.ok(await evaluate("document.documentElement.scrollWidth<=innerWidth"),'Chat móvil sin desbordamiento');
   if(width===1280){const shot=await call('Page.captureScreenshot',{format:'png',captureBeyondViewport:true});fs.writeFileSync(path.join(__dirname,'../tmp/documentos-integrados.png'),Buffer.from(shot.data,'base64'));}
   console.log(width+"px · revisión PDF, confirmación, Excel, chat, fuentes, teclado y ES/EN OK (proveedor controlado)");
  }
 }finally{await new Promise(resolve=>server.close(resolve));}
}
const timeout=setTimeout(()=>{console.error("Tiempo agotado");browser.kill();process.exitCode=1;},90000);
const exited=once(browser,"exit");
main().then(checkDocuments).then(printCVs).catch(e=>{console.error(e);process.exitCode=1;}).finally(async()=>{
 clearTimeout(timeout);
 const fallback=setTimeout(()=>browser.kill(),5000);
 browser.stdio[3].write(JSON.stringify({id:++sequence,method:"Browser.close"})+"\0");
 await exited;
 clearTimeout(fallback);
 fs.rmSync(dir,{recursive:true,force:true,maxRetries:20,retryDelay:250});
});
