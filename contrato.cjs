const estados=new Set(["preseleccion","revision","fuera"]);
function verificar(entrada,salida){
  if(!Array.isArray(entrada)||!Array.isArray(salida)||!entrada.length) throw Error("Entrada o salida inválida");
  const origen=new Map();
  for(const registro of entrada){
    if(!registro||typeof registro.id!=="string"||!registro.id.trim()||origen.has(registro.id)||typeof registro.resumen!=="string") throw Error("ID de entrada o resumen inválido");
    origen.set(registro.id,registro);
  }
  const vistos=new Set(),fallos=[];
  for(const r of salida){
    if(!r||typeof r.id!=="string"){fallos.push("Resultado sin ID");continue;}
    if(vistos.has(r.id))fallos.push("Duplicado "+r.id);
    vistos.add(r.id);
    if(!origen.has(r.id)){fallos.push("Inesperado "+r.id);continue;}
    if(!estados.has(r.estado))fallos.push("Sin resultado válido "+r.id);
    if(r.estado==="preseleccion"&&(typeof r.evidencia!=="string"||!r.evidencia.trim()||!origen.get(r.id).resumen.includes(r.evidencia)))fallos.push("Evidencia ausente o ajena "+r.id);
  }
  for(const id of origen.keys())if(!vistos.has(id))fallos.push("Falta "+id);
  return fallos;
}
module.exports={verificar};
