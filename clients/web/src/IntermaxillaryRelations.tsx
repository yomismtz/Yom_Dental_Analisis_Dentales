import React, { useEffect, useMemo, useRef, useState } from "react";
import PhotoGallery from "./PhotoGallery";
import { buildPhotoReportPdf, loadAvisLogoDataUrl, loadAvisBirdIconDataUrl, loadAvisBirdWatermarkDataUrl, loadYomDentalLogoDataUrl, loadYomDentalWatermarkDataUrl } from "./pdfReport";
import { getAvisPalette } from "./themePalettes";

type XY = { x: number; y: number };
type Dentition = "permanente" | "mixta" | "temporal";
type ViewKey =
  | "occlusion_frontal" | "occlusion_right" | "occlusion_left"
  | "upper_occlusal" | "upper_frontal" | "upper_right" | "upper_left"
  | "lower_occlusal" | "lower_frontal" | "lower_right" | "lower_left";
type ImageInfo = { url: string; name: string; width: number; height: number; fingerprints: string[]; editedUrl?: string };
function photoFingerprints(image: HTMLImageElement): string[] {
  const hashes: string[] = [];
  for (const angle of [0, 90, 180, 270]) {
    const quarterTurn = angle % 180 !== 0;
    const width = quarterTurn ? image.naturalHeight : image.naturalWidth;
    const height = quarterTurn ? image.naturalWidth : image.naturalHeight;
    const rotated = document.createElement("canvas"); rotated.width = 128; rotated.height = 128;
    const rctx = rotated.getContext("2d"); if (!rctx) continue;
    const scale = Math.min(116 / width, 116 / height);
    rctx.translate(64, 64); rctx.rotate(angle * Math.PI / 180);
    rctx.drawImage(image, -image.naturalWidth * scale / 2, -image.naturalHeight * scale / 2, image.naturalWidth * scale, image.naturalHeight * scale);
    const sample = document.createElement("canvas"); sample.width = 9; sample.height = 8;
    const ctx = sample.getContext("2d", { willReadFrequently: true }); if (!ctx) continue;
    ctx.drawImage(rotated, 0, 0, 9, 8);
    const pixels = ctx.getImageData(0, 0, 9, 8).data;
    let bits = "";
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
      const left = (y * 9 + x) * 4, right = left + 4;
      const a = pixels[left] * .299 + pixels[left + 1] * .587 + pixels[left + 2] * .114;
      const b = pixels[right] * .299 + pixels[right + 1] * .587 + pixels[right + 2] * .114;
      bits += a > b ? "1" : "0";
    }
    hashes.push(bits);
  }
  return hashes;
}
function similarFingerprint(a: string[], b: string[]): boolean {
  return a.some(left => b.some(right => {
    let distance = 0; for (let i = 0; i < Math.min(left.length, right.length); i++) if (left[i] !== right[i]) distance++;
    return left.length === 64 && right.length === 64 && distance <= 3;
  }));
}
type ImageMap = Partial<Record<ViewKey, ImageInfo>>;
type PointMap = Partial<Record<ViewKey, Record<string, XY>>>;

const VIEW_GROUPS: Array<{ title: string; items: Array<{ key: ViewKey; label: string }> }> = [
  { title: "Modelos en oclusión", items: [
    { key: "occlusion_frontal", label: "Oclusión · frontal" },
    { key: "occlusion_right", label: "Oclusión · lateral derecha" },
    { key: "occlusion_left", label: "Oclusión · lateral izquierda" },
  ]},
  { title: "Modelo superior individual", items: [
    { key: "upper_occlusal", label: "Superior · oclusal" },
    { key: "upper_frontal", label: "Superior · frontal" },
    { key: "upper_right", label: "Superior · lateral derecha" },
    { key: "upper_left", label: "Superior · lateral izquierda" },
  ]},
  { title: "Modelo inferior individual", items: [
    { key: "lower_occlusal", label: "Inferior · oclusal" },
    { key: "lower_frontal", label: "Inferior · frontal" },
    { key: "lower_right", label: "Inferior · lateral derecha" },
    { key: "lower_left", label: "Inferior · lateral izquierda" },
  ]},
];
const ALL_VIEWS = VIEW_GROUPS.flatMap(group => group.items);
const LABELS: Record<string, string> = {
  molarUpper: "Cúspide mesiovestibular del primer molar superior",
  molarLower: "Surco vestibular del primer molar inferior",
  canineUpper: "Cúspide del canino superior",
  canineLower: "Cúspide del canino inferior",
  terminalUpper: "Punto más distal del segundo molar temporal superior",
  terminalLower: "Punto más distal del segundo molar temporal inferior",
  overjetUpper: "Borde incisal del incisivo central superior",
  overjetLower: "Borde incisal del incisivo central inferior",
  upperIncisal: "Borde incisal del incisivo central superior",
  lowerIncisal: "Borde incisal del incisivo central inferior",
  upperGingival: "Límite gingival del incisivo central superior",
  lowerGingival: "Límite gingival del incisivo central inferior",
};
function pointOptions(view: ViewKey, dentition: Dentition): Array<[string, string]> {
  if (view === "occlusion_right" || view === "occlusion_left") {
    const result: Array<[string, string]> = dentition === "temporal"
      ? [["terminalUpper", LABELS.terminalUpper], ["terminalLower", LABELS.terminalLower], ["overjetUpper", LABELS.overjetUpper], ["overjetLower", LABELS.overjetLower]]
      : [["molarUpper", LABELS.molarUpper], ["molarLower", LABELS.molarLower], ["canineUpper", LABELS.canineUpper], ["canineLower", LABELS.canineLower], ["overjetUpper", LABELS.overjetUpper], ["overjetLower", LABELS.overjetLower]];
    return result;
  }
  if (view === "occlusion_frontal") return [["upperIncisal", LABELS.upperIncisal], ["lowerIncisal", LABELS.lowerIncisal]];
  if (view === "upper_frontal") return [["upperGingival", LABELS.upperGingival], ["upperIncisal", LABELS.upperIncisal]];
  if (view === "lower_frontal") return [["lowerGingival", LABELS.lowerGingival], ["lowerIncisal", LABELS.lowerIncisal]];
  return [];
}

function relationPointGuide(view:ViewKey,dentition:Dentition,code:string):{where:string;place:string;check:string}{
 const side=view==="occlusion_right"?"derecho":view==="occlusion_left"?"izquierdo":"frontal";
 const guides:Record<string,{where:string;place:string;check:string}>={
  molarUpper:{where:"Vértice de la cúspide mesiovestibular del primer molar permanente superior (16 derecho o 26 izquierdo).",place:"En vista lateral, identifica el primer molar superior y marca la punta de su cúspide mesiovestibular, no el centro de la corona.",check:"Debe compararse con el surco vestibular del primer molar inferior. Confirma que la vista corresponde al lado "+side+" del paciente."},
  molarLower:{where:"Surco vestibular principal del primer molar permanente inferior (46 derecho o 36 izquierdo).",place:"Marca el punto donde el surco vestibular principal cruza la superficie oclusal, no una cúspide ni el margen gingival.",check:"Debe compararse con la cúspide mesiovestibular del primer molar superior. Confirma el lado del paciente."},
  canineUpper:{where:"Vértice de la cúspide del canino permanente superior (13 derecho o 23 izquierdo).",place:"Localiza la punta cuspídea del canino superior en la vista lateral y marca su extremo más prominente.",check:"No uses la cúspide del primer premolar ni el borde incisal del lateral."},
  canineLower:{where:"Vértice de la cúspide del canino permanente inferior (43 derecho o 33 izquierdo).",place:"Localiza la punta cuspídea del canino inferior y marca su extremo más prominente.",check:"No uses la cúspide del primer premolar ni el borde incisal del lateral."},
  terminalUpper:{where:"Punto más posterior de la superficie distal del segundo molar temporal superior.",place:"Identifica el segundo molar temporal superior y marca el extremo más distal de su corona, siguiendo el contorno distal.",check:"Solo se utiliza en dentición temporal; no lo sustituyas por el primer molar permanente."},
  terminalLower:{where:"Punto más posterior de la superficie distal del segundo molar temporal inferior.",place:"Identifica el segundo molar temporal inferior y marca el extremo más distal de su corona, siguiendo el contorno distal.",check:"Solo se utiliza en dentición temporal; no lo sustituyas por el primer molar permanente."},
  overjetUpper:{where:"Borde incisal del incisivo central superior, en la vista lateral.",place:"Marca el punto más anterior del borde incisal superior que participa en la relación horizontal con el incisivo inferior.",check:"Mantén la misma referencia de incisivo en ambos registros y no marques el labio ni la cara vestibular."},
  overjetLower:{where:"Borde incisal del incisivo central inferior, en la vista lateral.",place:"Marca el punto más anterior del borde incisal inferior que se relaciona con el incisivo superior.",check:"No marques el borde gingival ni el centro de la corona."},
  upperIncisal:{where:"Borde incisal de los incisivos centrales superiores, en la vista frontal u oclusal en oclusión.",place:"Marca el punto medio del borde incisal entre los incisivos centrales superiores, usando la línea media como referencia.",check:"No coloques el marcador en un solo incisivo lateral ni en el labio."},
  lowerIncisal:{where:"Borde incisal de los incisivos centrales inferiores, en la vista frontal u oclusal en oclusión.",place:"Marca el punto medio del borde incisal entre los incisivos centrales inferiores, usando la línea media como referencia.",check:"No coloques el marcador en un solo incisivo lateral ni en el mentón."},
  upperGingival:{where:"Margen gingival de los incisivos centrales superiores, en la vista frontal.",place:"Marca el punto medio del margen gingival entre ambos incisivos centrales superiores. Si se requiere un zenit gingival individual, este punto medio no lo sustituye.",check:"No marques la papila interincisiva ni el labio."},
  lowerGingival:{where:"Margen gingival de los incisivos centrales inferiores, en la vista frontal.",place:"Marca el punto medio del margen gingival entre ambos incisivos centrales inferiores.",check:"No marques la papila interincisiva ni el mentón."}
 };
 const guide=guides[code]??{where:"Referencia anatómica del análisis.",place:"Selecciona el punto y sigue la referencia descrita en el nombre.",check:"Confirma la vista y la orientación antes de marcar."};
 return {...guide,check:guide.check+` Vista activa: ${side}.`+(dentition==="temporal"?" Verifica que la referencia sea de dentición temporal.":dentition==="mixta"?" En dentición mixta, confirma que el diente de referencia ya esté erupcionado y sea identificable.":"")};
}


export default function IntermaxillaryRelations({ onBack, paletteId }: { onBack: () => void; paletteId: string }) {
  const [dentition, setDentition] = useState<Dentition | "">("");
  const [images, setImages] = useState<ImageMap>({});
  const [points, setPoints] = useState<PointMap>({});
  const [activeView, setActiveView] = useState<ViewKey>("occlusion_frontal");
  const [selectedPoint, setSelectedPoint] = useState("upperIncisal");
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState("");
  const [zoom, setZoom] = useState(1);
  const [horizontalRelation, setHorizontalRelation] = useState<Record<"Derecha" | "Izquierda", string>>({ Derecha: "Pendiente", Izquierda: "Pendiente" });
  const [molarRelation, setMolarRelation] = useState<Record<"Derecha" | "Izquierda", string>>({ Derecha: "Pendiente", Izquierda: "Pendiente" });
  const [canineRelation, setCanineRelation] = useState<Record<"Derecha" | "Izquierda", string>>({ Derecha: "Pendiente", Izquierda: "Pendiente" });
  const [terminalRelation, setTerminalRelation] = useState<Record<"Derecha" | "Izquierda", string>>({ Derecha: "Pendiente", Izquierda: "Pendiente" });
  const [verticalRelation, setVerticalRelation] = useState("Pendiente");
  const [anteriorDirection, setAnteriorDirection] = useState<Record<string, "left" | "right">>({
    occlusion_right: "left", occlusion_left: "right",
  });
  const [orientationConfirmed, setOrientationConfirmed] = useState<Record<"Derecha" | "Izquierda", boolean>>({ Derecha: false, Izquierda: false });
  const [rightOpenBite, setRightOpenBite] = useState("No");
  const [leftOpenBite, setLeftOpenBite] = useState("No");
  const [posteriorCrossbite, setPosteriorCrossbite] = useState("No valorable");
  const [anteriorCrossbite, setAnteriorCrossbite] = useState("No valorable");
  const [scissorBite, setScissorBite] = useState("No valorable");
  const [brodieBite, setBrodieBite] = useState("No valorable");
  const [observations, setObservations] = useState("");
  const [conclusion, setConclusion] = useState("");
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const objectUrls = useRef<Set<string>>(new Set());
  const loadGeneration = useRef(0);

  const image = images[activeView];
  const options = pointOptions(activeView, dentition || "permanente");
  const selectedGuide = relationPointGuide(activeView,dentition || "permanente",selectedPoint);
  const currentPoints = points[activeView] || {};
  const uploadedCount = Object.keys(images).length;
  const pendingViews = ALL_VIEWS.filter(view => !images[view.key]);

  useEffect(() => () => {
    loadGeneration.current += 1;
    objectUrls.current.forEach(url => URL.revokeObjectURL(url));
    objectUrls.current.clear();
    const canvas = canvasRef.current;
    if (canvas) { const ctx = canvas.getContext("2d"); ctx?.clearRect(0, 0, canvas.width, canvas.height); canvas.width = 0; canvas.height = 0; }
  }, []);

  function resetStudy(nextDentition: Dentition | "" = "") {
    loadGeneration.current += 1;
    objectUrls.current.forEach(url => URL.revokeObjectURL(url));
    objectUrls.current.clear();
    setDentition(nextDentition); setImages({}); setPoints({}); setActiveView("occlusion_frontal");
    setSelectedPoint("upperIncisal"); setPlacing(false); setError(""); setZoom(1);
    setHorizontalRelation({ Derecha: "Pendiente", Izquierda: "Pendiente" }); setMolarRelation({ Derecha: "Pendiente", Izquierda: "Pendiente" });
    setCanineRelation({ Derecha: "Pendiente", Izquierda: "Pendiente" }); setTerminalRelation({ Derecha: "Pendiente", Izquierda: "Pendiente" }); setVerticalRelation("Pendiente");
    setAnteriorDirection({ occlusion_right: "left", occlusion_left: "right" }); setOrientationConfirmed({ Derecha: false, Izquierda: false });
    setRightOpenBite("No"); setLeftOpenBite("No");
    setPosteriorCrossbite("No valorable"); setAnteriorCrossbite("No valorable"); setScissorBite("No valorable"); setBrodieBite("No valorable");
    setObservations(""); setConclusion("");
  }

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !image) return;
    const img = new Image();
    img.onload = () => {
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = "#FFFFFF"; ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0);
      const selected = points[activeView] || {};
      ctx.font = "bold " + Math.max(13, img.naturalWidth / 90) + "px system-ui";
      ctx.lineWidth = Math.max(2, img.naturalWidth / 1000);
      for (const [code, point] of Object.entries(selected)) {
        ctx.beginPath();
        ctx.arc(point.x, point.y, Math.max(4, img.naturalWidth / 500), 0, Math.PI * 2);
        ctx.fillStyle = "#FFFFFF";
        ctx.fill();
        ctx.strokeStyle = getAvisPalette(paletteId).colors.primary;
        ctx.stroke();
        ctx.fillStyle = getAvisPalette(paletteId).colors.plum;
        ctx.fillText(code, point.x + 7, point.y - 8);
      }
    };
    img.onerror = () => setError("No fue posible preparar la fotografía seleccionada.");
    img.src = image.editedUrl || image.url;
    return () => { img.onload = null; img.onerror = null; img.src = ""; };
  }, [image, activeView, points, paletteId]);

  function loadImage(view: ViewKey, event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files && event.target.files[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("El archivo seleccionado no es una imagen.");
      event.target.value = "";
      return;
    }
    const generation = loadGeneration.current;
    const url = URL.createObjectURL(file);
    objectUrls.current.add(url);
    const img = new Image();
    img.onload = () => {
      if (generation !== loadGeneration.current) { URL.revokeObjectURL(url); objectUrls.current.delete(url); return; }
      const fingerprints = photoFingerprints(img);
      const duplicate = Object.entries(images).find(([existingView, existing]) => existingView !== view && similarFingerprint(fingerprints, existing.fingerprints));
      if (duplicate) {
        URL.revokeObjectURL(url);
        objectUrls.current.delete(url);
        setError("Posible fotografía duplicada: esta imagen se parece mucho a la vista " + (ALL_VIEWS.find(item => item.key === duplicate[0])?.label || duplicate[0]) + ". No se incorporó. Verifica que no estés reutilizando la misma toma.");
        return;
      }
      setImages(previous => {
        const old = previous[view];
        if (old) { URL.revokeObjectURL(old.url); objectUrls.current.delete(old.url); }
        return { ...previous, [view]: { url, name: file.name, width: img.naturalWidth, height: img.naturalHeight, fingerprints } };
      });
      setPoints(previous => ({ ...previous, [view]: {} }));
      setError("");
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      objectUrls.current.delete(url);
      if (generation === loadGeneration.current) setError("No fue posible abrir la imagen seleccionada.");
    };
    img.src = url;
    event.target.value = "";
  }

  function canvasClick(event: React.MouseEvent<HTMLCanvasElement>) {
    if (!image || !placing || !selectedPoint) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const point = {
      x: (event.clientX - rect.left) / rect.width * image.width,
      y: (event.clientY - rect.top) / rect.height * image.height,
    };
    setPoints(previous => ({ ...previous, [activeView]: { ...(previous[activeView] || {}), [selectedPoint]: point } }));
    setPlacing(false);
    setError("");
  }

  function chooseView(next: ViewKey) {
    setActiveView(next);
    const nextOptions = pointOptions(next, dentition || "permanente");
    setSelectedPoint(nextOptions[0] ? nextOptions[0][0] : "");
    setPlacing(false);
  }

  // Las coordenadas orientan el registro; no emiten diagnósticos ni clases automáticas.
  const sides = (["Derecha", "Izquierda"] as const).map(side => ({ side,
    molar: dentition === "temporal" ? "No aplica" : molarRelation[side],
    canine: dentition === "temporal" ? "No aplica" : canineRelation[side],
    terminal: dentition === "temporal" ? terminalRelation[side] : "No aplica",
    horizontal: horizontalRelation[side],
  }));
  const vertical = { classification: verticalRelation };

  const results = useMemo(() => {
    const rows: Array<{ label: string; value: string; reference: string }> = [];
    for (const side of sides) {
      if (dentition === "temporal") {
        rows.push({ label: "Plano terminal · " + side.side, value: side.terminal, reference: "Relación distal de segundos molares temporales" });
      } else {
        rows.push({ label: "Relación molar · " + side.side, value: side.molar, reference: "Cúspide mesiovestibular superior respecto al surco vestibular inferior" });
        rows.push({ label: "Relación canina · " + side.side, value: side.canine, reference: "Relación sagital de cúspides caninas" });
      }
      rows.push({ label: "Relación horizontal · " + side.side, value: side.horizontal, reference: "Clasificación clínica: positivo, negativo o borde a borde" });
    rows.push({ label: "Identidad del lado fotográfico · " + side.side, value: orientationConfirmed[side.side] ? "Confirmada por el usuario" : "Pendiente de confirmar", reference: "La aplicación no puede verificar automáticamente la lateralidad anatómica de la fotografía." });
    }
    rows.push({ label: "Relación vertical", value: vertical.classification, reference: "Clasificación clínica: normal, profunda o abierta" });
    rows.push({ label: "Mordida abierta posterior derecha", value: rightOpenBite, reference: "Registro visual Sí / No" });
    rows.push({ label: "Mordida abierta posterior izquierda", value: leftOpenBite, reference: "Registro visual Sí / No / No valorable" });
    rows.push({ label: "Mordida cruzada posterior", value: posteriorCrossbite, reference: "Registro transversal" });
    rows.push({ label: "Mordida cruzada anterior", value: anteriorCrossbite, reference: "Inversión de la relación incisiva; no se denomina Brodie bite" });
    rows.push({ label: "Mordida en tijera", value: scissorBite, reference: "Relación transversal posterior" });
    rows.push({ label: "Brodie bite", value: brodieBite, reference: "Mordida en tijera extensa; confirmar extensión clínica" });
    return rows;
  }, [sides, dentition, vertical, rightOpenBite, leftOpenBite, posteriorCrossbite, anteriorCrossbite, scissorBite, brodieBite, orientationConfirmed]);

  function exportJson() {
    const payload = {
      application: "YOM DENTAL · Análisis Odontológico Integral",
      analysis: "Relaciones intermaxilares · Análisis de modelos",
      dentition,
      views: ALL_VIEWS.map(view => ({
        key: view.key, label: view.label,
        image: images[view.key] ? { fileName: images[view.key]!.name, width: images[view.key]!.width, height: images[view.key]!.height } : null,
        points: points[view.key] || {},
      })),
      orientation: anteriorDirection,
      patientSideIdentityConfirmed: orientationConfirmed,
      clinicalClassifications: { horizontal: horizontalRelation, molar: molarRelation, canine: canineRelation, terminalPlane: terminalRelation, vertical: verticalRelation },
      measurements: results,
      verticalClassification: verticalRelation,
      posteriorOpenBite: { right: rightOpenBite, left: leftOpenBite },
      transverse: { posteriorCrossbite, anteriorCrossbite, scissorBite, brodieBite },
      observations, professionalConclusion: conclusion,
      limitations: "Las coordenadas son una guía geométrica dependiente de orientación, perspectiva y calidad fotográfica; no constituyen diagnóstico automático. Las clasificaciones son registros clínicos seleccionados por el profesional.",
      generatedAt: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "YomDental_Relaciones_Intermaxilares.json";
    anchor.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1500);
  }

  async function exportPdf() {
    const canvas = canvasRef.current;
    if (!canvas || !image) {
      setError("Carga al menos una fotografía y selecciónala como vista activa para incluirla en el PDF.");
      return;
    }
    try {
      const photo = canvas.toDataURL("image/jpeg", 0.92);
      const orderedViews = [activeView, ...ALL_VIEWS.map(view => view.key).filter(key => key !== activeView)];
      const reportPhotos = await Promise.all(orderedViews.filter(key => images[key]).map(async key => {
        const current = images[key]!;
        const dataUrl = key === activeView ? photo : await new Promise<string>((resolve, reject) => {
          const source = new Image();
          source.onload = () => {
            const raster = document.createElement("canvas");
            raster.width = source.naturalWidth; raster.height = source.naturalHeight;
            const context = raster.getContext("2d");
            if (!context) { reject(new Error("No fue posible preparar la fotografía " + current.name)); return; }
            context.fillStyle = "#FFFFFF"; context.fillRect(0, 0, raster.width, raster.height);
            context.drawImage(source, 0, 0);
            resolve(raster.toDataURL("image/jpeg", 0.92));
          };
          source.onerror = () => reject(new Error("No fue posible incorporar la fotografía " + current.name + " al PDF."));
          source.src = current.editedUrl || current.url;
        });
        return { label: ALL_VIEWS.find(view => view.key === key)!.label, fileName: current.name, dataUrl, width: current.width, height: current.height };
      }));
      const imageRows = ALL_VIEWS.map(view => {
        const current = images[view.key];
        return { label: "Fotografía · " + view.label, value: current ? current.name : "Pendiente", reference: current ? current.width + " × " + current.height + " px" : "No cargada" };
      });
      const activePalette = getAvisPalette(paletteId);
      const pdf = buildPhotoReportPdf({
        title: "Relaciones intermaxilares · " + dentition,
        mode: "models-intermaxillary",
        fileName: image.name,
        status: results.every(row => row.value !== "Pendiente") ? "Registrado" : "En proceso",
        photoDataUrl: photo,
        photoWidth: image.width,
        photoHeight: image.height,
        photos: reportPhotos,
        horizontalGuides: false,
        points: currentPoints,
        results: [...results, ...imageRows],
        conclusions: [
          "Análisis organizado en los planos sagital, vertical y transversal.",
          "Dentición seleccionada: " + dentition + ".",
          "Las clases molares, caninas y el plano terminal se registran mediante selección clínica; los puntos geométricos son auxiliares y no emiten diagnóstico automático.",
          "El estudio puede ser parcial. Las vistas pendientes quedan identificadas. Orientación, perspectiva y calidad fotográfica limitan la interpretación.",
          observations, conclusion,
        ].filter(Boolean),
        visualAssessment: {},
        observations,
        professionalConclusion: conclusion || "Registro de apoyo clínico y docente. Verificar el paralelismo, orientación y escala equivalente de las fotografías antes de interpretar medidas entre vistas.",
        generatedAt: new Date(),
        palette: activePalette.colors,
        paletteName: activePalette.name,
        logoDataUrl: await loadAvisLogoDataUrl(activePalette.colors.background, activePalette.clinicLogoImage),clinicLogoDataUrl:await loadYomDentalLogoDataUrl(activePalette.colors, activePalette.clinicLogoImage),clinicWatermarkDataUrl:await loadYomDentalWatermarkDataUrl(activePalette.colors, activePalette.clinicLogoImage),
        birdIconDataUrl: await loadAvisBirdIconDataUrl(activePalette.birdImage, activePalette.colors.background),
        birdWatermarkDataUrl: await loadAvisBirdWatermarkDataUrl(activePalette.birdImage, activePalette.colors.background),
        reportLabel: "Relaciones intermaxilares",
      });
      const blob = new Blob([new Uint8Array(pdf).buffer as ArrayBuffer], { type: "application/pdf" });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = "YomDental_Relaciones_Intermaxilares.pdf";
      anchor.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1500);
      setError("");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "No fue posible generar el PDF.");
    }
  }

  const hasAnalysis = Boolean(dentition && uploadedCount > 0);
  const activeOptions = options.length ? options : [];
  const relationStatus = (value: string) => value === "Pendiente" ? "Pendiente" : value;

  return <section className="analysis-page">
    <div className="analysis-heading">
      <div>
        <button className="text-button" onClick={onBack}>← Volver a métodos de modelos</button>
        <p className="eyebrow">YOM DENTAL · MODELOS DENTALES</p>
        <h1>Relaciones intermaxilares</h1>
        <p>Fotografías estandarizadas, registro de puntos y evaluación sagital, vertical y transversal.</p>
      </div>
      <span className="module-count">{uploadedCount}/11 fotografías · {pendingViews.length} pendientes</span>
    </div>

    {!dentition ? <section className="panel">
      <div className="panel-heading"><div><h2>1. Selección de dentición</h2><p>Elige el tipo de dentición antes de cargar las fotografías.</p></div></div>
      <div className="visual-grid">
        {(["permanente", "mixta", "temporal"] as Dentition[]).map(value =>
          <button key={value} className="secondary" onClick={() => setDentition(value)}>
            <strong>{value === "permanente" ? "Dentición permanente" : value === "mixta" ? "Dentición mixta" : "Dentición temporal"}</strong>
            <span style={{ display: "block", marginTop: 6, fontSize: 11 }}>Seleccionar</span>
          </button>
        )}
      </div>
    </section> : <>
      <div className="mode-row">
        <label htmlFor="dentition-change">Dentición</label>
        <select id="dentition-change" value={dentition} onChange={event => resetStudy(event.target.value as Dentition)}>
          <option value="permanente">Permanente</option><option value="mixta">Mixta</option><option value="temporal">Temporal</option>
        </select>
        <button className="secondary" onClick={() => resetStudy()}>Reiniciar selección</button>
      </div>
      <PhotoGallery
        views={ALL_VIEWS}
        images={images}
        onUpload={(key, event) => loadImage(key as ViewKey, event)}
        onSaveEdit={(key, dataUrl) => setImages(previous => {
          const viewKey = key as ViewKey;
          const current = previous[viewKey];
          if (!current) return previous;
          if (!dataUrl) {
            const { editedUrl: _editedUrl, ...original } = current;
            return { ...previous, [viewKey]: original };
          }
          return { ...previous, [viewKey]: { ...current, editedUrl: dataUrl } };
        })}
      />

      <>
        <div className="guide"><strong>Clasifica primero; los puntos son opcionales.</strong><p>Sube las fotografías disponibles y registra las relaciones sagitales, verticales y transversales. No necesitas completar las 11 vistas ni marcar puntos para realizar la clasificación clínica.</p></div>
        <div className="workspace">
          <section className="panel photo-panel">
            <details className="relation-points-details">
              <summary>
                <strong>Registro de puntos anatómicos (opcional)</strong>
                <span>Solo si necesitas documentar referencias sobre las fotografías · {Object.values(points).reduce((total, viewPoints) => total + Object.keys(viewPoints || {}).length, 0)} puntos marcados</span>
              </summary>
              <div className="relation-points-content">
            <div className="panel-heading"><div><h2>Fotografía y puntos</h2><p>{ALL_VIEWS.find(view => view.key === activeView)?.label}</p></div></div>
            <div className="form-field">
              <label htmlFor="relations-view">Vista para colocar puntos</label>
              <select id="relations-view" value={activeView} onChange={event => chooseView(event.target.value as ViewKey)}>
                {VIEW_GROUPS.map(group => <optgroup key={group.title} label={group.title}>{group.items.map(view => <option key={view.key} value={view.key}>{view.label}</option>)}</optgroup>)}
              </select>
            </div>
            {image && <>
              <div className="file-meta"><strong>{image.name}</strong><span>{image.width} × {image.height} px</span></div>
              <div className="zoom-row"><label>Zoom</label><input type="range" min="0.3" max="2" step="0.05" value={zoom} onChange={event => setZoom(Number(event.target.value))}/><span>{Math.round(zoom * 100)} %</span><button className="small-button" onClick={() => setZoom(1)}>Restablecer</button></div>
              <div className="image-viewport"><canvas ref={canvasRef} onClick={canvasClick} style={{ width: (image.width * zoom) + "px", height: (image.height * zoom) + "px", maxWidth: "none", cursor: placing ? "crosshair" : "default" }} /></div>
            </>}
            {activeOptions.length ? <>
              <div className="point-controls">
                <label htmlFor="relations-point">Punto anatómico</label>
                <select id="relations-point" value={selectedPoint} onChange={event => setSelectedPoint(event.target.value)}>
                  {activeOptions.map(([code, label]) => <option key={code} value={code}>{code} · {label}</option>)}
                </select>
                <div className="guide landmark-guide"><strong>{selectedPoint} · Ubicación del punto</strong><p><b>Dónde va:</b> {selectedGuide.where}</p><p><b>Cómo marcarlo:</b> {selectedGuide.place}</p><p><b>Verifica:</b> {selectedGuide.check}</p><p className="clinical-note">Derecha e izquierda se refieren al paciente. En fotografías laterales, confirma que la imagen esté correctamente identificada y orientada antes de colocar el punto.</p></div>
                <div className="point-actions">
                  <button className="primary" disabled={!image} onClick={() => setPlacing(true)}>Colocar / corregir punto</button>
                  <button className="secondary" disabled={!currentPoints[selectedPoint]} onClick={() => setPoints(previous => {
                    const next = { ...(previous[activeView] || {}) };
                    delete next[selectedPoint];
                    return { ...previous, [activeView]: next };
                  })}>Eliminar punto</button>
                  <span className="point-progress">{Object.keys(currentPoints).length}/{activeOptions.length} puntos</span>
                </div>
                <div className="point-list">{activeOptions.map(([code]) =>
                  <button key={code} className={currentPoints[code] ? "point-chip point-done" : "point-chip"} onClick={() => setSelectedPoint(code)}>{currentPoints[code] ? "✓ " : ""}{code}</button>
                )}</div>
              </div>
            </> : <p className="clinical-note">Esta vista se utiliza para la inspección visual transversal y no requiere colocar puntos.</p>}
            {activeView === "occlusion_right" || activeView === "occlusion_left" ? <div className="form-field">
              <label htmlFor="anterior-direction">Orientación anterior de esta fotografía</label>
              <select id="anterior-direction" value={anteriorDirection[activeView] || "left"} onChange={event => setAnteriorDirection(previous => ({ ...previous, [activeView]: event.target.value as "left" | "right" }))}>
                <option value="left">Anterior hacia la izquierda</option><option value="right">Anterior hacia la derecha</option>
              </select>
              <label className="visual-field"><input type="checkbox" checked={orientationConfirmed[activeView === "occlusion_right" ? "Derecha" : "Izquierda"]} onChange={event => { const side = activeView === "occlusion_right" ? "Derecha" : "Izquierda"; setOrientationConfirmed(previous => ({ ...previous, [side]: event.target.checked })); }} /><span>Confirmo que esta fotografía corresponde al lado {activeView === "occlusion_right" ? "derecho" : "izquierdo"} del paciente y que su orientación está correctamente identificada.</span></label>
              <p className="clinical-note">Esta confirmación es manual. Yom Dental no puede determinar de forma fiable la lateralidad anatómica solo a partir de la imagen.</p>
            </div> : null}
            {error && <p className="error-text" role="alert">{error}</p>}
              </div>
            </details>
          </section>

          <aside className="panel results-panel">
            <div className="panel-heading"><div><h2>Clasificación clínica</h2><p>Completa los apartados por lado. Puedes dejar «No valorable» cuando la vista no permita evaluarlo.</p></div></div>
            <div className="visual-box"><h3>1. Relación horizontal anterior</h3><p className="clinical-note">Selecciona la relación observada en oclusión. No se muestra una distancia en píxeles ni se infiere un diagnóstico a partir de los marcadores.</p><div className="visual-grid">{(["Derecha", "Izquierda"] as const).map(side => <label className="visual-field" key={side}><span>Relación horizontal · {side}</span><select value={horizontalRelation[side]} onChange={event => setHorizontalRelation(previous => ({ ...previous, [side]: event.target.value }))}><option>Pendiente</option><option>Positivo</option><option>Negativo</option><option>Borde a borde</option><option>No valorable</option></select></label>)}</div></div>
            {dentition === "temporal" ? <>
              <table><thead><tr><th>Lado</th><th>Plano terminal</th></tr></thead><tbody>{sides.map(side => <tr key={side.side}><td>{side.side}</td><td className="result-value">{relationStatus(side.terminal)}</td></tr>)}</tbody></table>
              <div className="visual-grid">{(["Derecha", "Izquierda"] as const).map(side => <label className="visual-field" key={side}><span>Plano terminal · {side}</span><select value={terminalRelation[side]} onChange={event => setTerminalRelation(previous => ({ ...previous, [side]: event.target.value }))}><option>Pendiente</option><option>Escalón recto</option><option>Escalón mesial</option><option>Escalón distal</option><option>No valorable</option></select></label>)}</div>
              <p className="clinical-note">En dentición temporal no se calcula relación canina. Marca «No valorable» cuando falte el segundo molar temporal o no pueda identificarse el punto distal.</p>
            </> : <>
              <table><thead><tr><th>Lado</th><th>Clase molar</th><th>Clase canina</th></tr></thead><tbody>{sides.map(side => <tr key={side.side}><td>{side.side}</td><td className="result-value">{relationStatus(side.molar)}</td><td className="result-value">{relationStatus(side.canine)}</td></tr>)}</tbody></table>
              <div className="visual-grid">{(["Derecha", "Izquierda"] as const).map(side => <React.Fragment key={side}><label className="visual-field"><span>Clase molar · {side}</span><select value={molarRelation[side]} onChange={event => setMolarRelation(previous => ({ ...previous, [side]: event.target.value }))}><option>Pendiente</option><option>Clase I</option><option>Clase II</option><option>Clase III</option><option>No valorable</option></select></label><label className="visual-field"><span>Clase canina · {side}</span><select value={canineRelation[side]} onChange={event => setCanineRelation(previous => ({ ...previous, [side]: event.target.value }))}><option>Pendiente</option><option>Clase I</option><option>Clase II</option><option>Clase III</option><option>No valorable</option></select></label></React.Fragment>)}</div>
              
            </>}
            <p className="clinical-note">La orientación de la fotografía lateral puede documentarse, pero la clase molar, canina y el plano terminal deben confirmarse clínicamente. La posición de puntos en una imagen 2D no establece por sí sola una clase.</p>

            <div className="visual-box">
              <h3>2. Relación vertical</h3>
              <div className="form-field"><label htmlFor="vertical-classification">Clasificación clínica del solapamiento incisivo</label><select id="vertical-classification" value={verticalRelation} onChange={event => setVerticalRelation(event.target.value)}><option>Pendiente</option><option>Normal</option><option>Profunda</option><option>Abierta</option><option>No valorable</option></select></div>
              <p className="clinical-note">La clasificación se registra mediante valoración clínica, no mediante porcentajes calculados sobre fotografías con escalas potencialmente distintas. Confirma la relación vertical en la vista frontal en oclusión.</p>
              <div className="visual-grid">
                <label className="visual-field"><span>Mordida abierta posterior derecha</span><select value={rightOpenBite} onChange={event => setRightOpenBite(event.target.value)}><option>Sí</option><option>No</option></select></label>
                <label className="visual-field"><span>Mordida abierta posterior izquierda</span><select value={leftOpenBite} onChange={event => setLeftOpenBite(event.target.value)}><option>Sí</option><option>No</option></select></label>
              </div>
            </div>

            <div className="visual-box">
              <h3>3. Relación transversal</h3>
              <div className="form-field"><label htmlFor="posterior-crossbite">Mordida cruzada posterior</label><select id="posterior-crossbite" value={posteriorCrossbite} onChange={event => setPosteriorCrossbite(event.target.value)}><option>No valorable</option><option>No presenta</option><option>Derecha</option><option>Izquierda</option><option>Bilateral</option></select></div>
              <div className="form-field"><label htmlFor="anterior-crossbite">Mordida cruzada anterior</label><select id="anterior-crossbite" value={anteriorCrossbite} onChange={event => setAnteriorCrossbite(event.target.value)}><option>No valorable</option><option>Sí</option><option>No</option></select></div>
              <div className="form-field"><label htmlFor="scissor-bite">Mordida en tijera posterior</label><select id="scissor-bite" value={scissorBite} onChange={event => setScissorBite(event.target.value)}><option>No valorable</option><option>No presenta</option><option>Derecha</option><option>Izquierda</option><option>Bilateral</option></select></div>
              <div className="form-field"><label htmlFor="brodie-bite">Brodie bite (mordida en tijera extensa)</label><select id="brodie-bite" value={brodieBite} onChange={event => setBrodieBite(event.target.value)}><option>No valorable</option><option>Sí</option><option>No</option></select></div>
              <p className="clinical-note">La inversión de la relación incisiva se registra como mordida cruzada anterior. Brodie bite describe una relación transversal posterior extrema tipo tijera.</p>
            </div>
            <div className="form-field"><label htmlFor="relations-observations">Observaciones</label><textarea id="relations-observations" rows={3} value={observations} onChange={event => setObservations(event.target.value)}/></div>
            <div className="form-field"><label htmlFor="relations-conclusion">Conclusión profesional / docente</label><textarea id="relations-conclusion" rows={3} value={conclusion} onChange={event => setConclusion(event.target.value)}/></div>
            <button className="primary download-button" onClick={exportPdf} disabled={!hasAnalysis}>Descargar informe PDF</button>
            <button className="secondary download-button" onClick={exportJson} disabled={!hasAnalysis}>Exportar análisis completo (JSON)</button>
            <p className="clinical-note">El PDF incluye la vista activa y el estado de las once vistas (cargadas o pendientes). El JSON incluye los puntos, clasificaciones y metadatos del estudio parcial.</p>
          </aside>
        </div>
      </>
    </>}
  </section>;
}
