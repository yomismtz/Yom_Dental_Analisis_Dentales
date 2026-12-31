import React, { Suspense, lazy, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { createRoot } from "react-dom/client";
import "./style.css";
import { downloadFile } from "./downloadFile";
import { AVIS_PALETTES, applyAvisPalette, getAvisPalette } from "./themePalettes";
import { BIRD_PROFILES } from "./birdProfiles";
import ImageIntake from "./ImageIntake";
import LearningGuide from "./LearningGuide";
import PolicyTerms from "./PolicyTerms";

// Los módulos pesados se descargan solo al abrir cada análisis.
const Cephalometry = lazy(() => import("./Cephalometry"));
const Panoramic = lazy(() => import("./Panoramic"));
const ModelAnalysis = lazy(() => import("./ModelAnalysis"));
const DentalAge = lazy(() => import("./DentalAge"));
const IntegratedReport = lazy(() => import("./IntegratedReport"));

import {
  calculatePhotoResults,
  PHOTO_CONFIG,
  PHOTO_GUIDES,
  summarizePhotoAnalysis,
  VISUAL_OPTIONS,
  type PhotoMode,
  type Point,
  type PointMap,
} from "./photoAnalysis";

const PHOTO_MODES = Object.keys(PHOTO_CONFIG) as PhotoMode[];
const DENTIST_IMAGES_BY_PALETTE: Record<string, string> = {
  agapornis: "Agaporni.png",
  tucan: "tucan.png",
  colorin_siete_colores: "colorin.png",
  cuervo: "cuervo.png",
  chachalaca: "Chachalaca.png",
  avestruz: "Dentista abraza a un avestruz feliz.png",
  buho_real: "Dentista con búho amigable.png",
  buitre: "Dentista y buitre amistosos.png",
  cardenal: "Dentista sonriente con cardenal y portapapeles.png",
  cenzontle: "Odontóloga con pájaro y portapapeles.png",
  cisne: "Dentista y Cisne Sonriente.png",
  colibri: "Dentista y colibrí colorido.png",
  condor: "Dentista y cóndor andino amigables.png",
  faisan: "Dentista con faisán colorido y carpeta entocalizada.png",
  flamenco: "Dentista sonriente con flamenco rosa.png",
  gallo: "Dentista Sonriente con Gallo Colorido.png",
  golondrina: "Dentista con portapapeles y golondrina (1).png",
  guacamaya_roja: "Dentista sonriente con guacamayo y carpeta verde.png",
  guacamayo_azul: "Dentista sonriente con guacamayo colorido.png",
  loro_cabeza_amarilla: "Dentista con loro y carpeta coral.png",
  ninfa: "Dentista Sonriente con Cacatúa.png",
  pajaro_carpintero: "Dentista sonriente con pájaro carpintero (1).png",
  paloma: "Dentista amable con paloma y portapapeles.png",
  pato_anade: "Dentista abrazando un pato y portapapeles (1).png",
  pavo_real: "Dentista sonriente junto a un pavo real (1).png",
  pelicano: "Dentista y pelícano sonrientes (1).png",
  quetzal: "Dentista con Quetzal y Portapapeles.png",
  ruisenor: "Dentista sonriente con pajarito cantor (1).png",
  tangara_paraiso: "Dentista sonriente con ave colorida (1).png",
  urraca: "Dentista rubia con urraca iridiscente (1).png",
};


type Screen = "home" | "photo" | "cephalometry" | "panoramic" | "models" | "age" | "integration";
type ModuleId = Exclude<Screen, "home">;

const MODULES: Array<{ id: ModuleId; number: string; label: string; title: string; description: string; action: string; symbol: string; featured?: boolean }> = [
  { id: "cephalometry", number: "01", label: "Cefalometría", title: "Radiografía lateral", description: "Trazado de Steiner, puntos anatómicos, mediciones angulares y calibración para SL y SE.", action: "Abrir análisis lateral", symbol: "⌖", featured: true },
  { id: "photo", number: "02", label: "Fotográfico", title: "Análisis fotográfico", description: "Nueve modalidades con carga de fotografía, colocación de puntos, mediciones y criterios visuales.", action: "Abrir análisis fotográfico", symbol: "◎", featured: true },
  { id: "panoramic", number: "03", label: "Panorámica", title: "Panorámica", description: "Formulario sistemático y trazado de Levandoski para la valoración radiográfica.", action: "Abrir análisis panorámico", symbol: "▤" },
  { id: "models", number: "04", label: "Modelos", title: "Modelos dentales", description: "Little, Moyers, Tanaka-Johnston, Carey y relaciones intermaxilares. Carga de vistas disponibles y reportes.", action: "Abrir análisis de modelos", symbol: "◇", featured: true },
  { id: "age", number: "05", label: "Edad dental", title: "Edad dental", description: "Registro de maduración mediante Nolla, Demirjian, CVM, Greulich y Pyle, y Fishman.", action: "Abrir análisis de edad", symbol: "◷", featured: true },
  { id: "integration", number: "06", label: "Integrar", title: "Integrar análisis", description: "Combina los estudios disponibles desde sus archivos JSON y genera un expediente académico con índice y conclusión integral.", action: "Crear expediente integral", symbol: "▧", featured: true },
];

const FONT_FAMILIES = [
  { id: "inter", label: "Inter", stack: "Inter, system-ui, sans-serif" },
  { id: "arial", label: "Arial", stack: "Arial, Helvetica, sans-serif" },
  { id: "helvetica", label: "Helvetica", stack: "Helvetica, Arial, sans-serif" },
  { id: "georgia", label: "Georgia", stack: "Georgia, serif" },
  { id: "times", label: "Times New Roman", stack: "\"Times New Roman\", Times, serif" },
  { id: "verdana", label: "Verdana", stack: "Verdana, Geneva, sans-serif" },
  { id: "tahoma", label: "Tahoma", stack: "Tahoma, Geneva, sans-serif" },
  { id: "trebuchet", label: "Trebuchet MS", stack: "\"Trebuchet MS\", sans-serif" },
  { id: "courier", label: "Courier New", stack: "\"Courier New\", monospace" },
  { id: "garamond", label: "Garamond", stack: "Garamond, \"Times New Roman\", serif" },
  { id: "palatino", label: "Palatino", stack: "\"Palatino Linotype\", Palatino, serif" },
  { id: "book-antiqua", label: "Book Antiqua", stack: "\"Book Antiqua\", Palatino, serif" },
  { id: "cambria", label: "Cambria", stack: "Cambria, Georgia, serif" },
  { id: "constantia", label: "Constantia", stack: "Constantia, Georgia, serif" },
  { id: "baskerville", label: "Baskerville", stack: "Baskerville, \"Baskerville Old Face\", serif" },
  { id: "didot", label: "Didot", stack: "Didot, \"Bodoni MT\", serif" },
  { id: "bodoni", label: "Bodoni", stack: "\"Bodoni MT\", Didot, serif" },
  { id: "century", label: "Century Gothic", stack: "\"Century Gothic\", sans-serif" },
  { id: "futura", label: "Futura", stack: "Futura, \"Century Gothic\", sans-serif" },
  { id: "optima", label: "Optima", stack: "Optima, \"Segoe UI\", sans-serif" },
  { id: "segoe", label: "Segoe UI", stack: "\"Segoe UI\", Tahoma, sans-serif" },
  { id: "calibri", label: "Calibri", stack: "Calibri, \"Segoe UI\", sans-serif" },
  { id: "candara", label: "Candara", stack: "Candara, Calibri, sans-serif" },
  { id: "comic", label: "Comic Sans MS", stack: "\"Comic Sans MS\", cursive" },
  { id: "monaco", label: "Monaco", stack: "Monaco, Consolas, monospace" },
] as const;

function App() {
  const [screen, setScreen] = useState<Screen>("home");
  const [visitedModules, setVisitedModules] = useState<Set<ModuleId>>(() => new Set());
  const [mode, setMode] = useState<PhotoMode>("facial_frontal");
  const [imageUrl, setImageUrl] = useState("");
  const [fileName, setFileName] = useState("");
  const [imageSize, setImageSize] = useState<{ width: number; height: number } | null>(null);
  const [zoom, setZoom] = useState(0.7);
  const [imageError, setImageError] = useState("");
  const [points, setPoints] = useState<PointMap>({});
  const [selectedPoint, setSelectedPoint] = useState("");
  const [activePoint, setActivePoint] = useState("");
  const [visualValues, setVisualValues] = useState<Record<string, string>>({});
  const [observations, setObservations] = useState("");
  const [conclusion, setConclusion] = useState("");
  const [status, setStatus] = useState("En proceso");
  const [reportFormat, setReportFormat] = useState<"pdf" | "png" | "jpeg">("pdf");
  const [paletteAudioNotice, setPaletteAudioNotice] = useState("");
  const [birdInfoOpen, setBirdInfoOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [shareNotice, setShareNotice] = useState("");
  const [learningGuideOpen, setLearningGuideOpen] = useState(false);
  const [policyTermsOpen, setPolicyTermsOpen] = useState(false);
  const [learningGuideTab, setLearningGuideTab] = useState<"learn" | "calibration" | "help">("learn");
  const [paletteId, setPaletteId] = useState("colibri");
  const [fontSize, setFontSize] = useState(16);
  const [fontChoice, setFontChoice] = useState("inter");
  const [fontBold, setFontBold] = useState(false);
  const [fontItalic, setFontItalic] = useState(false);
  const [typographyOpen, setTypographyOpen] = useState(false);
  const [colorVisionMode, setColorVisionMode] = useState<"standard" | "red-green" | "blue-yellow" | "high-contrast">(() => { try { const saved = window.localStorage.getItem("avis-color-vision-mode"); return saved === "red-green" || saved === "blue-yellow" || saved === "high-contrast" ? saved : "standard"; } catch { return "standard"; } });
  const [pdfTypeface, setPdfTypeface] = useState("helvetica");
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imageRef = useRef<HTMLImageElement | null>(null);
  const objectUrlRef = useRef("");
  const pendingObjectUrlRef = useRef("");
  const imageLoadGeneration = useRef(0);

  const config = PHOTO_CONFIG[mode];
  const activePalette = getAvisPalette(paletteId);

  function changePalette(nextId: string) {
    const nextPalette = getAvisPalette(nextId);
    setPaletteId(nextPalette.id);
    setPaletteAudioNotice("");
    void import("./birdAudio").then(({ playBirdCall }) => playBirdCall(nextPalette.id)).catch(() => {
        setPaletteAudioNotice("No fue posible reproducir el canto. Activa el sonido del dispositivo y vuelve a seleccionar la paleta.");
      });
  }
  const visualFields = VISUAL_OPTIONS[config.formula] ?? {};
  const results = useMemo(() => calculatePhotoResults(mode, points), [mode, points]);
  const automaticConclusions = useMemo(
    () => summarizePhotoAnalysis(mode, points, visualValues),
    [mode, points, visualValues],
  );
  const placedCount = Object.keys(points).length;
  const missingPhotoPoints = config.points.filter((point) => !points[point.code]).map((point) => point.code);
  const pendingVisualFields = Object.keys(visualFields).filter((label) => !visualValues[label] || visualValues[label] === "Sin evaluar");
  const canComplete = missingPhotoPoints.length === 0 && pendingVisualFields.length === 0;

  useEffect(() => {
    document.documentElement.dataset.avisColorMode = colorVisionMode;
    try { window.localStorage.setItem("avis-color-vision-mode", colorVisionMode); } catch { /* La preferencia sigue activa durante esta sesión. */ }
  }, [colorVisionMode]);

  useEffect(() => {
    if (!typographyOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setTypographyOpen(false);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [typographyOpen]);

  useEffect(() => {
    applyAvisPalette(activePalette);
  }, [activePalette]);

  // Mantiene el historial del navegador sincronizado con las pantallas SPA.
  // En Android, el botón/gesto Atrás debe volver al módulo anterior y no cerrar la web.
  useEffect(() => {
    if (!window.history.state?.yomDentalNavigation) {
      window.history.replaceState(
        { yomDentalNavigation: true, screen: "home" },
        "",
        window.location.href,
      );
    }
    const handlePopState = (event: PopStateEvent) => {
      const candidate = event.state?.screen as Screen | undefined;
      const next: Screen =
        candidate === "home"
          ? "home"
          : MODULES.some((module) => module.id === candidate)
            ? (candidate as ModuleId)
            : "home";
      setScreen(next);
      void import("./birdAudio").then(({ stopBirdCall }) => stopBirdCall());
    };
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);
  useEffect(() => {
    const root = document.documentElement;
    const selectedFont = FONT_FAMILIES.find((font) => font.id === fontChoice) ?? FONT_FAMILIES[0];
    root.style.setProperty("--avis-font-size", `${fontSize}px`);
    root.style.setProperty("--avis-font-family", selectedFont.stack);
    root.style.setProperty("--avis-font-weight", fontBold ? "700" : "400");
    root.style.setProperty("--avis-font-style", fontItalic ? "italic" : "normal");
  }, [fontSize, fontChoice, fontBold, fontItalic]);

  useEffect(() => {
    return () => {
      imageLoadGeneration.current += 1;
      if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
      if (pendingObjectUrlRef.current) URL.revokeObjectURL(pendingObjectUrlRef.current);
      objectUrlRef.current = "";
      pendingObjectUrlRef.current = "";
      if (imageRef.current) imageRef.current.src = "";
      imageRef.current = null;
      const canvas = canvasRef.current;
      if (canvas) {
        const context = canvas.getContext("2d");
        context?.clearRect(0, 0, canvas.width, canvas.height);
        canvas.width = 0;
        canvas.height = 0;
      }
    };
  }, []);

  useEffect(() => {
    if (status === "Completo" && !canComplete) setStatus("En proceso");
  }, [status, canComplete]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const image = imageRef.current;
    if (!canvas || !image || !imageSize) return;
    canvas.width = imageSize.width;
    canvas.height = imageSize.height;
    const context = canvas.getContext("2d");
    if (!context) return;
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.drawImage(image, 0, 0, imageSize.width, imageSize.height);
    context.lineWidth = Math.max(1, imageSize.width / 1600);
    context.strokeStyle = activePalette.colors.accent;
    context.fillStyle = activePalette.colors.accent;
    context.font = `bold ${Math.max(7, imageSize.width / 180)}px system-ui, sans-serif`;
    context.textBaseline = "middle";

    if (mode === "smile") {
      for (const [a, b] of [["PUP_R", "PUP_L"], ["LC_R", "LC_L"]]) {
        const first = points[a];
        const second = points[b];
        if (first && second) {
          context.beginPath();
          context.moveTo(first.x, first.y);
          context.lineTo(second.x, second.y);
          context.stroke();
        }
      }
    }
    for (const [code, point] of Object.entries(points)) {
      const radius = Math.max(2, imageSize.width / 600);
      context.beginPath();
      context.arc(point.x, point.y, radius, 0, Math.PI * 2);
      context.fillStyle = "#FFFFFF";
      context.fill();
      context.lineWidth = Math.max(1, imageSize.width / 1600);
      context.strokeStyle = activePalette.colors.accent;
      context.stroke();
      context.fillStyle = activePalette.colors.plum;
      context.fillText(code, point.x + radius + 5, point.y - radius - 8);
    }
  }, [imageUrl, imageSize, points, mode, activePalette.id]);

  function clearImage() {
    imageLoadGeneration.current += 1;
    if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
    if (pendingObjectUrlRef.current) URL.revokeObjectURL(pendingObjectUrlRef.current);
    objectUrlRef.current = "";
    pendingObjectUrlRef.current = "";
    if (imageRef.current) imageRef.current.src = "";
    imageRef.current = null;
    setImageUrl("");
    setFileName("");
    setImageSize(null);
    setImageError("");
  }

  function openPhotoAnalysis(nextMode: PhotoMode = "facial_frontal") {
    if (!imageUrl && Object.keys(points).length === 0 && !fileName) setMode(nextMode);
    navigateModule("photo");
  }

  function changeMode(nextMode: PhotoMode) {
    setMode(nextMode);
    setPoints({});
    setSelectedPoint("");
    setActivePoint("");
    setVisualValues({});
    clearImage();
  }

  function handleImage(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    clearImage();
    setPoints({}); setSelectedPoint(""); setActivePoint(""); setVisualValues({});
    setObservations(""); setConclusion(""); setStatus("En proceso");
    if (file.type && !file.type.startsWith("image/")) {
      setImageError("El archivo seleccionado no está identificado como una imagen compatible con el navegador.");
      return;
    }
    const generation = imageLoadGeneration.current;
    const url = URL.createObjectURL(file);
    pendingObjectUrlRef.current = url;
    const image = new Image();
    image.onload = () => {
      if (generation !== imageLoadGeneration.current) { URL.revokeObjectURL(url); return; }
      pendingObjectUrlRef.current = "";
      imageRef.current = image;
      objectUrlRef.current = url;
      setFileName(file.name);
      setImageSize({ width: image.naturalWidth, height: image.naturalHeight });
      setImageUrl(url);
      setImageError("");
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      if (pendingObjectUrlRef.current === url) pendingObjectUrlRef.current = "";
      if (generation !== imageLoadGeneration.current) return;
      setImageError("El navegador no pudo abrir esta imagen. Prueba con JPEG, PNG, WebP, BMP o TIFF compatible.");
    };
    image.src = url;
    event.target.value = "";
  }

  function activatePlacement() {
    if (!imageUrl) {
      setImageError("Primero carga la fotografía correspondiente.");
      return;
    }
    if (!selectedPoint) {
      setImageError("Selecciona primero el punto anatómico que vas a colocar.");
      return;
    }
    setImageError("");
    setActivePoint(selectedPoint);
  }

  function placePoint(event: React.MouseEvent<HTMLCanvasElement>) {
    if (!activePoint || !imageSize) return;
    const rectangle = event.currentTarget.getBoundingClientRect();
    const x = ((event.clientX - rectangle.left) / rectangle.width) * imageSize.width;
    const y = ((event.clientY - rectangle.top) / rectangle.height) * imageSize.height;
    if (x < 0 || y < 0 || x > imageSize.width || y > imageSize.height) return;
    const next: Point = { x, y };
    setPoints((previous) => ({ ...previous, [activePoint]: next }));
    setActivePoint("");
    setImageError("");
  }

  function deletePoint() {
    if (!selectedPoint) return;
    setPoints((previous) => {
      const next = { ...previous };
      delete next[selectedPoint];
      return next;
    });
    setActivePoint("");
  }

  function createAnnotatedPhoto() {
    const source = imageRef.current;
    if (!source) throw new Error("Primero carga la fotografía del análisis.");

    const maxDimension = 1800;
    const scale = Math.min(1, maxDimension / source.naturalWidth, maxDimension / source.naturalHeight);
    const width = Math.max(1, Math.round(source.naturalWidth * scale));
    const height = Math.max(1, Math.round(source.naturalHeight * scale));
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("No fue posible preparar la fotografía para el reporte.");

    context.drawImage(source, 0, 0, width, height);

    // En el análisis facial frontal se proyecta una guía horizontal por cada punto colocado.
    if (mode === "facial_frontal") {
      context.save();
      context.strokeStyle = activePalette.colors.plum + "99";
      context.lineWidth = Math.max(1, width / 1400);
      context.setLineDash([Math.max(5, width / 150), Math.max(4, width / 220)]);
      const horizontalPoints = Object.entries(points).sort((a, b) => a[1].y - b[1].y);
      for (const [, point] of horizontalPoints) {
        const y = point.y * scale;
        context.beginPath();
        context.moveTo(0, y);
        context.lineTo(width, y);
        context.stroke();
      }
      context.restore();
    }

    if (mode === "smile") {
      context.save();
      context.strokeStyle = activePalette.colors.accent;
      context.lineWidth = Math.max(1.2, width / 1300);
      for (const [a, b] of [["PUP_R", "PUP_L"], ["LC_R", "LC_L"]]) {
        const first = points[a];
        const second = points[b];
        if (first && second) {
          context.beginPath();
          context.moveTo(first.x * scale, first.y * scale);
          context.lineTo(second.x * scale, second.y * scale);
          context.stroke();
        }
      }
      context.restore();
    }

    const radius = Math.max(3, Math.min(6, width / 450));
    context.font = `bold ${Math.max(14, width / 110)}px system-ui, sans-serif`;
    context.textBaseline = "middle";
    for (const [code, point] of Object.entries(points)) {
      const x = point.x * scale;
      const y = point.y * scale;
      context.beginPath();
      context.arc(x, y, radius, 0, Math.PI * 2);
      context.fillStyle = "#FFFFFF";
      context.fill();
      context.lineWidth = Math.max(1, width / 1600);
      context.strokeStyle = activePalette.colors.accent;
      context.stroke();
      context.fillStyle = activePalette.colors.plum;
      context.fillText(code, x + radius + 5, y - radius - 8);
    }

    return {
      dataUrl: canvas.toDataURL("image/jpeg", 0.92),
      width,
      height,
    };
  }

  async function downloadReport() {
    if (!imageRef.current || !imageSize) {
      setImageError("Carga la fotografía antes de generar el reporte.");
      return;
    }
    try {
      // Las dependencias de exportación se descargan solo al solicitar un reporte.
      const [pdfReport, reportImage] = await Promise.all([import("./pdfReport"), import("./reportImage")]);
      const photo = createAnnotatedPhoto();
      const input = {
        title: config.title,
        mode,
        fileName,
        status,
        photoDataUrl: photo.dataUrl,
        photoWidth: photo.width,
        photoHeight: photo.height,
        horizontalGuides: mode === "facial_frontal",
        points,
        results,
        conclusions: automaticConclusions,
        visualAssessment: visualValues,
        observations,
        professionalConclusion: conclusion,
        generatedAt: new Date(),
        palette: activePalette.colors,
        pdfTypeface,
        paletteName: activePalette.name,
        logoDataUrl: await pdfReport.loadAvisLogoDataUrl(activePalette.colors.background, activePalette.clinicLogoImage),
        clinicLogoDataUrl: await pdfReport.loadYomDentalLogoDataUrl(activePalette.colors, activePalette.clinicLogoImage),
        clinicWatermarkDataUrl: await pdfReport.loadYomDentalWatermarkDataUrl(activePalette.colors, activePalette.clinicLogoImage),
        birdIconDataUrl: await pdfReport.loadAvisBirdIconDataUrl(activePalette.birdImage, activePalette.colors.background),
        birdWatermarkDataUrl: await pdfReport.loadAvisBirdWatermarkDataUrl(activePalette.birdImage, activePalette.colors.background),
      };

      let blob: Blob;
      let extension: string;
      if (reportFormat === "pdf") {
        const pdfBytes = pdfReport.buildPhotoReportPdf(input);
        const pdfBuffer = pdfBytes.buffer.slice(
          pdfBytes.byteOffset,
          pdfBytes.byteOffset + pdfBytes.byteLength,
        ) as ArrayBuffer;
        blob = new Blob([pdfBuffer], { type: "application/pdf" });
        extension = "pdf";
      } else {
        blob = await reportImage.renderPhotoReportImage(input, reportFormat);
        extension = reportFormat === "jpeg" ? "jpg" : "png";
      }

      downloadFile(blob, `YomDental_${mode}_reporte.${extension}`);
      setImageError("");
    } catch (error) {
      setImageError(error instanceof Error ? error.message : "No fue posible generar el reporte.");
    }
  }

  function downloadResults() {
    const payload = {
      application: "Yom Dental: Análisis Dentales",
      palette: activePalette.name,
      paletteColors: activePalette.colors,
      analysis: mode,
      title: config.title,
      status,
      image: {
        fileName,
        width: imageSize?.width ?? null,
        height: imageSize?.height ?? null,
        note: "El archivo de imagen no se incluye en este JSON.",
      },
      unit: "px_relativos",
      points,
      measurements: results,
      automaticConclusions,
      visualAssessment: visualValues,
      observations,
      professionalConclusion: conclusion,
      generatedAt: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    downloadFile(blob, `YomDental_${mode}_resultados.json`);
  }

  function navigateModule(next: Screen) {
    if (next === screen) return;
    if (next !== "home") {
      setVisitedModules((previous) => previous.has(next) ? previous : new Set(previous).add(next));
    }
    window.history.pushState(
      { yomDentalNavigation: true, screen: next },
      "",
      window.location.href,
    );
    void import("./birdAudio").then(({ stopBirdCall }) => stopBirdCall());
    setScreen(next);
  }

  function returnHome() {
    navigateModule("home");
  }

  const shareUrl = "https://yom-dental-analisis-dentales.vercel.app";
  const shareText = "Yom Dental · Análisis Dentales. Entorno académico de apoyo para explorar análisis fotográfico, cefalométrico, panorámico, de modelos y de edad/maduración, además de integrar informes. Los resultados requieren revisión profesional y no sustituyen el diagnóstico clínico.";

  async function shareApplication() {
    try {
      if (navigator.share) {
        await navigator.share({ title: "Yom Dental · Análisis Dentales", text: shareText, url: shareUrl });
        setShareNotice("Se abrió el menú para compartir.");
      } else if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareUrl);
        setShareNotice("Enlace copiado. Ya puedes enviarlo a tus alumnos.");
      } else {
        setShareNotice("Copia el enlace que aparece abajo para compartirlo.");
      }
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") return;
      setShareNotice("No se pudo compartir automáticamente. Copia el enlace manualmente.");
    }
  }

  async function copyShareLink() {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setShareNotice("Enlace copiado al portapapeles.");
    } catch {
      setShareNotice("Selecciona y copia el enlace mostrado.");
    }
  }

  return (
    <main className="shell">
      <header className="topbar">
        <button className="brand-button" onClick={returnHome} aria-label="Volver al inicio">
          <img className="brand-mark" src={activePalette.clinicLogoImage} alt={`Logotipo Yom Dental · ${activePalette.name}`} />
          <span className="brand-copy"><strong>YOM DENTAL</strong><small>ANÁLISIS DENTALES</small></span>
        </button>
        <div className="yomdental-mark" role="img" aria-label="YomDental · consultorio de la Dra. Yomira Salgado Martínez" />
        <div className="topbar-actions">
          <div className="typography-settings-wrap">
            <button
              type="button"
              className="typography-settings-trigger"
              aria-label="Configuración"
              aria-expanded={typographyOpen}
              aria-controls="avis-typography-panel"
              onClick={() => setTypographyOpen((open) => !open)}
              title="Configuración"
            >
              <span aria-hidden="true">⚙</span>
            </button>
            {typographyOpen && createPortal((
              <>
                <button type="button" className="typography-settings-backdrop" aria-label="Cerrar configuración" onClick={() => setTypographyOpen(false)} />
                <section className="typography-settings-panel" id="avis-typography-panel" role="dialog" aria-modal="true" aria-label="Configuración de interfaz">
                <div className="typography-panel-heading">
                  <div><strong>Configuración de interfaz</strong><small>Personaliza la interfaz sin modificar mediciones.</small></div>
                  <button type="button" className="typography-panel-close" onClick={() => setTypographyOpen(false)} aria-label="Cerrar configuración">×</button>
                </div>
                <div className="typography-setting-field">
                  <span>Familia tipográfica · Selecciona una muestra</span>
                  <div className="typography-font-list" role="listbox" aria-label="Familia tipográfica de la interfaz">
                    {FONT_FAMILIES.map((font) => (
                      <button
                        type="button"
                        key={font.id}
                        role="option"
                        aria-selected={fontChoice === font.id}
                        className={`typography-font-option${fontChoice === font.id ? " is-selected" : ""}`}
                        onClick={() => setFontChoice(font.id)}
                      >
                        <span className="typography-font-name" style={{fontFamily: font.stack, fontWeight: fontBold ? 700 : 400, fontStyle: fontItalic ? "italic" : "normal"}}>
                          {font.label}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
                <label className="typography-setting-field">
                  <span>Tamaño de letra <b>{fontSize} px</b></span>
                  <input type="range" min="12" max="22" step="1" value={fontSize} onChange={(event) => setFontSize(Number(event.target.value))} aria-label="Tamaño de letra"/>
                  <small>De 12 a 22 px · Inicial: 16 px</small>
                </label>
                <div className="typography-toggle-row">
                  <label><input type="checkbox" checked={fontBold} onChange={(event) => setFontBold(event.target.checked)}/> <strong>Negrita</strong></label>
                  <label><input type="checkbox" checked={fontItalic} onChange={(event) => setFontItalic(event.target.checked)}/> <em>Cursiva</em></label>
                </div>
                <label className="typography-setting-field color-vision-setting">
                  <span>Accesibilidad de color</span>
                  <select aria-label="Modo de accesibilidad de color" value={colorVisionMode} onChange={(event) => setColorVisionMode(event.target.value as typeof colorVisionMode)}>
                    <option value="standard">Estándar</option>
                    <option value="red-green">Daltonismo rojo-verde</option>
                    <option value="blue-yellow">Daltonismo azul-amarillo</option>
                    <option value="high-contrast">Alto contraste</option>
                  </select>
                  <small>Usa combinaciones alternativas y alto contraste. Es una ayuda visual orientativa; no sustituye pruebas de accesibilidad ni modifica fotografías o resultados.</small>
                </label>
                <div className="typography-pdf-setting">
                  <label className="typography-setting-field">
                    <span>Tipografía de informes PDF</span>
                    <select aria-label="Tipo de letra de informes PDF" value={pdfTypeface} onChange={(event) => setPdfTypeface(event.target.value)}>
                      <option value="helvetica">Helvetica</option><option value="helveticaOblique">Helvetica cursiva</option><option value="times">Times</option><option value="timesItalic">Times cursiva</option><option value="courier">Courier</option><option value="courierOblique">Courier cursiva</option><option value="helveticaBold">Helvetica negrita</option><option value="timesBold">Times negrita</option><option value="courierBold">Courier negrita</option><option value="helveticaBoldOblique">Helvetica negrita cursiva</option>
                    </select>
                  </label>
                  <small>El PDF conserva el tamaño, las posiciones y las dimensiones originales.</small>
                </div>
                <button type="button" className="typography-reset" onClick={() => {setFontChoice("inter");setFontSize(16);setFontBold(false);setFontItalic(false);setPdfTypeface("helvetica");}}>Restablecer ajustes</button>
                </section>
              </>
            ), document.body)}
          </div>
          <div className="palette-control">
            <span>PALETA</span>
            <button type="button" className="palette-bird-trigger"
              aria-label={`Ver información del ave ${activePalette.name}`}
              aria-expanded={birdInfoOpen} aria-controls="palette-bird-popover"
              onClick={() => setBirdInfoOpen((open) => !open)}>
              <img className="palette-bird-icon" src={activePalette.birdImage} alt="" />
            </button>
            <select id="palette-select" value={paletteId}
              onChange={(event) => { changePalette(event.target.value); setBirdInfoOpen(false); }}
              aria-label="Seleccionar paleta de colores">
              {AVIS_PALETTES.map((palette) => (
                <option key={palette.id} value={palette.id}>{palette.name}</option>
              ))}
            </select>
            {birdInfoOpen && (
              <div className="palette-bird-popover" id="palette-bird-popover" role="dialog" aria-label={`Información del ave ${activePalette.name}`}>
                <button type="button" className="palette-bird-close" onClick={() => setBirdInfoOpen(false)} aria-label="Cerrar información del ave">×</button>
                <img src={activePalette.birdImage} alt={`Ave: ${activePalette.name}`} />
                <div>
                  <h3>{activePalette.name}</h3>
                  <p className="palette-bird-scientific">{BIRD_PROFILES[activePalette.id as keyof typeof BIRD_PROFILES].scientificName}</p>
                  <p>{BIRD_PROFILES[activePalette.id as keyof typeof BIRD_PROFILES].description}</p>
                </div>
              </div>
            )}
          </div>
          <span className="local"><i /> DATOS LOCALES</span>
        </div>
      </header>
      {screen !== "home" && (
        <nav className="module-navigation" aria-label="Navegación entre módulos">
          <span className="module-navigation-label">Módulos</span>
          {MODULES.map(({ id, label, number }) => (
            <button
              key={id}
              type="button"
              className={screen === id ? "module-nav-link is-active" : "module-nav-link"}
              onClick={() => navigateModule(id)}
              aria-current={screen === id ? "page" : undefined}
            >
              <span>{number}</span>{label}
            </button>
          ))}
          <button type="button" className="module-nav-home" onClick={() => navigateModule("home")}>⌂ Inicio</button>
        </nav>
      )}
      {paletteAudioNotice && <p className="audio-notice" role="status">{paletteAudioNotice}</p>}

      {screen === "home" && (
        <>
          <section className="hero">
            <img className="hero-logo" src={activePalette.clinicLogoImage} alt={`Yom Dental: Análisis Dentales · ${activePalette.name}`} />
            <h1 className="hero-slogan">Observa <span>·</span> Analiza <span>·</span> Integra</h1>
            <p className="hero-description">Herramientas de análisis odontológico en un solo entorno. Los estudios se procesan localmente en este navegador.</p>
            {DENTIST_IMAGES_BY_PALETTE[activePalette.id] && (
              <img
                className="hero-dentist"
                src={import.meta.env.BASE_URL + "dentistas/" + encodeURI(DENTIST_IMAGES_BY_PALETTE[activePalette.id])}
                alt={`Dentista con ${activePalette.name}`}
                aria-hidden="true"
              />
            )}
          </section>
          <section className="avis-about" aria-labelledby="avis-about-title">
            <div className="avis-about-bird">
              <img src={activePalette.birdImage} alt="Ave de la paleta visual seleccionada" />
            </div>
            <div className="avis-about-copy">
              <p className="avis-about-eyebrow">IDENTIDAD Y PROPÓSITO</p>
              <h2 id="avis-about-title">Acerca de Yom Dental</h2>
              <p>Yom Dental: Análisis Dentales convierte el análisis odontológico en una experiencia visual, sencilla y didáctica, inspirada en la diversidad de las aves.</p>
              
            </div>
          </section>
          <section className="modules-section" aria-labelledby="modules-title">
            <div className="modules-section-heading">
              <div>
                <p className="avis-about-eyebrow">ESPACIO DE TRABAJO</p>
                <h2 id="modules-title">Selecciona un análisis</h2>
                <p>Herramientas organizadas para trabajar con claridad, paso a paso.</p>
              </div>
              <span className="modules-count">{MODULES.length} herramientas</span>
            </div>
            <div className="grid">
              {MODULES.map((module) => (
                <article className={module.featured ? "module-card module-card-active" : "module-card"} key={module.id}>
                  <div className="module-card-top">
                    <span className="module-symbol" aria-hidden="true">{module.symbol}</span>
                    <span className="module-number">{module.number}</span>
                  </div>
                  <h2>{module.title}</h2>
                  <p>{module.description}</p>
                  <button className="primary" onClick={() => module.id === "photo" ? openPhotoAnalysis() : navigateModule(module.id)}>
                    {module.action} <span aria-hidden="true">→</span>
                  </button>
                </article>
              ))}
            </div>
          </section>
          <footer className="home-footer">Versión web de prueba. Utiliza fotografías ficticias o desidentificadas. <a href="https://github.com/yomismtz/Yom_Dental_Analisis_Dentales/blob/fix/audit-stabilization-2026-12/docs/GUIA_USO_PASO_A_PASO_WEB.md" target="_blank" rel="noreferrer">Consultar manual paso a paso</a>.</footer>
        </>)}
      {visitedModules.has("cephalometry") && (
        <div hidden={screen !== "cephalometry"}>
          <Suspense fallback={<p className="guide" role="status">Cargando cefalometría…</p>}><Cephalometry onBack={returnHome} paletteId={paletteId} pdfTypeface={pdfTypeface} /></Suspense>
        </div>
      )}
      {visitedModules.has("panoramic") && (
        <div hidden={screen !== "panoramic"}>
          <Suspense fallback={<p className="guide" role="status">Cargando panorámica…</p>}><Panoramic onBack={returnHome} paletteId={paletteId} pdfTypeface={pdfTypeface} /></Suspense>
        </div>
      )}
      {visitedModules.has("models") && (
        <div hidden={screen !== "models"}>
          <Suspense fallback={<p className="guide" role="status">Cargando análisis de modelos…</p>}><ModelAnalysis onBack={returnHome} paletteId={paletteId} pdfTypeface={pdfTypeface} /></Suspense>
        </div>
      )}
      {visitedModules.has("integration") && (
        <div hidden={screen !== "integration"}>
          <Suspense fallback={<p className="guide" role="status">Cargando expediente integral…</p>}><IntegratedReport onBack={returnHome} palette={activePalette.colors} appLogo={activePalette.clinicLogoImage} birdImage={activePalette.birdImage} paletteName={activePalette.name} swatches={activePalette.swatches} /></Suspense>
        </div>
      )}
      {visitedModules.has("age") && (
        <div hidden={screen !== "age"}>
          <Suspense fallback={<p className="guide" role="status">Cargando edad dental…</p>}><DentalAge onBack={returnHome} paletteId={paletteId} /></Suspense>
        </div>
      )}
      <div hidden={screen !== "photo"}>
        <section className="analysis-page">
          <div className="analysis-heading">
            <div>
              <button className="text-button" onClick={returnHome}>← Volver al inicio</button>
              <p className="eyebrow">YOM DENTAL: ANÁLISIS DENTALES</p>
              <h1>Análisis fotográfico</h1>
              <p>Selecciona el tipo de análisis, carga la fotografía indicada y coloca los puntos anatómicos para obtener las mediciones.</p>
            </div>
            <span className="module-count">9 modalidades disponibles</span>
          </div>

          <div className="mode-row">
            <label htmlFor="mode-select">Tipo de análisis</label>
            <select id="mode-select" value={mode} onChange={(event) => changeMode(event.target.value as PhotoMode)}>
              {PHOTO_MODES.map((key) => <option key={key} value={key}>{PHOTO_CONFIG[key].title}</option>)}
            </select>
          </div>

          <div className="guide"><strong>{config.slot === "extra_frontal" ? "Fotografía frontal en reposo" : config.slot === "extra_profile" ? "Fotografía lateral de perfil" : "Fotografía frontal sonriendo"}</strong><p>{PHOTO_GUIDES[config.slot]}</p></div>

          <div className="workspace">
            <section className="panel photo-panel">
              <div className="panel-heading"><div><h2>Fotografía y puntos</h2><p>Selecciona un punto y después haz clic sobre la imagen.</p></div></div>
              <ImageIntake label="Fotografía clínica" onChange={handleImage} />
              {fileName && imageSize && <div className="file-meta"><strong>{fileName}</strong><span>{imageSize.width} × {imageSize.height} px</span></div>}
              {imageError && <p className="error-text" role="alert">{imageError}</p>}
              {imageUrl && imageSize ? (
                <>
                  <div className="zoom-row"><label htmlFor="zoom">Zoom</label><input id="zoom" type="range" min="0.25" max="2.5" step="0.05" value={zoom} onChange={(event) => setZoom(Number(event.target.value))} /><span>{Math.round(zoom * 100)} %</span><button className="small-button" onClick={() => setZoom(0.7)}>Restablecer</button></div>
                  <div className="image-viewport">
                    <canvas ref={canvasRef} onClick={placePoint} style={{ width: imageSize.width * zoom, height: imageSize.height * zoom, cursor: activePoint ? "crosshair" : "default" }} aria-label="Fotografía para colocación de puntos anatómicos" />
                  </div>
                  {activePoint && <p className="placement-hint">Coloca ahora el punto <strong>{activePoint}</strong> haciendo clic en la fotografía.</p>}
                </>
              ) : (
                <div className="image-empty"><span>▧</span><strong>Fotografía no cargada</strong><p>Selecciona un archivo de imagen compatible con tu navegador. La imagen se procesa localmente y no se guarda en un servidor.</p></div>
              )}

              <div className="point-controls">
                <label htmlFor="point-select">Punto anatómico</label>
                <select id="point-select" value={selectedPoint} onChange={(event) => setSelectedPoint(event.target.value)}>
                  <option value="">Selecciona un punto…</option>
                  {config.points.map((point) => <option key={point.code} value={point.code}>{point.code} · {point.label}</option>)}
                </select>
                <div className="point-actions">
                  <button className="primary" onClick={activatePlacement} disabled={!imageUrl}>Colocar / corregir punto</button>
                  <button className="secondary" onClick={deletePoint} disabled={!selectedPoint || !points[selectedPoint]}>Eliminar punto</button>
                  <span className="point-progress">{placedCount} / {config.points.length} puntos</span>
                </div>
                <div className="point-list">
                  {config.points.map((point) => (
                    <button key={point.code} className={points[point.code] ? "point-chip point-done" : "point-chip"} onClick={() => setSelectedPoint(point.code)} title={point.label}>
                      {points[point.code] ? "✓ " : ""}{point.code}
                    </button>
                  ))}
                </div>
              </div>
            </section>

            <aside className="panel results-panel">
              <div className="panel-heading"><div><h2>Mediciones y resultados</h2><p>Los resultados se actualizan al colocar o corregir puntos.</p></div></div>
              <div className="unit-notice">Las distancias se expresan en píxeles relativos de la fotografía. No equivalen a milímetros y no se aplica calibración física en estos análisis.</div>
              <div className="table-wrap">
                <table>
                  <thead><tr><th>Medición</th><th>Resultado</th><th>Referencia / comparación</th></tr></thead>
                  <tbody>
                    {results.length ? results.map((row, index) => <tr key={index}><td>{row.label}</td><td className="result-value">{row.value}</td><td>{row.reference}</td></tr>) : <tr><td colSpan={3} className="empty-row">Coloca los puntos requeridos para calcular resultados.</td></tr>}
                  </tbody>
                </table>
              </div>

              <section className="automatic-conclusions" aria-live="polite">
                <div className="conclusions-heading">
                  <h3>Conclusiones descriptivas automáticas</h3>
                  <span>Interpretación de la tabla</span>
                </div>
                {automaticConclusions.length ? (
                  <ul>
                    {automaticConclusions.map((item, index) => <li key={index}>{item}</li>)}
                  </ul>
                ) : (
                  <p className="empty-conclusions">Coloca los puntos anatómicos para generar conclusiones a partir de las mediciones.</p>
                )}
                <button
                  className="secondary copy-conclusions"
                  onClick={() => setConclusion((previous) =>
                    [previous.trim(), ...automaticConclusions].filter(Boolean).join("\n")
                  )}
                  disabled={!automaticConclusions.length}
                >
                  Incorporar al registro profesional
                </button>
              </section>

              {Object.keys(visualFields).length > 0 && (
                <div className="visual-box">
                  <h3>Criterios de evaluación visual</h3>
                  <div className="visual-grid">
                    {Object.entries(visualFields).map(([label, options]) => (
                      <label className="visual-field" key={label}><span>{label}</span><select value={visualValues[label] ?? "Sin evaluar"} onChange={(event) => setVisualValues((previous) => ({ ...previous, [label]: event.target.value }))}><option>Sin evaluar</option>{options.map((option) => <option key={option}>{option}</option>)}</select></label>
                    ))}
                  </div>
                </div>
              )}

              <div className="form-field"><label htmlFor="status">Estado</label><select id="status" value={status} onChange={(event) => setStatus(event.target.value)}><option>Pendiente</option><option>En proceso</option><option value="Completo" disabled={!canComplete}>Completo</option></select>{!canComplete && <small className="completion-hint">{missingPhotoPoints.length ? "Faltan puntos: " + missingPhotoPoints.slice(0, 6).join(", ") + (missingPhotoPoints.length > 6 ? "…" : "") : ""}{missingPhotoPoints.length && pendingVisualFields.length ? " · " : ""}{pendingVisualFields.length ? "Criterios sin evaluar: " + pendingVisualFields.slice(0, 4).join(", ") + (pendingVisualFields.length > 4 ? "…" : "") : ""}</small>}</div>
              <div className="form-field"><label htmlFor="observations">Observaciones</label><textarea id="observations" rows={3} value={observations} onChange={(event) => setObservations(event.target.value)} placeholder="Registra observaciones…" /></div>
              <div className="form-field"><label htmlFor="conclusion">Conclusión profesional</label><textarea id="conclusion" rows={3} value={conclusion} onChange={(event) => setConclusion(event.target.value)} placeholder="Integra aquí tu interpretación profesional…" /></div>
              <div className="form-field">
                <label htmlFor="report-format">Formato de descarga del reporte</label>
                <select id="report-format" value={reportFormat} onChange={(event) => setReportFormat(event.target.value as "pdf" | "png" | "jpeg")}>
                  <option value="pdf">PDF · Documento de dos páginas</option>
                  <option value="png">PNG · Imagen larga de alta calidad</option>
                  <option value="jpeg">JPEG · Imagen comprimida</option>
                </select>
              </div>
              <button className="primary download-button" onClick={downloadReport}>Descargar reporte {reportFormat.toUpperCase()}</button>
              <button className="secondary download-button json-download" onClick={downloadResults}>Descargar resultados (JSON)</button>
              <p className="clinical-note">Herramienta de apoyo para medición y registro. No emite diagnóstico autónomo ni sustituye la valoración profesional. El archivo JSON contiene puntos y resultados, no la fotografía.</p>
            </aside>
          </div>
        </section>
      </div>
      <button type="button" className="floating-share-button" aria-label="Compartir Yom Dental" title="Compartir Yom Dental" onClick={() => { setShareNotice(""); setShareOpen(true); }}>
        <span aria-hidden="true">↗</span>
      </button>
      {shareOpen && createPortal((
        <div className="share-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setShareOpen(false); }}>
          <section className="share-dialog" role="dialog" aria-modal="true" aria-labelledby="share-dialog-title">
            <button type="button" className="share-close" aria-label="Cerrar ventana de compartir" onClick={() => setShareOpen(false)}>×</button>
            <p className="share-eyebrow">RECURSO ACADÉMICO</p>
            <h2 id="share-dialog-title">Comparte Yom Dental</h2>
            <p>Yom Dental · Análisis Dentales es una plataforma web de apoyo académico que reúne herramientas para el análisis fotográfico, cefalométrico, panorámico, de modelos dentales y de edad y maduración. Permite organizar observaciones, revisar mediciones y generar informes con una identidad visual adaptable.</p>
            <p className="share-disclaimer">Está diseñada para actividades de enseñanza y aprendizaje. Los resultados deben ser revisados por el profesional responsable; la aplicación no sustituye el diagnóstico ni el criterio clínico. Para proteger la privacidad, utiliza imágenes ficticias o desidentificadas.</p>
            <label className="share-link-label" htmlFor="yomdental-share-link">Enlace para compartir</label>
            <input id="yomdental-share-link" className="share-link-input" readOnly value={shareUrl} onFocus={(event) => event.currentTarget.select()} />
            <div className="share-actions">
              <button type="button" className="primary" onClick={shareApplication}>Compartir enlace</button>
              <button type="button" className="secondary" onClick={copyShareLink}>Copiar enlace</button>
            </div>
            {shareNotice && <p className="share-status" role="status">{shareNotice}</p>}
          </section>
        </div>
      ), document.body)}
      {learningGuideOpen && <LearningGuide onClose={() => setLearningGuideOpen(false)} initialTab={learningGuideTab} /> }
      {policyTermsOpen && <PolicyTerms onClose={() => setPolicyTermsOpen(false)} /> }
      <footer className="yomdental-footer">
      <nav className="yd-resource-dock" aria-label="Recursos de Yom Dental">
        <button type="button" onClick={() => { setLearningGuideTab("learn"); setLearningGuideOpen(true); }}><span className="yd-resource-icon"><span aria-hidden="true">▤</span></span><span>Modo educativo</span></button>
        <button type="button" onClick={() => { setLearningGuideTab("calibration"); setLearningGuideOpen(true); }}><span className="yd-resource-icon"><span aria-hidden="true">↔</span></span><span>Guía de calibración</span></button>
        <button type="button" onClick={() => { setLearningGuideTab("help"); setLearningGuideOpen(true); }}><span className="yd-resource-icon"><span aria-hidden="true">☆</span></span><span>Ayúdame</span></button>
        <button type="button" onClick={() => setPolicyTermsOpen(true)}><span className="yd-resource-icon"><span aria-hidden="true">⚖</span></span><span>Políticas y términos de uso</span></button>
      </nav>

        <strong>YomDental</strong> · Este sistema fue generado por la Dra. Yomira Salgado Martínez
        <span>Cirujano Dentista · Especialidad en Ortodoncia · Maestría en Ciencias Odontológicas · Doctorado en Educación</span>
      </footer>
    </main>
  );
}

createRoot(document.getElementById("root")!).render(<React.StrictMode><App /></React.StrictMode>);
