import React, { useEffect, useMemo, useRef, useState } from "react";
import { Capacitor } from "@capacitor/core";
import { getAvisPalette } from "./themePalettes";
import { buildPhotoReportPdf, loadAvisLogoDataUrl, loadAvisBirdIconDataUrl, loadAvisBirdWatermarkDataUrl, loadYomDentalLogoDataUrl, loadYomDentalWatermarkDataUrl } from "./pdfReport";
import { renderPhotoReportImage } from "./reportImage";
import { downloadFile } from "./downloadFile";

type DentalMethod = "nolla" | "demirjian";
type Study = "select" | "nolla" | "demirjian" | "cervical" | "greulich" | "fishman";
type Sex = "Femenino" | "Masculino";
const TEETH = ["37","36","35","34","33","32","31"];
const NOLLA = ["0 · Ausencia de cripta","1 · Presencia de cripta","2 · Calcificación inicial","3 · Un tercio de corona","4 · Dos tercios de corona","5 · Corona casi completa","6 · Corona completa","7 · Un tercio de raíz","8 · Dos tercios de raíz","9 · Raíz casi completa, ápice abierto","10 · Ápice cerrado"];
const DEMIRJIAN = ["A · Calcificación inicial en cúspides","B · Unión de puntos calcificados","C · Formación de esmalte y dentina","D · Corona completa hasta unión amelocementaria","E · Longitud radicular menor que corona","F · Longitud radicular igual o mayor que corona","G · Paredes del conducto paralelas, ápice abierto","H · Ápice cerrado"];
// Nolla (1960): suma de estadios de los siete dientes mandibulares izquierdos,
// con estándares separados por sexo. Los puntos son edades enteras; la interpolación
// entre ellos es una estimación aproximada, no una norma mexicana.
const NOLLA_AGE_TABLE:Record<Sex,[number,number][]>={
 "Masculino":[[3,22.3],[4,30.3],[5,37.1],[6,43.0],[7,48.7],[8,53.7],[9,57.9],[10,61.5],[11,64.0],[12,66.3],[13,67.8],[14,69.0],[15,69.7],[16,70.0],[17,70.0]],
 "Femenino":[[3,24.6],[4,32.7],[5,40.1],[6,46.6],[7,52.4],[8,57.4],[9,58.4],[10,64.3],[11,66.3],[12,67.9],[13,68.9],[14,69.4],[15,69.8],[16,70.0],[17,70.0]]
};
function interpolateNollaAge(total:number,sex:Sex):number|null{
 const rows=NOLLA_AGE_TABLE[sex];
 if(total<rows[0][1]||total>rows[rows.length-1][1])return null;
 for(let i=1;i<rows.length;i++){const [a0,s0]=rows[i-1];const [a1,s1]=rows[i];if(total<=s1){if(s1===s0)return a1;return a0+(total-s0)/(s1-s0)*(a1-a0);}}
 return rows[rows.length-1][0];
}
const DEMIRJIAN_SCORES:Record<Sex,(number|null)[][]>={
 "Masculino":[
  [0,2.1,3.5,5.9,10.1,12.5,13.2,13.6,15.4],
  [null,null,null,0,8.0,9.6,12.3,17.0,19.3],
  [0,1.7,3.1,5.4,9.7,12.0,12.8,13.2,14.4],
  [null,null,0,3.4,7.0,11.0,12.3,12.7,13.5],
  [null,null,null,0,3.5,7.9,10.0,11.0,11.9],
  [null,null,null,0,3.2,5.2,7.8,11.7,13.7],
  [null,null,null,null,0,1.9,4.1,8.2,11.8]
 ],
 "Femenino":[
  [0,2.7,3.9,6.9,11.1,13.5,14.2,14.5,15.6],
  [null,null,null,0,4.5,6.2,9.0,14.0,16.2],
  [0,1.8,3.4,6.5,10.6,12.7,13.5,13.8,14.6],
  [null,null,0,3.7,7.5,11.8,13.1,13.4,14.1],
  [null,null,null,0,3.8,7.3,10.3,11.6,12.4],
  [null,null,null,0,3.2,5.6,8.0,12.2,14.2],
  [null,null,null,null,0,2.4,5.1,9.3,12.9]
 ]
};
// Conversión anual extraída de la tabla original de Demirjian et al. (1973).
// Interpolación lineal entre edades enteras: aproximación computacional, no reproducción de todos los renglones decimales.
const DEMIRJIAN_AGE_ANCHORS:Record<Sex,[number,number][]>={
 "Masculino":[[3,12.4],[4,18.2],[5,25.4],[6,33.6],[7,46.7],[8,71.6],[9,83.6],[10,89.0],[11,92.0],[12,94.0],[13,95.6],[14,96.6],[15,97.6],[16,98.4]],
 "Femenino":[[3,13.7],[4,21.0],[5,28.9],[6,38.0],[7,51.0],[8,78.8],[9,87.2],[10,91.8],[11,94.5],[12,96.3],[13,97.3],[14,98.3],[15,99.2],[16,100.0]]
};
const ERUPTION_ZIMAPAN_LOWER:Record<Sex,{tooth:string;mean:number;sd:number;n:number}[]>={
 "Masculino":[
  {tooth:"31",mean:7.46,sd:.99,n:12},{tooth:"32",mean:7.89,sd:.93,n:22},{tooth:"33",mean:10.82,sd:1.38,n:16},
  {tooth:"34",mean:10.59,sd:1.88,n:21},{tooth:"35",mean:10.92,sd:2.00,n:13},{tooth:"36",mean:7.42,sd:.72,n:7},{tooth:"37",mean:10.95,sd:2.03,n:11}
 ],
 "Femenino":[
  {tooth:"31",mean:6.85,sd:.77,n:11},{tooth:"32",mean:7.85,sd:.98,n:19},{tooth:"33",mean:10.19,sd:1.32,n:15},
  {tooth:"34",mean:10.38,sd:1.52,n:21},{tooth:"35",mean:10.90,sd:1.71,n:11},{tooth:"36",mean:7.57,sd:1.13,n:18},{tooth:"37",mean:11.80,sd:.91,n:7}
 ]
};
function interpolateDentalAge(score:number,sex:Sex):number|null{
 const rows=DEMIRJIAN_AGE_ANCHORS[sex];
 if(score<rows[0][1]||score>rows[rows.length-1][1])return null;
 for(let i=1;i<rows.length;i++){const [age1,score1]=rows[i-1];const [age2,score2]=rows[i];if(score<=score2)return age1+(score-score1)/(score2-score1)*(age2-age1);}
 return rows[rows.length-1][0];
}
function chronologicalAgeYears(birth:string,exam:string):number|null{
 if(!birth||!exam)return null;const b=new Date(birth+"T12:00:00"),e=new Date(exam+"T12:00:00");if(Number.isNaN(+b)||Number.isNaN(+e)||e<b)return null;
 let years=e.getFullYear()-b.getFullYear();const anniversary=new Date(b);anniversary.setFullYear(b.getFullYear()+years);if(anniversary>e)years--;
 const last=new Date(b);last.setFullYear(b.getFullYear()+years);const next=new Date(last);next.setFullYear(last.getFullYear()+1);
 return years+(e.getTime()-last.getTime())/(next.getTime()-last.getTime());
}

const FISHMAN = [
 ["SMI 1","Falange proximal del tercer dedo: epífisis tan ancha como la diáfisis"],
 ["SMI 2","Falange media del tercer dedo: epífisis tan ancha como la diáfisis"],
 ["SMI 3","Falange media del quinto dedo: epífisis tan ancha como la diáfisis"],
 ["SMI 4","Aparición/ osificación del sesamoideo del aductor del pulgar"],
 ["SMI 5","Falange distal del tercer dedo: capuchón epifisario (capping)"],
 ["SMI 6","Falange media del tercer dedo: capuchón epifisario (capping)"],
 ["SMI 7","Falange media del quinto dedo: capuchón epifisario (capping)"],
 ["SMI 8","Falange distal del tercer dedo: fusión epífisis-diáfisis"],
 ["SMI 9","Falange proximal del tercer dedo: fusión epífisis-diáfisis"],
 ["SMI 10","Falange media del tercer dedo: fusión epífisis-diáfisis"],
 ["SMI 11","Radio distal: fusión completa epífisis-diáfisis"],
] as const;
const selectStyle: React.CSSProperties = { width: "100%", minWidth: 0 };
const gridStyle: React.CSSProperties = { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 270px), 1fr))", gap: 16 };
function greulichStandards(sex: Sex): string[] {
 const ages = ["0 años 3 meses","0 años 6 meses","0 años 9 meses","1 año"];
 for (let months=18; months<=60; months+=6) ages.push(Math.floor(months/12)+" años"+(months%12?" "+(months%12)+" meses":""));
 for (let years=6;years<=(sex==="Femenino"?18:19);years++) ages.push(years+" años");
 ages.push(sex==="Femenino"?"13 años 6 meses":"15 años 6 meses");
 const toMonths=(v:string)=>Number(v.match(/^(\d+)/)?.[1]??0)*12+Number(v.match(/(\d+) meses/)?.[1]??0);
 return [...new Set(ages)].sort((a,b)=>toMonths(a)-toMonths(b));
}
type CervicalMorphology = {c2:string;c3:string;c4:string;c3Shape:string;c4Shape:string};
function inferCvmStage(m:CervicalMorphology):string{
 const {c2,c3,c4,c3Shape,c4Shape}=m;
 if(![c2,c3,c4,c3Shape,c4Shape].every(Boolean))return "";
 const concavities=[c2,c3,c4].join("");
 if(concavities==="flatflatflat"&&c3Shape==="trapezoidal"&&c4Shape==="trapezoidal")return "CS1";
 if(concavities==="concaveflatflat"&&c3Shape==="trapezoidal"&&c4Shape==="trapezoidal")return "CS2";
 if(concavities==="concaveconcaveflat"&&["trapezoidal","horizontal"].includes(c3Shape)&&["trapezoidal","horizontal"].includes(c4Shape))return "CS3";
 if(concavities==="concaveconcaveconcave"&&c3Shape==="horizontal"&&c4Shape==="horizontal")return "CS4";
 if(concavities==="concaveconcaveconcave"&&[c3Shape,c4Shape].includes("square")&&[c3Shape,c4Shape].every(v=>["square","horizontal"].includes(v)))return "CS5";
 if(concavities==="concaveconcaveconcave"&&[c3Shape,c4Shape].includes("vertical")&&[c3Shape,c4Shape].every(v=>["vertical","square"].includes(v)))return "CS6";
 return "No concluyente";
}
export default function DentalAge({onBack,paletteId="colibri"}:{onBack:()=>void;paletteId?:string}){
 const [study,setStudy]=useState<Study>("select");
 const [reportFormat,setReportFormat]=useState<"pdf"|"png"|"jpeg">("pdf");
 const [sex,setSex]=useState<Sex>("Femenino");
 const [stages,setStages]=useState<Record<string,string>>({});
 const [birthDate,setBirthDate]=useState("");
 const [examDate,setExamDate]=useState("");
 const [eruption,setEruption]=useState<Record<string,string>>({});
 const [notes,setNotes]=useState("");
 const [dentalImage,setDentalImage]=useState("");
 const [carpalImage,setCarpalImage]=useState("");
 const [gpPlate,setGpPlate]=useState("");
 const [gpAge,setGpAge]=useState("");
 const [gpNotes,setGpNotes]=useState("");
 const [gpConfirmed,setGpConfirmed]=useState(false);
 const [fishman,setFishman]=useState<Record<string,string>>({});
 const [carpalNotes,setCarpalNotes]=useState("");
 const [carpalSide,setCarpalSide]=useState("Izquierda");
 const [cervicalImage,setCervicalImage]=useState("");
 const [cervicalStage,setCervicalStage]=useState("");
 const [cervicalMorphology,setCervicalMorphology]=useState({c2:"",c3:"",c4:"",c3Shape:"",c4Shape:""});
 const [cervicalNotes,setCervicalNotes]=useState("");
 const readersRef=useRef<Set<FileReader>>(new Set());
 const generationRef=useRef(0);
 useEffect(()=>()=>{generationRef.current+=1;readersRef.current.forEach(reader=>reader.abort());readersRef.current.clear();},[]);
 function resetStudy(nextStudy:Study="select"){
  generationRef.current+=1;readersRef.current.forEach(reader=>reader.abort());readersRef.current.clear();
  setStudy(nextStudy);setSex("Femenino");setStages({});setBirthDate("");setExamDate("");setEruption({});setNotes("");setDentalImage("");setCarpalImage("");
  setGpPlate("");setGpAge("");setGpNotes("");setGpConfirmed(false);setFishman({});setCarpalNotes("");setCarpalSide("Izquierda");
  setCervicalImage("");setCervicalStage("");setCervicalMorphology({c2:"",c3:"",c4:"",c3Shape:"",c4Shape:""});setCervicalNotes("");
 }
 const selected=Object.values(stages).filter(v=>v!=="").length;
 const chronologicalAge=chronologicalAgeYears(birthDate,examDate);
 const demirjianToothScores=TEETH.map((tooth,index)=>({tooth,stage:stages[tooth]??"",score:stages[tooth]===""?null:(DEMIRJIAN_SCORES[sex][index][Number(stages[tooth])]??null)}));
 const demirjianComplete=study==="demirjian"&&demirjianToothScores.every(row=>row.stage!==""&&row.score!==null);
 const demirjianMaturityScore=demirjianComplete?demirjianToothScores.reduce((sum,row)=>sum+(row.score??0),0):null;
 const estimatedDentalAge=demirjianMaturityScore===null?null:interpolateDentalAge(demirjianMaturityScore,sex);
 const dentalAgeDifference=estimatedDentalAge!==null&&chronologicalAge!==null?estimatedDentalAge-chronologicalAge:null;
 const eruptionResults=TEETH.map((tooth,index)=>{
  const norm=ERUPTION_ZIMAPAN_LOWER[sex].find(item=>item.tooth===tooth)!,status=eruption[tooth]??"";
  let interpretation="Sin registrar";if(status==="erupted")interpretation=chronologicalAge!==null&&chronologicalAge<norm.mean-norm.sd?"Emergencia temprana respecto a Zimapán": "Emergencia presente; revisar intervalo de referencia";
  if(status==="not-erupted")interpretation=chronologicalAge!==null&&chronologicalAge>norm.mean+norm.sd?"Emergencia tardía respecto a Zimapán":"No erupcionado; dentro del margen orientativo o aún por observar";
  return {tooth,status,meanAge:norm.mean,sd:norm.sd,lower:norm.mean-norm.sd,upper:norm.mean+norm.sd,interpretation};
 });

 const score=useMemo(()=>Object.values(stages).reduce((s,v)=>s+(v===""?0:Number(v)),0),[stages]);
 const nollaEstimatedAge=study==="nolla"&&selected===7?interpolateNollaAge(score,sex):null;
 const labels=study==="demirjian"?DEMIRJIAN:NOLLA;
 const highestFishman=useMemo(()=>{let highest=0;for(let i=1;i<=11;i++){if(fishman[String(i)]==="Presente")highest=i;}return highest;},[fishman]);
 function loadImage(file:File|null,setter:(value:string)=>void,resetRelated:()=>void){if(!file)return;if(!file.type.startsWith("image/"))return;const generation=generationRef.current;setter("");resetRelated();const reader=new FileReader();readersRef.current.add(reader);reader.onload=()=>{readersRef.current.delete(reader);if(generation===generationRef.current&&typeof reader.result==="string")setter(reader.result);};reader.onerror=()=>readersRef.current.delete(reader);reader.onabort=()=>readersRef.current.delete(reader);reader.readAsDataURL(file);}
 async function exportGreulichPdf(){
  if(!carpalImage||!gpConfirmed||!gpPlate||!gpAge)return;
  const image=new Image();image.src=carpalImage;
  await new Promise<void>((resolve,reject)=>{image.onload=()=>resolve();image.onerror=()=>reject(new Error("No fue posible leer la radiografía."));});
  const palette=getAvisPalette("colibri");
  const bytes=buildPhotoReportPdf({
   title:"Edad ósea · Greulich y Pyle",mode:"carpal",fileName:"Radiografía carpal",status:"Comparación registrada",
   photoDataUrl:carpalImage,photoWidth:image.naturalWidth,photoHeight:image.naturalHeight,horizontalGuides:false,points:{},
   results:[
    {label:"Método",value:"Greulich y Pyle",reference:"Comparación visual con el atlas original"},
    {label:"Sexo de referencia",value:sex,reference:"Serie de estándares correspondiente al sexo"},
    {label:"Lado radiografiado",value:carpalSide,reference:"Lado registrado por el profesional"},
    {label:"Estándar más semejante",value:gpPlate,reference:"Seleccionado por el profesional"},
    {label:"Edad ósea registrada",value:gpAge,reference:"Edad asignada según la lámina consultada"}
   ],
   conclusions:[
    "La comparación y asignación de la edad ósea fueron registradas por el profesional responsable.",
    "El método Greulich y Pyle compara la radiografía con estándares de referencia por sexo. No realiza lectura automática de la imagen.",
    "La edad ósea no equivale a edad cronológica. Considerar las limitaciones de aplicabilidad poblacional del atlas."
   ],
   visualAssessment:{},observations:gpNotes,professionalConclusion:"Resultado de comparación visual documentado por el profesional.",
   generatedAt:new Date(),palette:palette.colors,paletteName:palette.name,reportLabel:"Informe de edad ósea",pdfTypeface:"helvetica"
  });
  const blob=new Blob([new Uint8Array(bytes)],{type:"application/pdf"});
  downloadFile(blob,"YomDental_Greulich_Pyle.pdf");
 }
 async function exportReport(){
  const activePalette=getAvisPalette(paletteId);
  const data={application:"Yom Dental · Análisis Dentales",palette:{id:activePalette.id,name:activePalette.name,colors:activePalette.colors,birdIcon:activePalette.birdImage},analysis:study==="nolla"?"Edad dental · Nolla":study==="demirjian"?"Edad dental · Demirjian":study==="greulich"?"Edad ósea · Greulich y Pyle":study==="fishman"?"Maduración carpal · Fishman":"Maduración vertebral cervical",sex,study,
   ...((study==="nolla"||study==="demirjian")?{dental:{method:study,referenceTeeth:TEETH,stages:Object.fromEntries(TEETH.map(t=>[t,stages[t]??null])),totalNollaScore:study==="nolla"?score:null,...(study==="nolla"?{chronologicalAgeYears:chronologicalAge,dob:birthDate||null,examDate:examDate||null,estimatedDentalAgeYears:nollaEstimatedAge,developmentVsChronologicalAgeYears:nollaEstimatedAge!==null&&chronologicalAge!==null?nollaEstimatedAge-chronologicalAge:null,normativeReference:"Nolla 1960 · suma de siete dientes mandibulares izquierdos · tabla por sexo"}:{}),evaluatedTeeth:selected,imageIncluded:Boolean(dentalImage),observations:notes,...(study==="demirjian"?{chronologicalAgeYears:chronologicalAge,dob:birthDate||null,examDate:examDate||null,maturityScore:demirjianMaturityScore,estimatedDentalAgeYears:estimatedDentalAge,dentalMaturityVsChronologicalAgeYears:dentalAgeDifference,interpretation:dentalAgeDifference===null?"Completar los siete estadios y las fechas para estimar edad dental.":Math.abs(dentalAgeDifference)<0.5?"Maduración dental cercana a la edad cronológica (diferencia menor de 6 meses).":dentalAgeDifference>0?"Maduración dental adelantada respecto a la edad cronológica.":"Maduración dental retrasada respecto a la edad cronológica.",eruptionReference:"Hurme 1949 · mandíbula · media ±1 DE; referencia internacional histórica",eruptionByTooth:eruptionResults}:{}),interpretation:study==="nolla"?"Edad estimada por tabla Nolla 1960 de siete dientes mandibulares, separada por sexo; interpolación entre edades enteras y sin validación específica mexicana.":"Puntuaciones y conversión originales de Demirjian 1973 para población franco-canadiense; la conversión debe interpretarse según población."}}:{}),
   ...(study==="greulich"?{carpal:{method:"Greulich y Pyle",side:carpalSide,sexReference:sex,closestAtlasStandard:gpPlate||null,manuallyRecordedBoneAge:gpAge||null,comparisonRegistered:gpConfirmed,imageIncluded:Boolean(carpalImage),observations:gpNotes,interpretation:"La edad ósea se registra según la lámina del atlas seleccionada por el profesional. No equivale a edad cronológica ni constituye una lectura automática de la radiografía."}}:{}),
   ...(study==="fishman"?{carpal:{method:"Fishman",side:carpalSide,indicators:FISHMAN.map(([id,description],i)=>({id,description,status:fishman[String(i+1)]||"No evaluado"})),highestObservedIndicator:highestFishman||null,imageIncluded:Boolean(carpalImage),observations:carpalNotes,interpretation:"El SMI más alto registrado describe maduración esquelética; no equivale por sí mismo a edad cronológica."}}:{}),
   ...(study==="cervical"?{cervical:{method:"CVM · Baccetti/Franchi/McNamara",stage:inferCvmStage(cervicalMorphology)||null,vertebralMorphology:cervicalMorphology,professionalStage:cervicalStage||null,imageIncluded:Boolean(cervicalImage),observations:cervicalNotes,interpretation:"El CVM clasifica maduración esquelética cervical en seis estadios; no calcula una edad ósea numérica ni edad cronológica."}}:{}),createdAt:new Date().toISOString()};
  const activeStudyImage=study==="nolla"||study==="demirjian"?dentalImage:study==="cervical"?cervicalImage:carpalImage;
  let reportPhoto=activeStudyImage;
  if(!reportPhoto){const placeholder=document.createElement("canvas");placeholder.width=1200;placeholder.height=700;const ctx=placeholder.getContext("2d");if(!ctx)throw new Error("No fue posible preparar el informe.");ctx.fillStyle=activePalette.colors.background;ctx.fillRect(0,0,placeholder.width,placeholder.height);ctx.fillStyle=activePalette.colors.plum;ctx.font="bold 42px Arial";ctx.fillText("YOM DENTAL · EDAD Y MADURACIÓN",70,120);ctx.font="28px Arial";ctx.fillText("No se adjuntó una imagen radiográfica a este registro.",70,210);reportPhoto=placeholder.toDataURL("image/jpeg",.92);}
  const image=new Image();image.src=reportPhoto;await new Promise<void>((resolve,reject)=>{image.onload=()=>resolve();image.onerror=()=>reject(new Error("No fue posible preparar la imagen del informe."));});
  const rows=Object.entries(data).filter(([key])=>key!=="application"&&key!=="palette"&&key!=="createdAt").map(([key,value])=>({label:key,value:typeof value==="string"||typeof value==="number"||typeof value==="boolean"?String(value):JSON.stringify(value),reference:"Registro del estudio seleccionado"}));
  const reportInput={title:data.analysis,mode:"dental-age",fileName:"Registro de edad y maduración",status:"Registro académico",photoDataUrl:reportPhoto,photoWidth:image.naturalWidth,photoHeight:image.naturalHeight,horizontalGuides:false,points:{},results:rows,conclusions:["Informe descriptivo del estudio seleccionado. Los resultados deben ser revisados por el profesional responsable.","Las referencias normativas y sus límites de aplicabilidad se conservan en el registro del método."],visualAssessment:{},observations:study==="nolla"||study==="demirjian"?notes:study==="greulich"?gpNotes:study==="fishman"?carpalNotes:cervicalNotes,professionalConclusion:"Este informe documenta los datos introducidos. No constituye diagnóstico autónomo ni sustituye la valoración profesional.",generatedAt:new Date(),palette:activePalette.colors,paletteName:activePalette.name,logoDataUrl:await loadAvisLogoDataUrl(activePalette.colors.background),clinicLogoDataUrl:await loadYomDentalLogoDataUrl(activePalette.colors,activePalette.clinicLogoImage),clinicWatermarkDataUrl:await loadYomDentalWatermarkDataUrl(activePalette.colors,activePalette.clinicLogoImage),birdIconDataUrl:await loadAvisBirdIconDataUrl(activePalette.birdImage,activePalette.colors.background),birdWatermarkDataUrl:await loadAvisBirdWatermarkDataUrl(activePalette.birdImage,activePalette.colors.background),reportLabel:"Edad y maduración",pdfTypeface:"helvetica"};
  const blob=reportFormat==="pdf"?new Blob([new Uint8Array(buildPhotoReportPdf(reportInput)).buffer as ArrayBuffer],{type:"application/pdf"}):await renderPhotoReportImage(reportInput,reportFormat);
  downloadFile(blob,`YomDental_Edad_Maduracion.${reportFormat==="jpeg"?"jpg":reportFormat}`);
 }
 return <section className="analysis-page">
  {String(study)==="select"?<>
   <div className="analysis-heading"><div><button className="text-button" onClick={onBack}>← Volver al inicio</button><p className="eyebrow">YOM DENTAL · DESARROLLO Y MADURACIÓN</p><h1>Edad y maduración</h1><p>Selecciona un solo estudio para comenzar. No es necesario realizar los demás.</p></div></div>
   <div className="workspace">
    <button type="button" className="panel" style={{textAlign:"left",cursor:"pointer",minHeight:170}} onClick={()=>resetStudy("nolla")}><h2>Edad dental · Nolla</h2><p>Estadios 0–10 en los siete dientes mandibulares izquierdos.</p><strong>Iniciar Nolla →</strong></button>
    <button type="button" className="panel" style={{textAlign:"left",cursor:"pointer",minHeight:170}} onClick={()=>resetStudy("demirjian")}><h2>Edad dental · Demirjian</h2><p>Estadios A–H en los siete dientes mandibulares izquierdos.</p><strong>Iniciar Demirjian →</strong></button>
    <button type="button" className="panel" style={{textAlign:"left",cursor:"pointer",minHeight:170}} onClick={()=>resetStudy("cervical")}><h2>Maduración vertebral cervical</h2><p>Estadios CS1–CS6 en radiografía lateral.</p><strong>Iniciar CVM →</strong></button>
    <button type="button" className="panel" style={{textAlign:"left",cursor:"pointer",minHeight:170}} onClick={()=>resetStudy("greulich")}><h2>Edad ósea · Greulich y Pyle</h2><p>Comparación de la radiografía carpal con el atlas de referencia.</p><strong>Iniciar Greulich y Pyle →</strong></button>
    <button type="button" className="panel" style={{textAlign:"left",cursor:"pointer",minHeight:170}} onClick={()=>resetStudy("fishman")}><h2>Maduración carpal · Fishman</h2><p>Registro independiente de los once indicadores SMI.</p><strong>Iniciar Fishman →</strong></button>
   </div>
  </>:<>
  <div className="analysis-heading"><div><button className="text-button" onClick={()=>resetStudy("select")}>← Cambiar tipo de estudio</button><p className="eyebrow">YOM DENTAL · DESARROLLO Y MADURACIÓN</p><h1>{study==="nolla"?"Edad dental · Nolla":study==="demirjian"?"Edad dental · Demirjian":study==="greulich"?"Edad ósea · Greulich y Pyle":study==="fishman"?"Maduración carpal · Fishman":"Maduración vertebral cervical"}</h1><p>Se registra únicamente el estudio seleccionado.</p></div>{(study==="nolla"||study==="demirjian")?<span className="module-count">{selected}/7 dientes</span>:study==="fishman"?<span className="module-count">SMI {highestFishman||"—"}/11</span>:null}</div>
  <div className="guide"><strong>Importante</strong><p>Los estadios radiográficos describen maduración. No deben convertirse automáticamente en edad cronológica sin las tablas normativas, población de referencia y validación correspondientes. La asignación de estadios es responsabilidad del profesional.</p></div>
  {(study==="nolla"||study==="demirjian")&&<section className="panel">
   <div className="panel-heading"><div><h2>Edad dental</h2><p>Registra los siete dientes mandibulares izquierdos según el método seleccionado.</p></div></div>
   <div style={gridStyle}>
    <div className="form-field"><label>Método seleccionado</label><input readOnly value={study==="nolla"?"Nolla · estadios 0–10":"Demirjian · estadios A–H"} style={selectStyle}/></div>
    <div className="form-field"><label htmlFor="age-sex">Sexo requerido por las referencias normativas</label><select id="age-sex" style={selectStyle} value={sex} onChange={e=>setSex(e.target.value as Sex)}><option>Femenino</option><option>Masculino</option></select></div>
    {<><div className="form-field"><label htmlFor="birth-date">Fecha de nacimiento</label><input id="birth-date" type="date" value={birthDate} max={examDate||undefined} onChange={e=>setBirthDate(e.target.value)} style={selectStyle}/></div><div className="form-field"><label htmlFor="exam-date">Fecha de radiografía / valoración</label><input id="exam-date" type="date" value={examDate} min={birthDate||undefined} onChange={e=>setExamDate(e.target.value)} style={selectStyle}/></div></>}
   </div>
   <div className="form-field"><label htmlFor="dental-image">Radiografía panorámica o imagen diagnóstica</label><input id="dental-image" type="file" capture={Capacitor.isNativePlatform() ? "environment" : undefined} accept="image/*" onChange={e=>{loadImage(e.target.files?.[0]??null,setDentalImage,()=>{setStages({});setNotes("");});e.target.value="";}}/></div>
   {dentalImage&&<img src={dentalImage} alt="Radiografía dental cargada" style={{maxWidth:"100%",maxHeight:280,objectFit:"contain",display:"block",margin:"12px auto"}}/>}
   <h3>Registro por pieza</h3>
   <div style={gridStyle}>{TEETH.map((t,index)=><div className="form-field" key={t}><label htmlFor={"stage-"+t}>Diente {t}</label><select id={"stage-"+t} style={selectStyle} value={stages[t]??""} onChange={e=>setStages(p=>({...p,[t]:e.target.value}))}><option value="">Sin evaluar</option>{(study==="demirjian"?labels.map((label,i)=>({label,value:String(i+1)})):labels.map((label,i)=>({label,value:String(i)}))).map(option=><option key={option.label} value={option.value}>{option.label}</option>)}</select>{study==="demirjian"&&<small className="clinical-note">Puntuación: {stages[t]!==undefined&&stages[t]!==""?(DEMIRJIAN_SCORES[sex][index][Number(stages[t])]??"No disponible"):"—"}</small>}</div>)}</div>
   {study==="nolla"?<div className="automatic-conclusions"><h3>Edad dental · Nolla (7 dientes)</h3><p><strong>Suma de estadios:</strong> {score.toFixed(1)} / 70</p><p><strong>Edad dental estimada:</strong> {nollaEstimatedAge===null?"Completa los siete dientes y verifica el rango de la tabla":nollaEstimatedAge.toFixed(2)+" años"}</p><p><strong>Edad cronológica:</strong> {chronologicalAge===null?"Registra ambas fechas":chronologicalAge.toFixed(2)+" años"}</p><p><strong>Comparación:</strong> {nollaEstimatedAge===null||chronologicalAge===null?"Pendiente":Math.abs(nollaEstimatedAge-chronologicalAge)<0.5?"Cercana a la edad cronológica":nollaEstimatedAge>chronologicalAge?"Maduración dental adelantada":"Maduración dental retrasada"}{nollaEstimatedAge!==null&&chronologicalAge!==null?" ("+(nollaEstimatedAge-chronologicalAge>0?"+":"")+(nollaEstimatedAge-chronologicalAge).toFixed(2)+" años)":""}</p><p className="clinical-note">Tabla Nolla (1960), siete dientes mandibulares izquierdos, diferenciada por sexo. Se interpola entre edades enteras; población de referencia original, no norma mexicana validada.</p></div>:<><div className="automatic-conclusions"><h3>Edad dental · Demirjian (7 dientes)</h3><p><strong>Puntuación de madurez:</strong> {demirjianMaturityScore===null?"Completa los siete dientes":demirjianMaturityScore.toFixed(1)+" / 100"}</p><p><strong>Edad dental estimada:</strong> {estimatedDentalAge===null?"—":estimatedDentalAge.toFixed(2)+" años"}</p><p><strong>Edad cronológica:</strong> {chronologicalAge===null?"Registra ambas fechas":chronologicalAge.toFixed(2)+" años"}</p><p><strong>Comparación:</strong> {dentalAgeDifference===null?"Pendiente":Math.abs(dentalAgeDifference)<0.5?"Cercana a la edad cronológica":dentalAgeDifference>0?"Maduración dental adelantada":"Maduración dental retrasada"}{dentalAgeDifference!==null?" ("+(dentalAgeDifference>0?"+":"")+dentalAgeDifference.toFixed(2)+" años)":""}</p><p className="clinical-note">Puntuación por diente y conversión por sexo basadas en Demirjian et al. (1973), cohorte franco-canadiense. La edad decimal se interpola entre anclajes anuales de la tabla original. No equivale a una norma mexicana validada.</p></div><h3>Comparación de emergencia clínica · mandíbula</h3><p className="clinical-note">Marca si cada diente ya presenta emergencia en boca. Referencia mexicana de Zimapán, Hidalgo (datos de 2007; publicación 2023), media ±1 desviación estándar por sexo. Es local y orientativa; no representa a todo México.</p><div style={gridStyle}>{TEETH.map((tooth,index)=>{const norm=ERUPTION_ZIMAPAN_LOWER[sex].find(item=>item.tooth===tooth)!,row=eruptionResults[index];return <div className="form-field" key={tooth}><label htmlFor={"eruption-"+tooth}>Diente {tooth} · emergencia clínica</label><select id={"eruption-"+tooth} style={selectStyle} value={eruption[tooth]??""} onChange={e=>setEruption(v=>({...v,[tooth]:e.target.value}))}><option value="">Sin registrar</option><option value="erupted">Erupcionado / emergido</option><option value="not-erupted">No erupcionado</option></select><small className="clinical-note">Zimapán: media {norm.mean.toFixed(2)} ± {norm.sd.toFixed(2)} años (n={norm.n})</small><small className="clinical-note">{row.interpretation}</small></div>})}</div></>}
   <div className="form-field"><label htmlFor="age-notes">Observaciones dentales</label><textarea id="age-notes" rows={3} value={notes} onChange={e=>setNotes(e.target.value)}/></div>
  </section>}
  {(study==="greulich"||study==="fishman")&&<section className="panel" style={{marginTop:20}}>
   <div className="panel-heading"><div><h2>{study==="greulich"?"Edad ósea · Greulich y Pyle":"Maduración carpal · Fishman"}</h2><p>Valoración independiente mediante el método seleccionado.</p></div></div>
   <div className="form-field"><label htmlFor="carpal-image">Cargar radiografía de mano y muñeca</label><input id="carpal-image" type="file" capture={Capacitor.isNativePlatform() ? "environment" : undefined} accept="image/*" onChange={e=>{loadImage(e.target.files?.[0]??null,setCarpalImage,()=>{setGpPlate("");setGpAge("");setGpNotes("");setGpConfirmed(false);setFishman({});setCarpalNotes("");});e.target.value="";}}/></div>
   {carpalImage&&<img src={carpalImage} alt="Radiografía carpal cargada" style={{maxWidth:"100%",maxHeight:360,objectFit:"contain",display:"block",margin:"12px auto"}}/>}
   <div style={gridStyle}>
    <div className="form-field"><label htmlFor="carpal-side">Lado radiografiado</label><select id="carpal-side" style={selectStyle} value={carpalSide} onChange={e=>{setCarpalSide(e.target.value);setGpConfirmed(false);}}><option>Izquierda</option><option>Derecha</option></select></div>
    <div className="form-field"><label htmlFor="gp-sex">Sexo de referencia del atlas</label><select id="gp-sex" style={selectStyle} value={sex} onChange={e=>{setSex(e.target.value as Sex);setGpPlate("");setGpAge("");setGpConfirmed(false);}}><option>Femenino</option><option>Masculino</option></select></div>
   </div>
   {study==="greulich"&&<><div className="panel-heading"><div><h3>Greulich y Pyle</h3><p>Comparación visual de la radiografía con la lámina correspondiente del atlas según sexo.</p></div></div>
   <div style={gridStyle}>
    <div className="form-field"><label htmlFor="gp-plate">Estándar de edad del atlas más semejante</label><select id="gp-plate" style={selectStyle} value={gpPlate} onChange={e=>{setGpPlate(e.target.value);setGpAge(e.target.value);setGpConfirmed(false);}}><option value="">Selecciona la lámina comparada</option>{greulichStandards(sex).map(age=><option key={age} value={age}>{age}</option>)}</select></div>
    <div className="form-field"><label htmlFor="gp-age">Edad ósea asignada por el profesional</label><select id="gp-age" style={selectStyle} value={gpAge} onChange={e=>{setGpAge(e.target.value);setGpConfirmed(false);}}><option value="">Selecciona la edad ósea</option>{greulichStandards(sex).map(age=><option key={age} value={age}>{age}</option>)}</select></div>
   </div>
   <div className="form-field"><label htmlFor="gp-notes">Observaciones de comparación</label><textarea id="gp-notes" rows={3} value={gpNotes} onChange={e=>{setGpNotes(e.target.value);setGpConfirmed(false);}} placeholder="Describe concordancia y diferencias en falanges, metacarpianos, carpo y radio/cúbito distal…"/></div>
   <p className="clinical-note">Selecciona el estándar que más se asemeja a la radiografía tras comparar la imagen con el atlas original correspondiente al sexo. Los intervalos sirven para navegar por edades; no sustituyen la lámina oficial. El atlas contiene estándares femeninos hasta 18 años y masculinos hasta 19 años. No calcula automáticamente la edad a partir de la imagen.</p>
   <div className="point-actions"><button type="button" className="primary" disabled={!carpalImage||!gpPlate||!gpAge} onClick={()=>setGpConfirmed(true)}>Registrar análisis Greulich y Pyle</button><span className="point-progress">{gpConfirmed?"Comparación registrada":"Selecciona imagen y estándar para registrar"}</span></div>
   {gpConfirmed&&<div className="automatic-conclusions"><h3>Resultado de la comparación</h3><p><strong>Sexo de referencia:</strong> {sex}</p><p><strong>Lado:</strong> {carpalSide}</p><p><strong>Estándar más semejante:</strong> {gpPlate}</p><p><strong>Edad ósea registrada:</strong> {gpAge}</p><p className="clinical-note">Resultado registrado por el profesional. No representa una estimación automatizada ni convierte edad ósea en edad cronológica.</p></div>}</>}
   {study==="fishman"&&<><div className="panel-heading"><div><h3>Fishman · 11 indicadores de maduración (SMI)</h3><p>Marca cada indicador como presente, ausente o no evaluable en la radiografía.</p></div><span className="module-count">SMI {highestFishman||"—"}/11</span></div>
   <div style={gridStyle}>{FISHMAN.map(([id,description],i)=><div className="form-field" key={id}><label htmlFor={"fishman-"+i}>{id} · {description}</label><select id={"fishman-"+i} style={selectStyle} value={fishman[String(i+1)]??""} onChange={e=>setFishman(p=>({...p,[String(i+1)]:e.target.value}))}><option value="">No evaluado</option><option value="Presente">Presente</option><option value="Ausente">Ausente</option><option value="No evaluable">No evaluable</option></select></div>)}</div>
   <p className="clinical-note">Los 11 indicadores corresponden a los eventos de ensanchamiento epifisario, aparición del sesamoideo, capping y fusión epífisis-diáfisis. El SMI más alto marcado como presente se muestra como referencia descriptiva; no se traduce automáticamente a edad cronológica ni a porcentaje de crecimiento restante.</p>
   <div className="form-field"><label htmlFor="carpal-notes">Observaciones de maduración carpal</label><textarea id="carpal-notes" rows={3} value={carpalNotes} onChange={e=>setCarpalNotes(e.target.value)}/></div></>}
  </section>}
  {study==="cervical"&&<section className="panel" style={{marginTop:20}}>
   <div className="panel-heading"><div><h2>Maduración vertebral cervical · CVM</h2><p>Evaluación morfológica individual de C2, C3 y C4 en radiografía lateral.</p></div></div>
   <div className="form-field"><label htmlFor="cervical-image">Radiografía lateral</label><input id="cervical-image" type="file" capture={Capacitor.isNativePlatform() ? "environment" : undefined} accept="image/*" onChange={e=>{loadImage(e.target.files?.[0]??null,setCervicalImage,()=>{setCervicalStage("");setCervicalMorphology({c2:"",c3:"",c4:"",c3Shape:"",c4Shape:""});setCervicalNotes("");});e.target.value="";}}/></div>
   {cervicalImage&&<img src={cervicalImage} alt="Radiografía lateral cargada" style={{maxWidth:"100%",maxHeight:320,objectFit:"contain",display:"block",margin:"12px auto"}}/>}
   <div className="clinical-note"><strong>Cómo evaluar:</strong> primero registra el borde inferior (plano o cóncavo) de C2, C3 y C4. Después registra la forma de los cuerpos vertebrales C3 y C4. Selecciona únicamente lo que puedas identificar en la radiografía.</div>
   <h3 style={{marginTop:18}}>1. Borde inferior de cada vértebra</h3>
   <div style={gridStyle}>
    {(["c2","c3","c4"] as const).map((key,index)=><div className="form-field" key={key}><label htmlFor={`cvm-${key}`}>{key.toUpperCase()} · borde inferior</label><select id={`cvm-${key}`} style={selectStyle} value={cervicalMorphology[key]} onChange={e=>setCervicalMorphology(v=>({...v,[key]:e.target.value}))}><option value="">Selecciona morfología</option><option value="flat">Plano · sin concavidad visible</option><option value="concave">Cóncavo · concavidad visible</option><option value="unclear">No evaluable / no visible</option></select></div>)}
   </div>
   <h3 style={{marginTop:18}}>2. Forma del cuerpo vertebral</h3>
   <div style={gridStyle}>
    {(["c3Shape","c4Shape"] as const).map(key=><div className="form-field" key={key}><label htmlFor={`cvm-${key}`}>{key==="c3Shape"?"C3 · forma del cuerpo":"C4 · forma del cuerpo"}</label><select id={`cvm-${key}`} style={selectStyle} value={cervicalMorphology[key]} onChange={e=>setCervicalMorphology(v=>({...v,[key]:e.target.value}))}><option value="">Selecciona forma</option><option value="trapezoidal">Trapezoidal · borde superior inclinado</option><option value="horizontal">Rectangular horizontal · más ancho que alto</option><option value="square">Cuadrado · alto y ancho similares</option><option value="vertical">Rectangular vertical · más alto que ancho</option><option value="unclear">No evaluable / no visible</option></select></div>)}
   </div>
   <div className="automatic-conclusions" style={{marginTop:18}}>
    <h3>Resultado morfológico CVM</h3>
    <p><strong>Estadio sugerido por los criterios seleccionados:</strong> {inferCvmStage(cervicalMorphology)||"Completa los cinco campos para estimar el estadio."}</p>
    {inferCvmStage(cervicalMorphology)==="No concluyente"&&<p className="clinical-note">La combinación seleccionada no corresponde claramente a los criterios clásicos CS1–CS6 o hay hallazgos discordantes. Revisa la imagen y no fuerces una clasificación.</p>}
    {["CS1","CS2","CS3","CS4","CS5","CS6"].includes(inferCvmStage(cervicalMorphology))&&<p>{inferCvmStage(cervicalMorphology)==="CS1"||inferCvmStage(cervicalMorphology)==="CS2"?"Etapa prepuberal.":inferCvmStage(cervicalMorphology)==="CS3"||inferCvmStage(cervicalMorphology)==="CS4"?"Etapa circumpuberal.":"Etapa pospuberal."}</p>}
   </div>
   <div className="form-field"><label htmlFor="cervical-stage">Estadio final validado por el profesional (opcional)</label><select id="cervical-stage" style={selectStyle} value={cervicalStage} onChange={e=>setCervicalStage(e.target.value)}><option value="">Usar resultado morfológico / pendiente de validar</option><option value="CS1">CS1</option><option value="CS2">CS2</option><option value="CS3">CS3</option><option value="CS4">CS4</option><option value="CS5">CS5</option><option value="CS6">CS6</option><option value="Indeterminado">Indeterminado</option></select></div>
   <div className="form-field"><label htmlFor="cervical-notes">Observaciones</label><textarea id="cervical-notes" rows={3} value={cervicalNotes} onChange={e=>setCervicalNotes(e.target.value)} placeholder="Calidad de imagen, visibilidad de C2–C4, hallazgos y limitaciones…"/></div>
   <p className="clinical-note">El sistema sugiere el estadio a partir de la morfología registrada. El profesional debe comprobarlo en la radiografía. CVM clasifica maduración esquelética y momento relativo del crecimiento mandibular; no entrega una edad ósea numérica ni edad cronológica. Si una vértebra no se visualiza bien, marca “No evaluable” y no fuerces el cálculo.</p>
  </section>}
  <div className="form-field"><label htmlFor="age-report-format">Formato del informe</label><select id="age-report-format" value={reportFormat} onChange={e=>setReportFormat(e.target.value as "pdf"|"png"|"jpeg")}><option value="pdf">PDF</option><option value="png">PNG</option><option value="jpeg">JPG</option></select></div><div style={{display:"flex",justifyContent:"flex-end",marginTop:18}}><button className="primary download-button" onClick={()=>void exportReport()} disabled={study==="greulich"&&!gpConfirmed}>Exportar informe del estudio ({reportFormat.toUpperCase()})</button></div>
  </>}
 </section>;
}
