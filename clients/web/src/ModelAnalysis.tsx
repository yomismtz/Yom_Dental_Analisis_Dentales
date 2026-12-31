import React, { useEffect, useMemo, useRef, useState } from "react";
import { buildPhotoReportPdf, loadAvisLogoDataUrl, loadAvisBirdIconDataUrl, loadAvisBirdWatermarkDataUrl, loadYomDentalLogoDataUrl, loadYomDentalWatermarkDataUrl } from "./pdfReport";
import { getAvisPalette } from "./themePalettes";
import { renderPhotoReportImage } from "./reportImage";
import { downloadFile } from "./downloadFile";
import IntermaxillaryRelations from "./IntermaxillaryRelations";
import ImageIntake from "./ImageIntake";
import { careySpaceAnalysis, classifySpaceRange, littleIrregularityIndex, moyers75Prediction, pixelsPerMillimeter, pixelsToMillimeters, polylineLength, tanakaJohnstonPrediction } from "./modelGeometry";

type XY = { x:number; y:number };
type ViewKey = "incisors" | "upper" | "lower";
type ImageInfo = { url:string; name:string; width:number; height:number };
type PointSets = Record<ViewKey,Record<string,XY>>;
type TraceSets = Record<ViewKey,Record<string,XY[]>>;
type Method = "little" | "moyers" | "tanaka" | "carey" | "intermaxillary";
const EMPTY_POINTS:PointSets={incisors:{},upper:{},lower:{}};
const EMPTY_TRACES:TraceSets={incisors:{},upper:{},lower:{}};
const LITTLE_POINTS = [
 { id:"P1", label:"Sector del canino derecho", upper:"13 · referencia distal del canino derecho", lower:"43 · referencia distal del canino derecho" },
 { id:"P2", label:"Entre lateral y central derechos", upper:"12/11 · contacto interproximal derecho", lower:"42/41 · contacto interproximal derecho" },
 { id:"P3", label:"Contacto interincisivo derecho", upper:"11/21 · contacto interincisivo", lower:"41/31 · contacto interincisivo" },
 { id:"P4", label:"Contacto interincisivo izquierdo", upper:"21/22 · contacto interincisivo", lower:"31/32 · contacto interincisivo" },
 { id:"P5", label:"Entre central y lateral izquierdos", upper:"22/23 · contacto interproximal izquierdo", lower:"32/33 · contacto interproximal izquierdo" },
 { id:"P6", label:"Sector del canino izquierdo", upper:"23 · referencia distal del canino izquierdo", lower:"33 · referencia distal del canino izquierdo" },
] as const;
const LITTLE_SEGMENTS = [
 { id:"P1–P2", from:"P1", to:"P2" },
 { id:"P2–P3", from:"P2", to:"P3" },
 { id:"P3–P4", from:"P3", to:"P4" },
 { id:"P4–P5", from:"P4", to:"P5" },
 { id:"P5–P6", from:"P5", to:"P6" },
] as const;
const INCISORS=["42","41","31","32"];
const CAREY_TEETH:Record<"upper"|"lower",string[]>={upper:["15","14","13","12","11","21","22","23","24","25"],lower:["45","44","43","42","41","31","32","33","34","35"]};
const distance=(a:XY,b:XY)=>Math.hypot(b.x-a.x,b.y-a.y);
function pathLength(path:XY[]){return polylineLength(path);}
function pointOptions(method:Method,view:ViewKey){
 if(method==="intermaxillary")return [];
 if(method==="little")return view==="upper"||view==="lower"?LITTLE_POINTS.map(point=>[point.id,view==="upper"?point.upper:point.lower] as [string,string]):[];
 if(method==="carey")return CAREY_TEETH[view==="upper"?"upper":"lower"].flatMap(t=>[[t+"_M",t+" · mesial"],[t+"_D",t+" · distal"]]);
 if(view==="incisors")return INCISORS.flatMap(t=>[[t+"_M",t+" · mesial"],[t+"_D",t+" · distal"]]);
 return [["lat_R","Lateral · distal derecho"],["mol_R","Primer molar · mesial derecho"],["lat_L","Lateral · distal izquierdo"],["mol_L","Primer molar · mesial izquierdo"]];
}

function modelPointGuide(method:Method,view:ViewKey,code:string):{title:string;where:string;place:string;check:string}{
 if(method==="little" && /^P[1-6]$/.test(code)) {
  const point=LITTLE_POINTS.find(item=>item.id===code)!;
  const archLabel=view==="upper"?"arcada superior":"arcada inferior";
  const detail=view==="upper"?point.upper:point.lower;
  return {title:code+" · "+point.label,where:"Referencia anatómica "+detail+" en la vista oclusal de la "+archLabel+".",place:"Coloca el marcador en el punto de referencia indicado, sobre el contorno/contacto dental visible. Mantén la secuencia de derecha a izquierda del paciente: P1, P2, P3, P4, P5 y P6.",check:"Confirma la orientación de la fotografía y la numeración FDI. Derecha e izquierda corresponden al paciente. No cambies el orden de los puntos ni marques el centro de las coronas."};
 }
 const [number,surface]=code.split("_");
 const archLabel=view==="upper"?"arcada superior":view==="lower"?"arcada inferior":"vista de incisivos inferiores";
 const isTooth=/^[0-9]{2}$/.test(number??"")&&(surface==="M"||surface==="D");
 if(isTooth){
  const surfaceName=surface==="M"?"mesial (hacia la línea media)":"distal (alejado de la línea media)";
  const isLittle=method==="little";
  return {title:`${number} · ${surfaceName}`,
   where:isLittle?"Punto de contacto interproximal del diente indicado en el par del índice de Little.":"Extremo mesial o distal de la corona del diente indicado, para medir su anchura mesiodistal.",
   place:isLittle?`En la vista oclusal, ubica el contacto entre ${number} y el diente vecino. Marca el punto más cercano al contacto real sobre la superficie ${surfaceName}; no marques el centro de la corona.`:`En vista oclusal, marca el límite proximal de la corona ${surfaceName}. Para el ancho mesiodistal, usa los dos extremos de mayor convexidad proximal de la corona, siguiendo el eje mesiodistal del diente.`,
   check:`Confirma la numeración FDI y que trabajas sobre la ${archLabel}. En la vista oclusal, el mesial siempre apunta hacia la línea media de la arcada. No uses cúspides, surcos o ápices como extremos de anchura.`};
 }
 if(code==="lat_R"||code==="lat_L"){
  const side=code.endsWith("_R")?"derecho":"izquierdo";
  return {title:`Lateral · distal ${side}`,where:`Superficie distal del incisivo lateral permanente del lado ${side} del paciente (${side==="derecho"?"12/42":"22/32"} según arcada).`,place:"Marca el punto de contacto distal de la corona del incisivo lateral, en el límite entre lateral y canino. Este es el inicio del espacio posterior de esa hemiarcada.",check:"No marques el borde incisal ni el centro del lateral. Verifica que estás en la arcada superior o inferior correcta."};
 }
 if(code==="mol_R"||code==="mol_L"){
  const side=code.endsWith("_R")?"derecho":"izquierdo";
  return {title:`Primer molar · mesial ${side}`,where:`Superficie mesial del primer molar permanente del lado ${side} del paciente (${side==="derecho"?"16/46":"26/36"} según arcada).`,place:"Marca el punto de contacto mesial de la corona del primer molar, en el límite con el segundo premolar. Este es el final del espacio posterior de la hemiarcada.",check:"No marques el centro de la fosa o la cúspide molar. Confirma que el molar es el primero permanente y no un molar temporal."};
 }
 return {title:code,where:"Punto de referencia dental del método seleccionado.",place:"Selecciona el código y sigue la superficie indicada en la descripción.",check:"Confirma la orientación oclusal, la numeración FDI y que la referencia sea visible antes de colocar el marcador."};
}
function modelTraceGuide(method:Method,view:ViewKey,traceMode:string){
 const archLabel=view==="upper"?"arcada superior":"arcada inferior";
 if(method==="carey")return {title:"Perímetro de arcada · Carey",text:`En la ${archLabel}, comienza en la superficie mesial del primer molar permanente de un lado. Sigue la línea de la arcada por las cúspides bucales de premolares y caninos y por los bordes incisales anteriores; continúa de forma simétrica hasta la superficie mesial del primer molar del lado opuesto. Coloca puntos intermedios suficientes para seguir la curva sin cortar esquinas ni cruzar la arcada.`};
 return {title:`Espacio disponible · ${archLabel} · hemiarcada ${traceMode.toLowerCase()}`,text:`En la ${archLabel}, une el punto distal del incisivo lateral con el punto mesial del primer molar siguiendo la curvatura de la arcada y la línea de contacto/guía clínica elegida para el análisis. Añade puntos intermedios sobre la curva real; no traces una línea recta ni atravieses las coronas.`};
}

function classifyRange(available:[number,number]|null,required:[number,number]|null){
 return classifySpaceRange(available,required);
}
export default function ModelAnalysis({onBack,paletteId,pdfTypeface="helvetica"}:{onBack:()=>void;paletteId:string;pdfTypeface?:string}){
 const [method,setMethod]=useState<Method>("little");
 const [view,setView]=useState<ViewKey>("lower");
 const [images,setImages]=useState<Partial<Record<ViewKey,ImageInfo>>>({});
 const objectUrls=useRef<Set<string>>(new Set());
 const loadGeneration=useRef(0);
 const [points,setPoints]=useState<PointSets>(EMPTY_POINTS);
 const [traces,setTraces]=useState<TraceSets>(EMPTY_TRACES);
 const [selected,setSelected]=useState<string>("P1");
 const [placing,setPlacing]=useState(false);
 const [traceMode,setTraceMode]=useState("");
 const [zoom,setZoom]=useState(.7);
 const [sex,setSex]=useState<"Seleccionar"|"Femenino"|"Masculino">("Seleccionar");
 const [calibration,setCalibration]=useState<Partial<Record<ViewKey,{pxPerMm:number;knownDistanceMm:number;points:[XY,XY]}>>>({});
 const [calibrationMode,setCalibrationMode]=useState(false);
 const [calibrationPoints,setCalibrationPoints]=useState<XY[]>([]);
 const [knownDistanceMm,setKnownDistanceMm]=useState("10");
 const [error,setError]=useState("");
 const [reportFormat,setReportFormat]=useState<"pdf"|"png"|"jpeg">("pdf");
 const canvasRef=useRef<HTMLCanvasElement>(null);
 const image=images[view];
 const options=pointOptions(method,view);
 const selectedPointGuide=modelPointGuide(method,view,selected);
 const activeTraceGuide=traceMode?modelTraceGuide(method,view,traceMode):null;
 const activePalette=getAvisPalette(paletteId);
 const [observations,setObservations]=useState("");
 const [conclusion,setConclusion]=useState("");
 useEffect(()=>()=>{loadGeneration.current+=1;objectUrls.current.forEach(url=>URL.revokeObjectURL(url));objectUrls.current.clear();const canvas=canvasRef.current;if(canvas){const ctx=canvas.getContext("2d");ctx?.clearRect(0,0,canvas.width,canvas.height);canvas.width=0;canvas.height=0;}},[]);
 useEffect(()=>{
  const canvas=canvasRef.current;if(!canvas||!image)return;
  const img=new Image();
  img.onload=()=>{
   canvas.width=img.naturalWidth;canvas.height=img.naturalHeight;
   const ctx=canvas.getContext("2d");if(!ctx)return;
   ctx.clearRect(0,0,canvas.width,canvas.height);ctx.drawImage(img,0,0);
   const current=points[view];const currentTraces=traces[view];
   ctx.lineWidth=Math.max(2,img.naturalWidth/1000);ctx.strokeStyle=activePalette.colors.primary;
   const drawPath=(items:XY[],color:string)=>{if(items.length<2)return;ctx.beginPath();ctx.strokeStyle=color;ctx.moveTo(items[0].x,items[0].y);items.slice(1).forEach(p=>ctx.lineTo(p.x,p.y));ctx.stroke();};
   if(method==="carey")drawPath(currentTraces.perimeter??[],activePalette.colors.accent);
   else {drawPath(currentTraces.Derecho??[],activePalette.colors.primary);drawPath(currentTraces.Izquierdo??[],"#22B8B0");}
   if(method==="little"){for(const segment of LITTLE_SEGMENTS){const a=current[segment.from],b=current[segment.to];if(a&&b){ctx.beginPath();ctx.strokeStyle="#22B8B0";ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();}}}
   if(method==="carey"){for(const tooth of CAREY_TEETH[view==="upper"?"upper":"lower"]){const a=current[tooth+"_M"],b=current[tooth+"_D"];if(a&&b){ctx.beginPath();ctx.strokeStyle="#22B8B0";ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();}}}
   if(method==="moyers"||method==="tanaka"){
    const pairs=view==="incisors"?INCISORS.map(t=>[t+"_M",t+"_D"]):[];
    for(const [a,b] of pairs){const p=current[a],q=current[b];if(p&&q){ctx.beginPath();ctx.strokeStyle="#F4C95D";ctx.moveTo(p.x,p.y);ctx.lineTo(q.x,q.y);ctx.stroke();}}
    for(const side of ["Derecho","Izquierdo"]){const start=current[side==="Derecho"?"lat_R":"lat_L"],end=current[side==="Derecho"?"mol_R":"mol_L"];const path=currentTraces[side]??[];if(start&&end)drawPath([start,...path,end],"#22B8B0");}
   }
   for(const [key,p] of Object.entries(current)){const r=Math.max(3,img.naturalWidth/600);ctx.beginPath();ctx.arc(p.x,p.y,r,0,Math.PI*2);ctx.fillStyle="#fff";ctx.fill();ctx.strokeStyle=activePalette.colors.plum;ctx.lineWidth=Math.max(1,img.naturalWidth/1500);ctx.stroke();ctx.fillStyle=activePalette.colors.text;ctx.font=`bold ${Math.max(12,img.naturalWidth/100)}px system-ui`;ctx.fillText(key,p.x+r+3,p.y-r-3);}
   for(const list of Object.values(currentTraces))for(const p of list){ctx.beginPath();ctx.arc(p.x,p.y,Math.max(2,img.naturalWidth/900),0,Math.PI*2);ctx.fillStyle="#F4C95D";ctx.fill();}
   const calibrationLine=calibration[view]?.points??calibrationPoints;
   if(calibrationLine.length===1){ctx.beginPath();ctx.arc(calibrationLine[0].x,calibrationLine[0].y,Math.max(4,img.naturalWidth/500),0,Math.PI*2);ctx.fillStyle=activePalette.colors.soft;ctx.fill();}
   if(calibrationLine.length===2){ctx.beginPath();ctx.moveTo(calibrationLine[0].x,calibrationLine[0].y);ctx.lineTo(calibrationLine[1].x,calibrationLine[1].y);ctx.strokeStyle="#E07A5F";ctx.lineWidth=Math.max(2,img.naturalWidth/800);ctx.stroke();}
  };
  img.onerror=()=>setError("No fue posible preparar la vista de la imagen.");
  img.src=image.url;
  return ()=>{img.onload=null;img.onerror=null;img.src="";};
 },[image,view,method,points,traces,calibration,calibrationPoints,activePalette.id]);
 function resetModelData(){
  loadGeneration.current+=1;objectUrls.current.forEach(url=>URL.revokeObjectURL(url));objectUrls.current.clear();
  setImages({});setPoints(EMPTY_POINTS);setTraces(EMPTY_TRACES);setCalibration({});setCalibrationPoints([]);
  setPlacing(false);setTraceMode("");setCalibrationMode(false);setZoom(.7);setSex("Seleccionar");
  setObservations("");setConclusion("");setError("");
 }
 function changeMethod(next:Method){if(next===method)return;resetModelData();if(next==="intermaxillary"){setMethod(next);return;}const nextView:ViewKey=next==="moyers"||next==="tanaka"?"incisors":next==="little"?"lower":"upper";setMethod(next);setTraceMode("");setPlacing(false);setCalibrationMode(false);setCalibrationPoints([]);setView(nextView);setSelected(pointOptions(next,nextView)[0]?.[0]??"");setZoom(.7);}
 function changeView(next:ViewKey){setView(next);setPlacing(false);setTraceMode("");setCalibrationMode(false);setCalibrationPoints([]);setSelected(pointOptions(method,next)[0]?.[0]??"");}
 function loadImage(event:React.ChangeEvent<HTMLInputElement>){
  const file=event.target.files?.[0];if(!file)return;
  if(file.type&&!file.type.startsWith("image/")){setError("Selecciona un archivo de imagen válido.");return;}
  const generation=loadGeneration.current;const url=URL.createObjectURL(file),img=new Image();objectUrls.current.add(url);
  img.onload=()=>{if(generation!==loadGeneration.current){URL.revokeObjectURL(url);objectUrls.current.delete(url);return;}setImages(prev=>{const old=prev[view];if(old?.url){URL.revokeObjectURL(old.url);objectUrls.current.delete(old.url);}return {...prev,[view]:{url,name:file.name,width:img.naturalWidth,height:img.naturalHeight}};});setPoints(prev=>({...prev,[view]:{}}));setTraces(prev=>({...prev,[view]:{}}));setCalibration(prev=>{const next={...prev};delete next[view];return next;});setCalibrationMode(false);setCalibrationPoints([]);setError("");};
  img.onerror=()=>{URL.revokeObjectURL(url);objectUrls.current.delete(url);if(generation===loadGeneration.current)setError("No fue posible abrir la imagen.");};img.src=url;event.target.value="";
 }
 function clickCanvas(event:React.MouseEvent<HTMLCanvasElement>){
  if(!image)return;const rect=event.currentTarget.getBoundingClientRect();
  const p={x:(event.clientX-rect.left)/rect.width*image.width,y:(event.clientY-rect.top)/rect.height*image.height};
  if(calibrationMode){
   const next=[...calibrationPoints,p];
   if(next.length===2){const px=distance(next[0],next[1]),mm=Number(knownDistanceMm);if(px<=0||!Number.isFinite(mm)||mm<=0){setError("Distancia patrón inválida.");setCalibrationPoints([]);return;}setCalibration(prev=>({...prev,[view]:{pxPerMm:pixelsPerMillimeter(px,mm)!,knownDistanceMm:mm,points:[next[0],next[1]]}}));setCalibrationPoints(next);setCalibrationMode(false);setError("");}
   else setCalibrationPoints(next);
   return;
  }
  if(traceMode){setTraces(prev=>({...prev,[view]:{...prev[view],[traceMode]:[...(prev[view][traceMode]??[]),p]}}));return;}
  if(placing&&selected){setPoints(prev=>({...prev,[view]:{...prev[view],[selected]:p}}));setPlacing(false);setError("");}
 }
 function beginTrace(key:string){if(!image){setError("Carga primero la imagen de esta vista.");return;}if(method==="carey"){setTraces(prev=>({...prev,[view]:{...prev[view],perimeter:[]}}));}else setTraces(prev=>({...prev,[view]:{...prev[view],[key]:[]}}));setTraceMode(method==="carey"?"perimeter":key);setPlacing(false);}
 function finishTrace(){if(traceMode){const n=traces[view][traceMode]?.length??0;if(n<(method==="carey"?4:2)){setError(method==="carey"?"Marca al menos cuatro puntos siguiendo la curva de la arcada.":"Marca al menos dos puntos para completar el recorrido.");return;}setTraceMode("");setError("");}}
 function deleteSelected(){setPoints(prev=>({...prev,[view]:Object.fromEntries(Object.entries(prev[view]).filter(([k])=>k!==selected))}));}
 function resetCurrent(){setPoints(prev=>({...prev,[view]:{}}));setTraces(prev=>({...prev,[view]:{}}));setCalibration(prev=>{const next={...prev};delete next[view];return next;});setCalibrationMode(false);setCalibrationPoints([]);setTraceMode("");setPlacing(false);}
 const little=useMemo(()=>{
  if(view!=="upper"&&view!=="lower")return null;
  const p=points[view],orderedPoints=LITTLE_POINTS.map(point=>p[point.id] as XY|undefined);
  const result=littleIrregularityIndex(orderedPoints);
  const scale=calibration[view]?.pxPerMm;
  const total=result?(scale?pixelsToMillimeters(result.total,scale):result.total):null;
  const severity=view!=="lower"?"Solo descriptivo en arcada superior":total===null||!scale?"Pendiente de calibración":total===0?"Nulo":total<=3?"Leve":total<=6?"Moderado":"Severo";
  return {
   segments:result?.segments.map(v=>scale?pixelsToMillimeters(v,scale):v)??Array(5).fill(null),
   total, severity,
   unit:scale?"mm":"px",
  };
 },[points,view,calibration]);
 const carey=useMemo(()=>{
  if(view!=="upper"&&view!=="lower")return null;
  const p=points[view],teeth=CAREY_TEETH[view],widths=teeth.map(t=>p[t+"_M"]&&p[t+"_D"]?distance(p[t+"_M"],p[t+"_D"]):null);
  const availablePx=pathLength(traces[view].perimeter??[]);
  if(widths.some(v=>v===null)||availablePx===null)return null;
  const scale=calibration[view]?.pxPerMm;
  const available=scale?pixelsToMillimeters(availablePx,scale):availablePx;
  const measuredWidths=widths.map(v=>scale?pixelsToMillimeters(v??NaN,scale):(v??null));
  if(available===null||measuredWidths.some(v=>v===null))return null;
  const result=careySpaceAnalysis(measuredWidths as number[],available);
  if(!result)return null;
  return {available:result.availableMm,required:result.requiredMm,diff:result.discrepancyMm,unit:scale?"mm":"px",percent:result.requiredMm?Math.abs(result.discrepancyMm)/result.requiredMm*100:0};
 },[points,traces,view,calibration]);
 const mixed=useMemo(()=>{
  const incisorScale=calibration.incisors?.pxPerMm;
  const ip=points.incisors;
  const widthsPx=INCISORS.map(t=>ip[t+"_M"]&&ip[t+"_D"]?distance(ip[t+"_M"],ip[t+"_D"]):null);
  const completeIncisors=widthsPx.every(v=>v!==null);
  const incisorSumPx=completeIncisors?(widthsPx as number[]).reduce((sum,v)=>sum+v,0):null;
  const incisorSum=incisorSumPx===null?null:incisorScale?pixelsToMillimeters(incisorSumPx,incisorScale):incisorSumPx;
  const rows=[];
  for(const a of ["upper","lower"] as const){
   const scale=calibration[a]?.pxPerMm;
   for(const side of ["Derecho","Izquierdo"]){
    const start=points[a][side==="Derecho"?"lat_R":"lat_L"],end=points[a][side==="Derecho"?"mol_R":"mol_L"];
    const path=traces[a][side]??[];
    const availablePx=start&&end&&path.length>=2?pathLength([start,...path,end]):null;
    const availableValue=availablePx!==null?(scale?pixelsToMillimeters(availablePx,scale):availablePx):null;
    let requiredValue:number|null=null;
    const arch=a==="upper"?"superior":"inferior";
    if(incisorSum!==null&&incisorScale&&method==="moyers"&&sex!=="Seleccionar")requiredValue=moyers75Prediction(incisorSum,sex,arch);
    else if(incisorSum!==null&&incisorScale&&method==="tanaka")requiredValue=tanakaJohnstonPrediction(incisorSum,arch);
    const available:[number,number]|null=availableValue===null?null:[availableValue,availableValue];
    const required:[number,number]|null=requiredValue===null?null:[requiredValue,requiredValue];
    rows.push({arch:a==="upper"?"Superior":"Inferior",side,available,required,requiredUnit:"mm",result:scale&&required?classifyRange(available,required):"Pendiente de calibración para comparar",unit:scale?"mm":"px"});
   }
  }
  return {incisorSum,incisorUnit:incisorScale?"mm":"px",incisorScaleAvailable:Boolean(incisorScale),rows};
 },[points,traces,method,sex,calibration]);
 const activePoints=points[view];
 const canExport=Object.values(images).some(Boolean);
 function exportJson(){
  const payload={application:"Yom Dental · Análisis Dentales",analysis:method,images:Object.fromEntries(Object.entries(images).map(([k,v])=>[k,v?{name:v.name,width:v.width,height:v.height}:null])),points,traces,sex,calibration,results:{little,carey,mixed},observations,conclusion,generatedAt:new Date().toISOString(),limitations:"La calibración es opcional. Sin calibración, Little y Carey expresan mediciones geométricas en píxeles relativos. En Moyers y Tanaka-Johnston se muestran medidas observadas en píxeles, pero las predicciones normativas y la discrepancia clínica requieren calibración física independiente de incisivos y arcadas. No comparar píxeles de fotografías distintas."};
  const blob=new Blob([JSON.stringify(payload,null,2)],{type:"application/json"});downloadFile(blob,"YomDental_Analisis_Modelos.json");
 }
 async function exportPdf(){
  const canvas=canvasRef.current;if(!canvas||!image){setError("Carga una imagen antes de generar el PDF.");return;}
  const rows=method==="little"?[
   ...LITTLE_SEGMENTS.map((segment,index)=>({label:"Segmento "+segment.id,value:little?.segments[index]?.toFixed(2)??"Pendiente",reference:"Distancia consecutiva · "+(little?.unit??"px")})),
   {label:view==="lower"?"Índice de Little · arcada inferior":"Irregularidad anterior · adaptación maxilar",value:little?.total?.toFixed(2)??"Pendiente",reference:"Suma de cinco segmentos consecutivos · "+(little?.unit??"px")}
  ]:method==="carey"?[{label:"Perímetro disponible",value:carey?.available.toFixed(2)??"Pendiente",reference:carey?.unit??"px"},{label:"Material dentario",value:carey?.required.toFixed(2)??"Pendiente",reference:carey?.unit??"px"},{label:"Discrepancia",value:carey?.diff.toFixed(2)??"Pendiente",reference:carey?.unit??"px"}]:(mixed?.rows??[]).flatMap(r=>[
   {label:r.arch+" · "+r.side+" · espacio disponible",value:r.available?.[0].toFixed(2)??"Pendiente",reference:r.unit},
   {label:r.arch+" · "+r.side+" · espacio requerido",value:r.required?.[0].toFixed(2)??"Pendiente",reference:(method==="moyers"?"Moyers 75 %":"Tanaka-Johnston")+" · mm"},
   {label:r.arch+" · "+r.side+" · discrepancia",value:r.available&&r.required&&r.unit==="mm"?(r.available[0]-r.required[0]).toFixed(2):"Pendiente",reference:r.unit==="mm"?"mm; positivo = espacio, negativo = apiñamiento":"No calculada: falta calibración de la arcada para comparar unidades"}
  ]);
  const input={title:"Análisis de modelos dentales · "+(method==="carey"&&view==="upper"?"Perímetro de arcada superior":method),mode:"models",fileName:image.name,status:"En proceso",photoDataUrl:canvas.toDataURL("image/jpeg",.92),photoWidth:image.width,photoHeight:image.height,horizontalGuides:false,points:activePoints,results:rows,conclusions:["Resultado de apoyo académico; verificar las referencias y la calidad del modelo.",observations,conclusion].filter(Boolean),visualAssessment:{},observations,professionalConclusion:calibration[view]?"Las mediciones de esta vista se convierten a milímetros mediante calibración física.":"Vista sin calibrar: las distancias se expresan en píxeles relativos y no representan milímetros ni permiten comparación dimensional con otras fotografías.",generatedAt:new Date(),palette:activePalette.colors,paletteName:activePalette.name,logoDataUrl:await loadAvisLogoDataUrl(activePalette.colors.background, activePalette.clinicLogoImage),clinicLogoDataUrl:await loadYomDentalLogoDataUrl(activePalette.colors,activePalette.clinicLogoImage),clinicWatermarkDataUrl:await loadYomDentalWatermarkDataUrl(activePalette.colors,activePalette.clinicLogoImage),birdIconDataUrl:await loadAvisBirdIconDataUrl(activePalette.birdImage,activePalette.colors.background),birdWatermarkDataUrl:await loadAvisBirdWatermarkDataUrl(activePalette.birdImage,activePalette.colors.background),reportLabel:"Reporte de modelos dentales",pdfTypeface};
  const blob=reportFormat==="pdf"?new Blob([new Uint8Array(buildPhotoReportPdf(input)).buffer as ArrayBuffer],{type:"application/pdf"}):await renderPhotoReportImage(input,reportFormat);
  downloadFile(blob,`YomDental_Analisis_Modelos.${reportFormat==="jpeg"?"jpg":reportFormat}`);
 }
 if(method==="intermaxillary")return <IntermaxillaryRelations onBack={()=>{resetModelData();setMethod("little");}} paletteId={paletteId}/>;
 const title=method==="little"?(view==="lower"?"Índice de irregularidad de Little":"Irregularidad anterior · adaptación maxilar"):method==="moyers"?"Dentición mixta · Moyers 75 %":method==="tanaka"?"Dentición mixta · Tanaka-Johnston":view==="upper"?"Perímetro de arcada superior":"Análisis de espacio · Carey";
 return <section className="analysis-page">
  <div className="analysis-heading"><div><button className="text-button" onClick={onBack}>← Volver al inicio</button><p className="eyebrow">YOM DENTAL · MODELOS DENTALES</p><h1>{title}</h1><p>Carga cada vista y sigue la ficha anatómica que aparece para el punto seleccionado. La guía indica diente, superficie, lado y recorrido antes de marcar.</p></div><span className="module-count">{Object.values(images).filter(Boolean).length} / 3 vistas cargadas</span></div>
  <div className="mode-row"><label htmlFor="model-method">Análisis</label><select id="model-method" value={method} onChange={e=>changeMethod(e.target.value as Method)}><option value="little">Little · irregularidad anterior</option><option value="moyers">Moyers · percentil 75 %</option><option value="tanaka">Tanaka-Johnston</option><option value="carey">Carey · perímetro de arcada</option><option value="intermaxillary">Relaciones intermaxilares · sagital, vertical y transversal</option></select></div>
  <div className="guide"><strong>{method==="little"?"Seis referencias anatómicas y cinco segmentos consecutivos":method==="carey"?"Diez anchos mesiodistales y perímetro de arcada": "Incisivos inferiores, espacio disponible y predicción por hemiarcada"}</strong><p>{method==="little"?"El registro utiliza seis referencias ordenadas (P1–P6) y suma las cinco distancias consecutivas P1–P2 a P5–P6. La arcada inferior corresponde a la aplicación original; la superior se identifica únicamente como adaptación, no como norma validada. Sin calibración se expresa en píxeles relativos; con calibración física coplanar, en mm.":method==="carey"?"Carey compara el perímetro disponible con la suma de anchos mesiodistales. Sin calibrar calcula la discrepancia geométrica en píxeles relativos; con calibración, en mm.":"Moyers y Tanaka-Johnston usan la suma real en mm de los cuatro incisivos inferiores para consultar sus referencias. Sin calibrar se muestran las mediciones directas en px; calibra cada imagen para habilitar predicciones. Traza el espacio posterior considerando la posición prevista de los incisivos tras alineación; el registro de una arcada apiñada sin ajuste puede alterar el espacio disponible."}</p></div>
  <div className="mode-row"><label>Vista</label><div className="point-actions">
   {(method==="moyers"||method==="tanaka"?[["incisors","Incisivos inferiores"],["upper","Modelo superior"],["lower","Modelo inferior"]]:[["upper","Modelo superior"],["lower","Modelo inferior"]]).map(([k,label])=><button key={k} className={view===k?"primary":"secondary"} onClick={()=>changeView(k as ViewKey)}>{label}</button>)}
  </div></div>
  <div className="workspace">
   <section className="panel photo-panel"><div className="panel-heading"><div><h2>{view==="incisors"?"Incisivos inferiores":view==="upper"?"Modelo superior":"Modelo inferior"}</h2><p>Sube una imagen nítida, sin perspectiva excesiva y con la arcada completa visible.</p></div></div>
    <ImageIntake label="Modelo de estudio" onChange={loadImage} backgroundRemoval />
    {image&&<div className="file-meta"><strong>{image.name}</strong><span>{image.width} × {image.height} px</span></div>}
    {error&&<p className="error-text" role="alert">{error}</p>}
    {image?<><div className="zoom-row"><label>Zoom</label><input type="range" min=".2" max="3" step=".05" value={zoom} onChange={e=>setZoom(Number(e.target.value))}/><span>{Math.round(zoom*100)} %</span><button className="small-button" onClick={()=>setZoom(.7)}>Restablecer</button></div><div className="image-viewport"><canvas ref={canvasRef} onClick={clickCanvas} style={{width:image.width*zoom,height:image.height*zoom,cursor:placing||traceMode||calibrationMode?"crosshair":"default"}}/></div></>:<div className="image-empty"><span>▧</span><strong>Vista no cargada</strong><p>Selecciona la imagen o fotografía del modelo que corresponde a esta vista.</p></div>}
    {calibrationMode&&<div className="guide placement-guide"><strong>Calibración · dos referencias</strong><p>Marca dos puntos extremos de una distancia física conocida de {knownDistanceMm} mm, medida con regla o patrón. Ambos deben estar en el mismo plano que el modelo y dentro de esta misma fotografía.</p></div>}{traceMode&&<div className="guide placement-guide"><strong>{activeTraceGuide?.title}</strong><p>{activeTraceGuide?.text}</p><p className="clinical-note">Haz clic en varios puntos siguiendo la curva y pulsa “Finalizar” cuando llegues al extremo indicado.</p></div>}
    <div className="point-controls"><label htmlFor="model-point">Punto anatómico / dental</label><select id="model-point" value={selected} onChange={e=>setSelected(e.target.value)}>{options.map(([k,label])=><option key={k} value={k}>{k} · {label}</option>)}</select>
     <div className="point-actions"><button className="primary" disabled={!image||!selected||!!traceMode||calibrationMode} onClick={()=>setPlacing(true)}>Colocar / corregir punto</button><button className="secondary" disabled={!activePoints[selected]} onClick={deleteSelected}>Eliminar punto</button><button className="secondary" onClick={resetCurrent}>Limpiar vista</button></div>
     <div className="point-list">{options.map(([k])=><button key={k} className={activePoints[k]?"point-chip point-done":"point-chip"} onClick={()=>setSelected(k)}>{activePoints[k]?"✓ ":""}{k}</button>)}</div>
     <div className="point-controls"><h3>Calibración física opcional</h3><label className="visual-field"><span>Distancia patrón conocida (mm)</span><input className="calibration-input" type="number" min="0.01" step="0.01" value={knownDistanceMm} onChange={e=>{setKnownDistanceMm(e.target.value);setCalibration(prev=>{const next={...prev};delete next[view];return next;});setCalibrationPoints([]);}}/></label><div className="point-actions"><button className="secondary" disabled={!image||!!traceMode} onClick={()=>{if(calibrationMode){setCalibrationMode(false);setCalibrationPoints([]);}else{setCalibrationPoints([]);setCalibration(prev=>{const next={...prev};delete next[view];return next;});setCalibrationMode(true);setPlacing(false);setError("");}}}>{calibrationMode?"Cancelar calibración":"Marcar escala con dos puntos"}</button><span className="point-progress">{calibration[view]?calibration[view]!.pxPerMm.toFixed(3)+" px/mm":"Sin calibrar"}</span></div><p className="clinical-note">Fotografía de calibración: coloca una regla milimetrada u objeto de longitud conocida junto al modelo, en el mismo plano y a la misma altura; evita inclinar la cámara y procura que ambos queden enfocados. Después introduce la longitud real y marca sus dos extremos sobre la imagen. La calibración no se deduce solo por detectar la regla: requiere confirmar los dos puntos y la medida física. Cada fotografía necesita su propia escala.</p></div>

    </div>
    {(method==="carey"||method==="moyers"||method==="tanaka")&&view!=="incisors"&&<div className="point-controls"><h3>Recorrido curvo del espacio</h3>{method==="carey"?<button className="secondary" disabled={calibrationMode} onClick={()=>traceMode?finishTrace():beginTrace("perimeter")}>{traceMode?"Finalizar perímetro":"Trazar perímetro completo"}</button>:<div className="point-actions">{["Derecho","Izquierdo"].map(side=><button key={side} className="secondary" disabled={calibrationMode} onClick={()=>traceMode===side?finishTrace():beginTrace(side)}>{traceMode===side?"Finalizar "+side:"Trazar "+side}</button>)}</div>}<p className="clinical-note">Marca varios puntos siguiendo la curvatura real del arco. No cierres el recorrido por fuera de los puntos anatómicos.</p></div>}
    <div className="guide landmark-guide"><strong>{selectedPointGuide.title} · Dónde va este marcador</strong><p><b>Ubicación:</b> {selectedPointGuide.where}</p><p><b>Colocación:</b> {selectedPointGuide.place}</p><p><b>Verificación:</b> {selectedPointGuide.check}</p><p className="clinical-note">Orientación: mesial siempre hacia la línea media; distal en sentido posterior. Derecha e izquierda corresponden al paciente, no a la posición que ocupa la imagen en pantalla.</p></div>
   </section>
   <aside className="panel results-panel"><div className="panel-heading"><div><h2>Resultados</h2><p>Los valores se actualizan con los puntos disponibles.</p></div></div>
    {(method==="moyers"||method==="tanaka")&&view==="incisors"&&<p className="unit-notice">Coloca mesial y distal de 42, 41, 31 y 32. Sin calibración, Yom Dental suma los anchos en px; con calibración, los expresa en mm y habilita la predicción normativa.</p>}
    {method==="moyers"&&<div className="form-field"><label htmlFor="model-sex">Sexo requerido por la tabla Moyers</label><select id="model-sex" value={sex} onChange={e=>setSex(e.target.value as typeof sex)}><option>Seleccionar</option><option>Femenino</option><option>Masculino</option></select></div>}

    {method==="little"&&<><div className="unit-notice">Se requieren seis referencias P1–P6. El índice es la suma de los cinco segmentos consecutivos. Sin calibrar: px relativos; con calibración física coplanar: mm.</div><table><thead><tr><th>Segmento</th><th>Distancia</th></tr></thead><tbody>{LITTLE_SEGMENTS.map((segment,i)=><tr key={segment.id}><td>{segment.id}</td><td className="result-value">{little?.segments[i]?.toFixed(2)??"—"} {little?.unit??"px"}</td></tr>)}</tbody></table><p className="result-value">{view==="lower"?"Índice de Little · arcada inferior":"Irregularidad anterior · adaptación maxilar"}: {little?.total?.toFixed(2)??"Pendiente"} {little?.unit??"px"}</p><p className="result-value">Grado de apiñamiento: {little?.severity??"Pendiente"}</p><p className="clinical-note">Clasificación orientativa para el índice original en arcada inferior, con calibración en mm: 0 = nulo; mayor de 0 a 3 mm = leve; mayor de 3 a 6 mm = moderado; mayor de 6 mm = severo. En arcada superior se muestra solo una adaptación descriptiva, no una clasificación validada. Sin calibración no se asigna grado.</p><p className="clinical-note">{view==="lower"?"Aplicación original del índice de Little.":"Adaptación descriptiva para arcada superior; no equivale a una norma validada del índice de Little."}</p></>}
    {method==="carey"&&<><div className="unit-notice">Se requieren 20 puntos mesial/distal y el perímetro completo. Sin calibrar, anchos, perímetro y discrepancia se calculan en px relativos; con calibración, en mm.</div><table><tbody><tr><td>Espacio disponible</td><td className="result-value">{carey?.available.toFixed(2)??"—"} {carey?.unit??"px"}</td></tr><tr><td>Material dentario</td><td className="result-value">{carey?.required.toFixed(2)??"—"} {carey?.unit??"px"}</td></tr><tr><td>Discrepancia</td><td className="result-value">{carey?.diff.toFixed(2)??"—"} {carey?.unit??"px"}</td></tr></tbody></table><p>{carey?carey.diff>0?"Exceso de espacio relativo":carey.diff<0?"Déficit de espacio relativo":"Equilibrio geométrico relativo":"Faltan puntos o recorrido."}</p></>}
    {(method==="moyers"||method==="tanaka")&&<><div className="unit-notice">Sin calibrar, se calculan y muestran las medidas observadas en px por fotografía. Las predicciones Moyers/Tanaka y la discrepancia entre imágenes se habilitan al calibrar incisivos y cada arcada por separado.</div><p className="clinical-note">Σ incisivos inferiores: {mixed?.incisorSum?.toFixed(2)??"Pendiente"} {mixed?.incisorUnit??"px"}</p><table><thead><tr><th>Arcada / lado</th><th>Disponible</th><th>Requerido</th><th>Discrepancia</th><th>Resultado</th></tr></thead><tbody>{(mixed?.rows??["Superior · Derecho","Superior · Izquierdo","Inferior · Derecho","Inferior · Izquierdo"].map(label=>({arch:label.split(" · ")[0],side:label.split(" · ")[1],available:null,required:null,unit:"px",requiredUnit:"mm",result:"Pendiente"}))).map((r,i)=><tr key={i}><td>{r.arch} · {r.side}</td><td>{r.available!==null?r.available[0].toFixed(2)+" "+r.unit:"—"}</td><td>{r.required!==null?r.required[0].toFixed(2)+" "+r.requiredUnit:"—"}</td><td>{r.available!==null&&r.required!==null&&r.unit==="mm"?(r.available[0]-r.required[0]).toFixed(2)+" mm":"—"}</td><td>{r.result}</td></tr>)}</tbody></table><p className="clinical-note">Moyers estima por hemiarcada el ancho combinado de canino y premolares al percentil 75 %. Tanaka-Johnston calcula 11 + (Σ incisivos inferiores/2) para maxilar y 10.5 + (Σ incisivos inferiores/2) para mandibular.</p></>}
    <div className="form-field"><label htmlFor="model-observations">Observaciones</label><textarea id="model-observations" rows={3} value={observations} onChange={e=>setObservations(e.target.value)}/></div><div className="form-field"><label htmlFor="model-conclusion">Conclusión profesional / docente</label><textarea id="model-conclusion" rows={3} value={conclusion} onChange={e=>setConclusion(e.target.value)}/></div>
    <div className="form-field"><label htmlFor="model-report-format">Formato del informe</label><select id="model-report-format" value={reportFormat} onChange={e=>setReportFormat(e.target.value as "pdf"|"png"|"jpeg")}><option value="pdf">PDF</option><option value="png">PNG</option><option value="jpeg">JPG</option></select></div><button className="primary download-button" disabled={!image} onClick={exportPdf}>Descargar informe de esta vista ({reportFormat.toUpperCase()})</button><button className="secondary download-button" disabled={!canExport} onClick={exportJson}>Exportar análisis completo (JSON)</button><p className="clinical-note">La calibración es opcional para las mediciones directas. Sin escala, las distancias se muestran en píxeles relativos; para predicciones normativas y resultados comparables en milímetros, calibra cada fotografía por separado.</p>
   </aside>
  </div>
 </section>;
}
