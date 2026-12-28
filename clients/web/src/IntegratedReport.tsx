import React, { useMemo, useState } from "react";

type StudyFile = { id: string; name: string; kind: string; data: Record<string, unknown>; raw: string };
const LABELS: Array<[RegExp,string]> = [
  [/cephal|cefalometr|steiner|powell|tweed/i,"Análisis cefalométrico"],
  [/model|little|moyers|tanaka|carey|intermaxillary|intermaxilar/i,"Análisis de modelos dentales"],
  [/panor|levandoski/i,"Análisis panorámico / Levandoski"],
  [/nolla|demirjian|dental.age|edad.dental|greulich|fishman|cervical|cvm/i,"Edad y maduración"],
  [/photo|fotogr|facial/i,"Análisis fotográfico"],
];
function identify(data: Record<string,unknown>, fileName:string):string {
 const text=[fileName,data.analysis,data.moduleVersion,data.study,data.method,data.title,data.application].filter(Boolean).join(" ");
 return LABELS.find(([pattern])=>pattern.test(text))?.[1] ?? "Estudio odontológico (tipo por confirmar)";
}
function flatten(value:unknown,prefix="",out:Array<[string,string]>=[]):Array<[string,string]> {
 if(value===null||value===undefined||value==="") return out;
 if(typeof value==="object" && !Array.isArray(value)){
  for(const [key,item] of Object.entries(value as Record<string,unknown>)) flatten(item,prefix?prefix+" · "+key:key,out);
 } else if(Array.isArray(value)){
  value.forEach((item,index)=>flatten(item,prefix+" · "+(index+1),out));
 } else out.push([prefix,String(value)]);
 return out;
}
function textValue(data:Record<string,unknown>,keys:string[]):string[] {
 const found:string[]=[];
 for(const key of keys){const v=data[key];if(typeof v==="string"&&v.trim())found.push(v.trim());}
 return found;
}
export default function IntegratedReport({onBack}:{onBack:()=>void}) {
 const [studies,setStudies]=useState<StudyFile[]>([]);
 const [errors,setErrors]=useState<string[]>([]);
 const [busy,setBusy]=useState(false);
 const [student,setStudent]=useState("");
 const [caseCode,setCaseCode]=useState("");
 const [date,setDate]=useState(new Date().toISOString().slice(0,10));
 const [includeRaw,setIncludeRaw]=useState(false);
 const articleTopics=useMemo(()=>{
  const text=studies.map(s=>JSON.stringify(s.data)).join(" ").toLowerCase();
  const topics:string[]=[];
  if(/steiner|sna|snb|anb|cephal|cefalometr|powell|tweed/.test(text))topics.push("Relación esquelética sagital, patrón vertical y compensación dentoalveolar en cefalometría.");
  if(/little|moyers|tanaka|carey|crowd|apiñamiento|space|espacio/.test(text))topics.push("Análisis de espacio, discrepancia dentoalveolar y predicción del tamaño dentario.");
  if(/nolla|demirjian|greulich|fishman|cvm|cervical|madur/.test(text))topics.push("Maduración dental y esquelética: concordancia entre indicadores y edad cronológica.");
  if(/levandoski|panor|asym|asimetr|mandib/.test(text))topics.push("Asimetría mandibular y limitaciones de la evaluación bidimensional panorámica.");
  if(/photo|facial|fotogr|profile|perfil/.test(text))topics.push("Proporciones faciales, perfil blando y correlación con relaciones dentoesqueléticas.");
  return topics.length?topics:["Correlación clínica y metodológica de los estudios odontológicos incluidos en el expediente."];
 },[studies]);
 const onFiles=async(list:FileList|null)=>{
  if(!list)return;setBusy(true);const nextErrors:string[]=[];const accepted:StudyFile[]=[];
  for(const file of Array.from(list)){
   if(!file.name.toLowerCase().endsWith(".json")){nextErrors.push(file.name+": formato no permitido. Sube únicamente archivos JSON.");continue;}
   try{
    const raw=await file.text();const parsed=JSON.parse(raw);
    if(!parsed||typeof parsed!=="object"||Array.isArray(parsed)){nextErrors.push(file.name+": el contenido JSON no tiene una estructura de estudio válida.");continue;}
    const data=parsed as Record<string,unknown>;
    if(!("analysis" in data||"study" in data||"moduleVersion" in data||"measurements" in data||"results" in data||"dental" in data||"carpal" in data||"cervical" in data||"points" in data||"observations" in data)){nextErrors.push(file.name+": no se reconoció la estructura de un análisis Yom Dental.");continue;}
    const id=raw.trim();
    if(studies.some(s=>s.raw===id)||accepted.some(s=>s.raw===id)){nextErrors.push(file.name+": archivo duplicado, no se agregó.");continue;}
    accepted.push({id:file.name+":"+id.length,name:file.name,kind:identify(data,file.name),data,raw});
   }catch{nextErrors.push(file.name+": el archivo está dañado o no contiene JSON válido.");}
  }
  setStudies(prev=>[...prev,...accepted]);setErrors(nextErrors);setBusy(false);
 };
 const remove=(id:string)=>setStudies(prev=>prev.filter(s=>s.id!==id));
 const printReport=()=>{
  if(!studies.length)return;
  setTimeout(()=>window.print(),100);
 };
 const generatedAt=new Date().toLocaleString("es-MX");
 const summary=studies.map(s=>({name:s.kind,observations:textValue(s.data,["observations","conclusion","professionalConclusion","interpretation","notes"]),data:flatten(s.data).filter(([key])=>/measurement|result|value|score|stage|estimate|conclusion|interpretation|status|discrepancy|edad|ángulo|angle|sna|snb|anb/i.test(key))}));
 return <section className="analysis-page integrated-page">
  <div className="analysis-heading no-print"><div><button className="text-button" onClick={onBack}>← Volver al inicio</button><p className="eyebrow">YOM DENTAL · EXPEDIENTE INTEGRAL</p><h1>Integrar análisis</h1><p>Sube los archivos JSON descargados desde los módulos. Puedes integrar uno o varios estudios, en cualquier combinación.</p></div><span className="module-count">{studies.length} estudios</span></div>
  <div className="guide no-print"><strong>Importante: la integración requiere archivos JSON</strong><p>En cada módulo, descarga los resultados en formato JSON. Después, sube aquí esos mismos archivos JSON. Los PDF, JPG y PNG no se aceptan para integrar los resultados.</p><p>Ejemplos: solo modelos; cefalometría + modelos; o panorámica + Powell + Nolla. No es obligatorio completar todos los análisis.</p></div>
  <div className="panel no-print">
   <div className="panel-heading"><div><h2>1. Datos del expediente</h2><p>Los datos identificativos son opcionales.</p></div></div>
   <div className="form-grid"><label className="form-field">Estudiante / responsable<input value={student} onChange={e=>setStudent(e.target.value)} placeholder="Nombre (opcional)"/></label><label className="form-field">Clave del caso<input value={caseCode} onChange={e=>setCaseCode(e.target.value)} placeholder="Clave académica (sin datos personales)"/></label><label className="form-field">Fecha<input type="date" value={date} onChange={e=>setDate(e.target.value)}/></label></div>
   <div className="panel-heading" style={{marginTop:20}}><div><h2>2. Cargar análisis JSON</h2><p>Selecciona uno o varios archivos .json.</p></div></div>
   <label className="integrated-upload"><input type="file" accept=".json,application/json" multiple onChange={e=>{void onFiles(e.target.files);e.currentTarget.value="";}}/><strong>Seleccionar archivos JSON</strong><span>Solo archivos .json · Puedes agregar más archivos después</span></label>
   {busy&&<p role="status">Validando archivos…</p>}
   {errors.length>0&&<div className="error-text" role="alert">{errors.map((e,i)=><p key={i}>{e}</p>)}</div>}
   <div className="integrated-file-list">{studies.map((s,i)=><div className="integrated-file" key={s.id}><div><strong>{s.kind}</strong><span>{s.name}</span></div><button type="button" className="small-button" onClick={()=>remove(s.id)}>Quitar</button></div>)}</div>
   {studies.length>0&&<p className="clinical-note">Se reconocieron {studies.length} archivos. Se integrarán únicamente los estudios que aparecen en esta lista.</p>}
   <div className="form-field"><label><input type="checkbox" checked={includeRaw} onChange={e=>setIncludeRaw(e.target.checked)}/> Incluir los datos JSON completos como anexo técnico al final del expediente.</label></div>
   <button className="primary download-button" disabled={!studies.length} onClick={printReport}>Generar expediente integral · Imprimir / Guardar como PDF</button>
   <p className="clinical-note">El navegador abrirá el diálogo de impresión. Selecciona “Guardar como PDF” para obtener un único documento.</p>
  </div>
  {studies.length>0&&<article className="integrated-document">
   <header className="integrated-cover"><div className="integrated-brand">YOM DENTAL · ANÁLISIS DENTALES</div><p>EXPEDIENTE ACADÉMICO</p><h1>Integración de análisis odontológicos</h1><div className="integrated-cover-line"/><p>{caseCode||"Caso académico"}</p><p>{student||"Estudiante / responsable no especificado"}</p><p>{date}</p><small>Generado: {generatedAt}</small></header>
   <section className="integrated-section"><h2>Índice</h2><ol><li>Datos del expediente</li>{studies.map((s,i)=><li key={s.id}>{s.kind}</li>)}<li>Conclusión integradora</li><li>Temas de literatura sugeridos</li>{includeRaw&&<li>Anexo técnico · JSON originales</li>}</ol></section>
   <section className="integrated-section"><h2>Datos del expediente</h2><p><b>Estudiante / responsable:</b> {student||"No especificado"}</p><p><b>Clave:</b> {caseCode||"No especificada"}</p><p><b>Fecha:</b> {date}</p><p><b>Estudios incluidos:</b> {studies.length}</p></section>
   {summary.map((s,i)=><section className="integrated-section" key={studies[i].id}><h2>{i+1}. {s.name}</h2><p><b>Archivo fuente:</b> {studies[i].name}</p><h3>Resultados y registros</h3>{s.data.length?<table><thead><tr><th>Variable</th><th>Dato registrado</th></tr></thead><tbody>{s.data.map(([k,v],j)=><tr key={j}><td>{k}</td><td>{v}</td></tr>)}</tbody></table>:<p>No se encontraron mediciones estructuradas para resumir en este archivo; consultar el JSON original.</p>}<h3>Observaciones y conclusión del módulo</h3>{s.observations.length?s.observations.map((v,j)=><p key={j}>{v}</p>):<p>El archivo no contiene una conclusión narrativa explícita. Los resultados se presentan como datos registrados, sin inferir hallazgos adicionales.</p>}</section>)}
   <section className="integrated-section"><h2>Conclusión integradora</h2><p>Este expediente reúne {studies.length} estudio(s): {studies.map(s=>s.kind).join("; ")}. La interpretación conjunta debe considerar la concordancia y las posibles discrepancias entre los resultados disponibles, así como la edad, el desarrollo, la calidad de los registros y las limitaciones de cada método.</p><p>Los archivos cargados contienen los siguientes tipos de información: {summary.map(s=>s.name).join("; ")}. Los datos ausentes no se consideran normales ni negativos: se clasifican como no evaluados porque no se adjuntó el estudio correspondiente.</p><p>La conclusión clínica definitiva requiere correlación con exploración, historia clínica y validación del profesional responsable. Este documento es un apoyo académico y no constituye un diagnóstico autónomo.</p></section>
   <section className="integrated-section"><h2>Temas de literatura sugeridos</h2><p>Temas de búsqueda derivados de los módulos incluidos; no son referencias bibliográficas verificadas ni sustituyen una búsqueda documental.</p><ol>{articleTopics.map((t,i)=><li key={i}>{t}</li>)}</ol></section>
   {includeRaw&&<section className="integrated-section"><h2>Anexo técnico · archivos JSON</h2>{studies.map((s,i)=><div key={s.id}><h3>{i+1}. {s.name}</h3><pre>{JSON.stringify(s.data,null,2)}</pre></div>)}</section>}
   <footer className="integrated-footer">Yom Dental · Expediente integral · Generado localmente en el navegador</footer>
  </article>}
 </section>;
}
