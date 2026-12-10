const fs=require("node:fs");const {verificar}=require("./contrato.cjs");
try{
 const archivo=process.argv[2];if(!archivo)throw Error("Uso: npm run verificar -- ruta/al/lote.json");
 const {entrada,salida}=JSON.parse(fs.readFileSync(archivo,"utf8"));const errores=verificar(entrada,salida);
 if(errores.length)throw Error(errores.join("\n"));
 console.log("Integridad y citas verificadas",entrada.length);
}catch(e){console.error(e.message);process.exitCode=1;}
