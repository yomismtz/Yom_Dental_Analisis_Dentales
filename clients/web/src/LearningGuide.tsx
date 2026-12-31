import React, { useState } from "react";

type GuideKind = "learn" | "calibration" | "help";
const modules = [
 {id:"ceph",name:"Cefalometría",intro:"Estudio de relaciones craneofaciales mediante puntos, planos y medidas angulares o lineales en una telerradiografía lateral.",items:[
  ["Puntos anatómicos","Sella (S): centro de la silla turca. Nasion (N): punto anterior de la sutura frontonasal. A (Subespinal): punto más profundo de la concavidad anterior maxilar. B (Supramentale): punto más profundo de la concavidad anterior mandibular. Pogonion (Pog): punto más anterior del mentón óseo. Gnathion (Gn) y Gonion (Go): referencias del contorno mandibular; su definición depende del trazado utilizado."],
  ["Planos y ángulos","SNA relaciona la posición maxilar con la base craneal; SNB relaciona la posición mandibular; ANB expresa la diferencia angular entre ambos. El plano mandibular y el eje facial ayudan a describir el patrón vertical. Cada resultado depende de la identificación reproducible de los puntos y de la técnica radiográfica."],
  ["Cómo se mide","Se localizan los puntos sobre la telerradiografía, se construyen las líneas o planos definidos por el método y se calcula el ángulo o distancia. Verifica lateralidad, calidad, magnificación, orientación y calibración antes de interpretar."],
  ["Interpretación y límites","Una cifra aislada no determina un diagnóstico. Considera edad, sexo cuando corresponda a la norma, crecimiento, patrón vertical, compensaciones dentales, tejidos blandos y población de referencia. Las normas no son universales."]
 ]},
 {id:"photo",name:"Análisis fotográfico",intro:"Describe proporciones faciales, simetría, perfil y relaciones dentolabiales a partir de fotografías estandarizadas.",items:[
  ["Referencias y puntos","Los puntos dependen de la modalidad: frontal en reposo, sonrisa, perfil u otras vistas. Se deben identificar en la guía específica de cada modalidad; no extrapoles puntos de una vista a otra."],
  ["Cómo se mide","Se marcan puntos o referencias y se calculan distancias, proporciones y relaciones definidas por el método. Las medidas en píxeles no son milímetros si no existe una referencia de longitud en el mismo plano."],
  ["Interpretación","La fotografía documenta tejidos blandos y expresión en una postura concreta. No sustituye la exploración clínica ni permite inferir por sí sola relaciones esqueléticas. Expresión, inclinación de cabeza, lente y distancia modifican la apariencia."]
 ]},
 {id:"pan",name:"Panorámica",intro:"Herramienta de observación general de dentición y estructuras maxilomandibulares en una imagen con distorsión y magnificación variables.",items:[
  ["Qué observar","Presencia y desarrollo dentario, erupción, raíces, estructuras óseas, cóndilos, senos maxilares, simetría aparente y hallazgos que requieran evaluación adicional."],
  ["Trazado de Levandoski","El análisis describe relaciones y dimensiones radiográficas de referencias mandibulares. La localización de puntos debe seguir el protocolo elegido y mantenerse constante. No asumir que una medición lineal panorámica equivale a una dimensión anatómica real."],
  ["Limitaciones","La panorámica presenta magnificación no uniforme, superposición y distorsión geométrica. No usarla como regla milimétrica sin un método de calibración validado para esa región y equipo."]
 ]},
 {id:"models",name:"Modelos dentales",intro:"Analiza espacio, tamaño dentario y relaciones entre arcadas en modelos o registros digitales.",items:[
  ["Little","El índice de irregularidad de Little suma los desplazamientos lineales de los puntos de contacto anatómicos de los seis dientes anteriores inferiores: cinco segmentos entre seis puntos. La clasificación original se aplica al arco mandibular; no trasladar automáticamente sus categorías al maxilar."],
  ["Moyers y Tanaka–Johnston","Métodos de predicción del tamaño de caninos y premolares no erupcionados a partir de dientes permanentes ya erupcionados. Utilizan tablas o ecuaciones y dependen de la población y del protocolo. No son intercambiables sin indicar el método."],
  ["Carey y discrepancia de espacio","Comparan espacio disponible y requerido en el arco según el protocolo de medición. Documenta qué dientes y segmentos se incluyeron, puntos de contacto y unidades."],
  ["Cómo medir","Modelo estable, vista perpendicular, escala en el mismo plano y sin perspectiva oblicua. Comprueba que los contactos, bordes incisales y cúspides sean visibles; registra si el modelo es físico o digital."]
 ]},
 {id:"age",name:"Edad y maduración",intro:"Métodos radiográficos y de maduración que estiman desarrollo dental o esquelético; no equivalen a edad cronológica.",items:[
  ["Nolla","Clasifica el desarrollo de cada diente permanente en estadios radiográficos. El estadio se asigna comparando la morfología y formación radicular con los criterios originales."],
  ["Demirjian","Puntúa estadios de desarrollo de dientes mandibulares seleccionados y convierte las puntuaciones en madurez dental mediante tablas específicas. La conversión depende de sexo y población de referencia."],
  ["CVM y Fishman","CVM valora cambios morfológicos de vértebras cervicales en una lateral; Fishman utiliza indicadores de maduración esquelética en radiografía de mano-muñeca. Aplicar exactamente los estadios y límites publicados."],
  ["Greulich–Pyle","Compara radiografía de mano y muñeca con atlas de maduración ósea. Es una estimación dependiente de la población de referencia y del lector."]
 ]},
 {id:"integrate",name:"Integrar análisis",intro:"Reúne archivos JSON exportados por los módulos y organiza los datos disponibles en un expediente.",items:[
  ["Qué integra","Importa los resultados estructurados de los módulos. No vuelve a analizar las fotografías ni reconstruye datos que no estén en los JSON."],
  ["Cómo interpretar","Distingue resultados medidos, observaciones introducidas por el profesional y datos ausentes. Un dato ausente significa no evaluado, no normal."],
  ["Uso responsable","Revisa cada archivo fuente, confirma identidad y fecha del estudio, y redacta una conclusión integradora basada en la exploración y el criterio profesional."]
 ]}
];
const refs = [
 "Steiner CC. Cephalometrics for you and me. Am J Orthod. 1953;39(10):729-755.",
 "McNamara JA Jr. A method of cephalometric evaluation. Am J Orthod. 1984;86(6):449-469.",
 "Arnett GW, Bergman RT. Facial keys to orthodontic diagnosis and treatment planning. Part I. Am J Orthod Dentofacial Orthop. 1993;103(4):299-312.",
 "Farkas LG. Anthropometry of the head and face in medicine. New York: Elsevier North-Holland; 1981.",
 "Little RM. The irregularity index: a quantitative score of mandibular anterior alignment. Am J Orthod. 1975;68(5):554-563.",
 "Moyers RE. Handbook of orthodontics. 4th ed. Chicago: Year Book Medical Publishers; 1988.",
 "Tanaka MM, Johnston LE Jr. The prediction of the size of unerupted canines and premolars in a contemporary orthodontic population. J Am Dent Assoc. 1974;88(4):798-801.",
 "Nolla CM. The development of the permanent teeth. J Dent Child. 1960;27:254-266.",
 "Demirjian A, Goldstein H, Tanner JM. A new system of dental age assessment. Hum Biol. 1973;45(2):211-227.",
 "Fishman LS. Radiographic evaluation of skeletal maturation. A clinically oriented method based on hand-wrist films. Angle Orthod. 1982;52(2):88-112.",
 "Greulich WW, Pyle SI. Radiographic atlas of skeletal development of the hand and wrist. 2nd ed. Stanford: Stanford University Press; 1959."
];
export default function LearningGuide({onClose,initialTab="learn"}:{onClose:()=>void;initialTab?:GuideKind}) {
 const [tab,setTab]=useState<GuideKind>(initialTab);
 const [moduleId,setModuleId]=useState("ceph");
 const [kind,setKind]=useState("Sugerencia");
 const [where,setWhere]=useState("");
 const [message,setMessage]=useState("");
 const [sender,setSender]=useState("");
 const [notice,setNotice]=useState("");
 const current=modules.find(m=>m.id===moduleId)||modules[0];
 const submitFeedback=()=>{
  if(!message.trim()){setNotice("Describe brevemente tu comentario antes de continuar.");return;}
  const subject=encodeURIComponent("Yom Dental · "+kind+(where?" · "+where:""));
  const body=encodeURIComponent("Tipo: "+kind+"\nMódulo: "+(where||"No especificado")+"\nContacto (opcional): "+(sender||"No proporcionado")+"\n\nComentario:\n"+message+"\n\nEnviado desde el formulario de ayuda de Yom Dental.");
  window.location.href="mailto:yomdental@gmail.com?subject="+subject+"&body="+body;
  setNotice("Se abrió tu aplicación de correo con el mensaje preparado. Revisa el destinatario y pulsa Enviar.");
 };
 return <div className="yd-guide-backdrop" role="presentation" onMouseDown={e=>{if(e.target===e.currentTarget)onClose();}}>
  <section className="yd-guide-dialog" role="dialog" aria-modal="true" aria-labelledby="yd-guide-title">
   <button className="yd-guide-close" onClick={onClose} aria-label="Cerrar">×</button>
   <p className="yd-guide-kicker">YOM DENTAL · CENTRO DE CONSULTA</p>
   <h2 id="yd-guide-title">{tab==="learn"?"Modo educativo":tab==="calibration"?"Guía de calibración":"Ayúdanos a mejorar Yom Dental"}</h2>
   <nav className="yd-guide-tabs" aria-label="Recursos de ayuda">
    <button className={tab==="learn"?"active":""} onClick={()=>setTab("learn")}>Modo educativo</button>
    <button className={tab==="calibration"?"active":""} onClick={()=>setTab("calibration")}>Calibración</button>
    <button className={tab==="help"?"active":""} onClick={()=>setTab("help")}>Ayúdame</button>
   </nav>
   {tab==="learn"&&<div className="yd-guide-content">
    <p className="yd-guide-intro">Consulta los fundamentos, puntos anatómicos, procedimientos de medición e interpretación de cada herramienta. Las normas deben aplicarse según el método, población y edad correspondientes.</p>
    <label className="yd-guide-select">Selecciona un módulo<select value={moduleId} onChange={e=>setModuleId(e.target.value)}>{modules.map(m=><option key={m.id} value={m.id}>{m.name}</option>)}</select></label>
    <h3>{current.name}</h3><p>{current.intro}</p>
    {current.items.map(([title,body])=><article className="yd-guide-topic" key={title}><h4>{title}</h4><p>{body}</p></article>)}
    <h3>Referencias bibliográficas · Vancouver</h3>
    <p className="yd-guide-caution">Bibliografía base para los métodos clásicos. Antes de fijar una norma numérica en un informe, comprueba edición, población, criterios y protocolo específico utilizado por el módulo.</p>
    <ol className="yd-guide-references">{refs.map((r,i)=><li key={i}>{r}</li>)}</ol>
   </div>}
   {tab==="calibration"&&<div className="yd-guide-content">
    <p className="yd-guide-intro">La calibración convierte una distancia en píxeles en una longitud conocida. Sin una referencia física visible y coplanar, una fotografía no proporciona una escala real fiable.</p>
    <article className="yd-guide-topic"><h4>Modelos dentales: regla junto al modelo</h4><ul><li>Coloca una regla milimétrica junto al modelo, a la misma altura y en el mismo plano que la superficie que medirás.</li><li>Fotografía perpendicularmente, centrando el modelo y la regla; evita perspectiva oblicua, inclinación y sombras.</li><li>Mantén escala y objeto en foco. No uses una regla situada detrás o por encima del modelo.</li><li>Si las medidas se toman en distintas vistas, calibra cada fotografía por separado.</li></ul></article>
    <article className="yd-guide-topic"><h4>Fotografías dentales: medida física de referencia</h4><ul><li>Cuando el protocolo lo permita, mide físicamente con calibrador un diente de referencia (por ejemplo, ancho mesiodistal) y registra el valor real en milímetros.</li><li>Usa el mismo diente visible en la fotografía, sin rotación ni superposición que altere sus bordes.</li><li>Introduce la medida real solo si el módulo ofrece un campo de calibración compatible; no uses una medida estimada.</li><li>Una referencia fuera del plano dental o una fotografía con perspectiva puede producir errores de escala.</li></ul></article>
    <article className="yd-guide-topic"><h4>Calidad de imagen</h4><ul><li>Cámara perpendicular al plano de medición; distancia suficiente para reducir distorsión de perspectiva.</li><li>Enfoque nítido, iluminación uniforme, sin reflejos que oculten bordes.</li><li>Evita zoom digital, recortes que eliminen la referencia, filtros, correcciones geométricas y cambios de proporción.</li><li>Conserva el archivo original. Las fotografías clínicas y radiografías deben estar desidentificadas antes de compartirlas.</li></ul></article>
    <article className="yd-guide-topic"><h4>Qué no debe calibrarse con una regla genérica</h4><p>Las radiografías panorámicas presentan magnificación y distorsión no uniformes; una regla añadida fuera del plano anatómico no corrige esos efectos. Las telerradiografías también requieren conocer la magnificación del equipo o un método validado. No conviertas píxeles en milímetros si no se ha establecido una escala válida.</p></article>
    <p className="yd-guide-caution">Importante: la calibración no corrige perspectiva, distorsión óptica, movimiento ni una mala localización de puntos. Verifica la calibración en cada imagen y conserva la medida física original.</p>
   </div>}
   {tab==="help"&&<div className="yd-guide-content">
    <p className="yd-guide-intro">Cuéntanos qué ocurrió o qué te gustaría mejorar. El formulario prepara un correo dirigido al equipo de Yom Dental.</p>
    <label className="yd-guide-select">Tipo de comentario<select value={kind} onChange={e=>setKind(e.target.value)}><option>Error</option><option>Dificultad de uso</option><option>Sugerencia</option><option>Solicitud de mejora</option><option>Otro comentario</option></select></label>
    <label className="yd-guide-select">Módulo relacionado (opcional)<select value={where} onChange={e=>setWhere(e.target.value)}><option value="">No especificado</option>{modules.map(m=><option key={m.id}>{m.name}</option>)}</select></label>
    <label className="yd-guide-select">Tu correo (opcional)<input type="email" value={sender} onChange={e=>setSender(e.target.value)} placeholder="Para poder responderte"/></label>
    <label className="yd-guide-select">Describe tu comentario<textarea rows={6} value={message} onChange={e=>setMessage(e.target.value)} placeholder="Describe el error, dificultad o sugerencia…"/></label>
    <button className="primary yd-guide-submit" onClick={submitFeedback}>Preparar correo</button>
    {notice&&<p className="yd-guide-caution" role="status">{notice}</p>}
    <p className="yd-guide-caution">El destinatario no se muestra en pantalla. Al pulsar el botón se abre el programa de correo configurado en tu dispositivo; el mensaje no se envía hasta que confirmes «Enviar» en ese programa. No adjuntes fotografías ni datos identificables de pacientes.</p>
   </div>}
  </section>
 </div>;
}
