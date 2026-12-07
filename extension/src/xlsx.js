/* Local, bounded OOXML reader. No network, macros, formula execution or student rows. */
(function(root){
"use strict";
const limit=8*1024*1024;
function fail(message){throw new Error(message);}
function archive(buffer){
  if(buffer.byteLength>16*1024*1024)fail("Archivo demasiado grande.");
  const d=new DataView(buffer), bytes=new Uint8Array(buffer);
  let e=-1;
  for(let i=bytes.length-22;i>=Math.max(0,bytes.length-65557);i--)if(d.getUint32(i,true)===0x06054b50&&i+22+d.getUint16(i+20,true)===bytes.length){e=i;break;}
  if(e<0)fail("No es un XLSX válido.");
  if(d.getUint16(e+4,true)||d.getUint16(e+6,true))fail("ZIP multidisco no admitido.");
  const count=d.getUint16(e+10,true),end=d.getUint32(e+12,true)+d.getUint32(e+16,true);
  let p=d.getUint32(e+16,true);const entries=new Map();
  if(count>2000||end>e)fail("Directorio ZIP no válido.");
  for(let i=0;i<count;i++){
    if(p+46>end||d.getUint32(p,true)!==0x02014b50)fail("ZIP no válido.");
    const flags=d.getUint16(p+8,true),method=d.getUint16(p+10,true),size=d.getUint32(p+20,true),raw=d.getUint32(p+24,true),n=d.getUint16(p+28,true),extra=d.getUint16(p+30,true),comment=d.getUint16(p+32,true),offset=d.getUint32(p+42,true);
    if(p+46+n+extra+comment>end)fail("ZIP truncado.");
    const name=new TextDecoder().decode(bytes.subarray(p+46,p+46+n));
    if(entries.has(name))fail("Entrada ZIP duplicada.");
    entries.set(name,{flags,method,size,raw,offset});p+=46+n+extra+comment;
  }
  return async name=>{
    const a=entries.get(name);if(!a)return null;
    if(a.flags&1||a.raw>limit||a.size>limit||![0,8].includes(a.method))fail("Entrada ZIP no admitida.");
    const o=a.offset;
    if(o+30>bytes.length||d.getUint32(o,true)!==0x04034b50)fail("Cabecera ZIP no válida.");
    const start=o+30+d.getUint16(o+26,true)+d.getUint16(o+28,true);
    if(start+a.size>bytes.length)fail("ZIP truncado.");
    let chunk=bytes.subarray(start,start+a.size);
    if(a.method===8){
      const reader=new Blob([chunk]).stream().pipeThrough(new DecompressionStream("deflate-raw")).getReader();
      const parts=[];let total=0;
      try{while(true){const x=await reader.read();if(x.done)break;total+=x.value.length;if(total>limit||total>a.raw){await reader.cancel();fail("Entrada descomprimida demasiado grande.");}parts.push(x.value);}}
      finally{reader.releaseLock();}
      chunk=new Uint8Array(total);let at=0;for(const part of parts){chunk.set(part,at);at+=part.length;}
    }
    if(chunk.length!==a.raw)fail("Tamaño ZIP incorrecto.");
    return new TextDecoder("utf-8",{fatal:true}).decode(chunk);
  };
}
function xml(text){
  if(!text||/<!DOCTYPE|<!ENTITY/i.test(text))fail("XML no admitido.");
  const doc=new DOMParser().parseFromString(text,"application/xml");
  if(doc.getElementsByTagName("parsererror").length)fail("XML inválido.");
  return doc;
}
const all=(node,name)=>Array.from(node.getElementsByTagNameNS("*",name));
const text=(node)=>node?.textContent||"";
function col(ref){let n=0;for(const x of ref)n=n*26+x.charCodeAt(0)-64;return n;}
function extract(matrix,merges,validate){
  const at=(r,c)=>matrix.get(r+":"+c)||"";
  if(at(1,1)!=="SA"||at(3,1)!=="Activitat"||at(4,1)!=="RA"||at(5,1)!=="%")fail("Plantilla no reconocida: se requieren SA, Activitat, RA y % en filas 1, 3, 4 y 5.");
  const rows=[],categories=new Map(),notes=[];
  const max=Math.max(1,...Array.from(matrix.keys(),k=>Number(k.split(":")[1])));
  for(let c=2;c<=max;c++){
    const merged=merges.find(m=>(m.row||1)===1&&m.start<=c&&c<=m.end);
    const title=at(1,merged?merged.start:c),sa=/^SA\s*(\d+)(?=$|[\s.:-])/i.exec(title);
    if(sa)categories.set("SA"+Number(sa[1]),title);
    const itemMerge=merges.find(m=>m.row===3&&m.start<=c&&c<=m.end);
    const fundamentalMerge=merges.find(m=>m.row===7&&m.start<=c&&c<=m.end);
    const instrument=at(3,itemMerge?itemMerge.start:c).trim(), ra=at(4,c).trim(), weight=at(5,c).trim();
    const fundamental=at(7,fundamentalMerge?fundamentalMerge.start:c).trim().toUpperCase();
    if(fundamental&&!/^(SI|SÍ|NO)$/.test(fundamental))fail("Columna "+c+": marca fundamental no reconocida.");
    if(!instrument&&!ra&&!weight){if(fundamental)fail("Columna "+c+": marca fundamental sin relación.");continue;}
    if(!sa||!instrument||! /^(?:RA\s*)?[1-9]\d{0,2}$/i.test(ra)||! /^\d+(?:\.\d+)?$/.test(weight))fail("Columna "+c+": relación o peso no inequívoco.");
    const value=Number(weight)*10000;
    if(Math.abs(value-Math.round(value))>1e-6)fail("Columna "+c+": precisión de peso no admitida.");
    if(value===0)notes.push("Columna "+c+": relación de peso cero conservada.");
    rows.push({sa:"SA"+Number(sa[1]),ra:"RA"+Number(ra.replace(/^RA\s*/i,"")),instrument,weight:Math.round(value),...(fundamental==="SI"||fundamental==="SÍ"?{fundamental:true}:{})});
  }
  const checked=validate(rows);
  return {rows:checked.rows,errors:checked.errors,categories:[...categories].map(([code,title])=>({code,title})),notes};
}
async function read(buffer,validate){
  const get=archive(buffer);
  const book=xml(await get("xl/workbook.xml")),rels=xml(await get("xl/_rels/workbook.xml.rels"));
  const sheets=all(book,"sheet").filter(s=>s.getAttribute("name")==="Formació en Centre");
  if(sheets.length!==1)fail("No se encuentra una hoja única Formació en Centre.");
  const id=sheets[0].getAttributeNS("http://schemas.openxmlformats.org/officeDocument/2006/relationships","id");
  const rel=all(rels,"Relationship").find(r=>r.getAttribute("Id")===id);
  const target=rel?.getAttribute("Target")||"";
  if(rel?.getAttribute("TargetMode")==="External"||! /^(?:\/xl\/|)?worksheets\/sheet\d+\.xml$/.test(target))fail("Referencia de hoja no admitida.");
  const sheet=xml(await get(target.startsWith("/")?target.slice(1):"xl/"+target));
  const sharedText=await get("xl/sharedStrings.xml"),shared=sharedText?all(xml(sharedText),"si"):[];
  const matrix=new Map(),merges=[];
  for(const row of all(sheet,"row")){
    const r=Number(row.getAttribute("r"));if(![1,3,4,5,7].includes(r))continue;
    for(const cell of all(row,"c")){
      const m=/^([A-Z]{1,3})(\d+)$/.exec(cell.getAttribute("r")||"");if(!m||Number(m[2])!==r)fail("Referencia de celda inválida.");
      const c=col(m[1]);if(c>512)fail("Demasiadas columnas.");
      if(all(cell,"f").length)fail("Fórmula en estructura curricular: se requiere valor explícito.");
      let value=text(all(cell,"v")[0]);
      if(cell.getAttribute("t")==="s"){if(!/^\d+$/.test(value)||!shared[Number(value)])fail("Cadena compartida inválida.");value=all(shared[Number(value)],"t").map(text).join("");}
      else if(cell.getAttribute("t")==="inlineStr")value=all(cell,"t").map(text).join("");
      if(value.length>1000)fail("Campo curricular demasiado largo.");
      matrix.set(r+":"+c,value.trim());
    }
  }
  for(const m of all(sheet,"mergeCell")){
    const a=/^([A-Z]{1,3})(1|3|7):([A-Z]{1,3})\2$/.exec(m.getAttribute("ref")||"");
    if(a)merges.push({row:Number(a[2]),start:col(a[1]),end:col(a[3])});
  }
  return extract(matrix,merges,validate);
}
const api={read,extract};
if(typeof module!=="undefined"&&module.exports)module.exports=api;else root.GradeFlowXlsx=api;
})(globalThis);
