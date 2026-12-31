import type { PaletteColors } from "./themePalettes";

export type ReportRow = {
  label: string;
  value: string;
  reference: string;
};

export type PhotoReportInput = {
  title: string;
  mode: string;
  fileName: string;
  status: string;
  photoDataUrl: string;
  photoWidth: number;
  photoHeight: number;
  photos?: Array<{ label: string; fileName: string; dataUrl: string; width: number; height: number }>;
  horizontalGuides: boolean;
  points: Record<string, { x: number; y: number }>;
  results: ReportRow[];
  conclusions: string[];
  visualAssessment: Record<string, string>;
  observations: string;
  professionalConclusion: string;
  generatedAt: Date;
  palette: PaletteColors;
  paletteName?: string;
  reportLabel?: string;
  pdfTypeface?: string;
  logoDataUrl?: string;
  clinicLogoDataUrl?: string;
  clinicWatermarkDataUrl?: string;
  birdIconDataUrl?: string;
  birdWatermarkDataUrl?: string;
};

type RGB = [number, number, number];

const BLACK: RGB = [20, 20, 20];
function toRgb(hex: string): RGB {
  const normalized = hex.replace("#", "");
  return [
    Number.parseInt(normalized.slice(0, 2), 16),
    Number.parseInt(normalized.slice(2, 4), 16),
    Number.parseInt(normalized.slice(4, 6), 16),
  ];
}
const PAGE_W = 595.28;
const PAGE_H = 841.89;

function color(rgb: RGB, stroke = false): string {
  const values = rgb.map((value) => (value / 255).toFixed(3)).join(" ");
  return values + (stroke ? " RG" : " rg");
}

function escapePdfText(value: string): string {
  const map: Record<string, number> = {
    "€": 0x80, "‚": 0x82, "ƒ": 0x83, "„": 0x84, "…": 0x85,
    "†": 0x86, "‡": 0x87, "ˆ": 0x88, "‰": 0x89, "Š": 0x8a,
    "‹": 0x8b, "Œ": 0x8c, "Ž": 0x8e, "‘": 0x91, "’": 0x92,
    "“": 0x93, "”": 0x94, "•": 0x95, "–": 0x96, "—": 0x97,
    "˜": 0x98, "™": 0x99, "š": 0x9a, "›": 0x9b, "œ": 0x9c,
    "ž": 0x9e, "Ÿ": 0x9f, "°": 0xb0,
  };
  let hex = "";
  for (const character of value) {
    const code = map[character] ?? character.charCodeAt(0);
    const safe = code <= 255 ? code : 0x3f;
    hex += safe.toString(16).padStart(2, "0");
  }
  return "<" + hex.toUpperCase() + ">";
}

function text(
  content: string,
  x: number,
  y: number,
  size = 9,
  font = "F1",
  rgb: RGB = BLACK,
): string {
  return `BT ${color(rgb)} /${font} ${size} Tf 1 0 0 1 ${x.toFixed(2)} ${y.toFixed(2)} Tm ${escapePdfText(content)} Tj ET\n`;
}

function line(x1: number, y1: number, x2: number, y2: number, rgb: RGB, width = 0.7): string {
  return `q ${color(rgb, true)} ${width} w ${x1.toFixed(2)} ${y1.toFixed(2)} m ${x2.toFixed(2)} ${y2.toFixed(2)} l S Q\n`;
}

function rectangle(
  x: number,
  y: number,
  width: number,
  height: number,
  fill: RGB | null,
  stroke: RGB | null,
  strokeWidth = 1,
): string {
  let command = "q ";
  if (fill) command += color(fill) + " ";
  if (stroke) command += color(stroke, true) + ` ${strokeWidth} w `;
  command += `${x.toFixed(2)} ${y.toFixed(2)} ${width.toFixed(2)} ${height.toFixed(2)} re `;
  command += fill && stroke ? "B" : fill ? "f" : "S";
  return command + " Q\n";
}

function wrapWords(value: string, maxCharacters: number): string[] {
  const words = value.trim().split(/\s+/).filter(Boolean);
  if (!words.length) return [""];
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    const next = current ? current + " " + word : word;
    if (next.length > maxCharacters && current) {
      lines.push(current);
      current = word;
    } else {
      current = next;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function base64ToBytes(dataUrl: string): Uint8Array {
  const base64 = dataUrl.substring(dataUrl.indexOf(",") + 1);
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index);
  }
  return bytes;
}


export async function loadAvisLogoDataUrl(background = "#F4F9F7", source = "/Logotipo Yom Dental con Colibrí.png"): Promise<string> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = 96;
      canvas.height = 96;
      const context = canvas.getContext("2d");
      if (!context) { reject(new Error("No fue posible preparar el logotipo de Yom Dental.")); return; }
      context.fillStyle = background; context.fillRect(0, 0, 96, 96);
      const scale = Math.min(88 / image.naturalWidth, 88 / image.naturalHeight);
      const width = image.naturalWidth * scale;
      const height = image.naturalHeight * scale;
      context.drawImage(image, (96 - width) / 2, (96 - height) / 2, width, height);
      resolve(canvas.toDataURL("image/jpeg", 0.94));
    };
    image.onerror = () => reject(new Error("No fue posible cargar el logotipo de Yom Dental."));
    image.src = source;
  });
}

function loadBirdRasterDataUrl(source: string, size: number, opacity: number, background = "#F4F9F7"): Promise<string> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = size;
      canvas.height = size;
      const context = canvas.getContext("2d");
      if (!context) { reject(new Error("No fue posible preparar el icono de la paleta.")); return; }
      context.fillStyle = background; context.fillRect(0, 0, size, size);
      const scale = Math.min(size / image.naturalWidth, size / image.naturalHeight);
      const width = image.naturalWidth * scale;
      const height = image.naturalHeight * scale;
      context.globalAlpha = opacity;
      context.drawImage(image, (size - width) / 2, (size - height) / 2, width, height);
      resolve(canvas.toDataURL("image/jpeg", 0.94));
    };
    image.onerror = () => reject(new Error("No fue posible cargar el ave de la paleta seleccionada."));
    image.src = source;
  });
}

export async function loadYomDentalLogoDataUrl(palette: PaletteColors, source = "/Logotipo Yom Dental con Colibrí.png"): Promise<string> {
 const image=new Image(); image.src=source;
 await new Promise<void>((resolve,reject)=>{image.onload=()=>resolve();image.onerror=()=>reject(new Error("No fue posible cargar el logotipo de YomDental."));});
 const canvas=document.createElement("canvas");canvas.width=220;canvas.height=220;
 const context=canvas.getContext("2d");if(!context)throw new Error("No fue posible preparar el logotipo de YomDental.");
 context.fillStyle=palette.background;context.fillRect(0,0,220,220);
 const scale=Math.min(204/image.naturalWidth,204/image.naturalHeight),w=image.naturalWidth*scale,h=image.naturalHeight*scale;
 context.drawImage(image,(220-w)/2,(220-h)/2,w,h);return canvas.toDataURL("image/jpeg",.92);
}
export async function loadYomDentalWatermarkDataUrl(palette: PaletteColors, source = "/Logotipo Yom Dental con Colibrí.png"): Promise<string> {
 const image=new Image();image.src=source;
 await new Promise<void>((resolve,reject)=>{image.onload=()=>resolve();image.onerror=()=>reject(new Error("No fue posible cargar la marca de agua YomDental."));});
 const canvas=document.createElement("canvas");canvas.width=400;canvas.height=400;
 const context=canvas.getContext("2d");if(!context)throw new Error("No fue posible preparar la marca de agua YomDental.");
 context.fillStyle=palette.mint;context.fillRect(0,0,400,400);
 const scale=Math.min(340/image.naturalWidth,340/image.naturalHeight),w=image.naturalWidth*scale,h=image.naturalHeight*scale;
 context.globalAlpha=0.075;context.drawImage(image,(400-w)/2,(400-h)/2,w,h);context.globalAlpha=1;
 return canvas.toDataURL("image/jpeg", 0.94);
}
export function loadAvisBirdIconDataUrl(source: string, background = "#F4F9F7"): Promise<string> {
  return loadBirdRasterDataUrl(source, 128, 1, background);
}

export function loadAvisBirdWatermarkDataUrl(source: string, background = "#F4F9F7"): Promise<string> {
  return loadBirdRasterDataUrl(source, 320, 0.10, background);
}

function ascii(value: string): Uint8Array {
  return new TextEncoder().encode(value);
}

function concatBytes(parts: Uint8Array[]): Uint8Array {
  const total = parts.reduce((sum, part) => sum + part.length, 0);
  const output = new Uint8Array(total);
  let offset = 0;
  for (const part of parts) {
    output.set(part, offset);
    offset += part.length;
  }
  return output;
}

function drawPageFrame(
  pageTitle: string, pageNumber: number, generatedAt: string, palette: PaletteColors,
  reportLabel = "Reporte", hasLogo = false, hasClinicLogo = false, hasPaletteIcon = false,
  hasBirdWatermark = false,
): string {
  const plum = toRgb(palette.plum);
  const primary = toRgb(palette.primary);
  const accent = toRgb(palette.accent);
  const muted = toRgb(palette.muted);
  let output = rectangle(0, 0, PAGE_W, PAGE_H, toRgb(palette.background), null);
  // Encabezado: icono oficial de la aplicación y nombre de la marca.
  output += rectangle(27, 27, PAGE_W - 54, PAGE_H - 54, null, plum, 1.15);
  if (hasLogo) output += "q 42 0 0 42 43 773 cm /Logo Do Q\n";
  if (hasPaletteIcon) output += "q 38 0 0 38 510 772 cm /Bird Do Q\n";
  output += text("YOM DENTAL", hasLogo ? 94 : 48, 795, 17, "F2", primary);
  output += text("ANÁLISIS DENTALES", hasLogo ? 94 : 48, 779, 7.5, "F2", plum);
  output += text("Fecha: " + generatedAt, 320, 785, 5.8, "F1", muted);
  // Logotipo clínico de la paleta activa en el pie derecho.
  if (hasClinicLogo) output += "q 42 0 0 42 505 35 cm /ClinicLogo Do Q\n";
  // Marca de agua del ave, discreta y detrás del contenido de ambas páginas.
  if (hasBirdWatermark) output += "q 230 0 0 230 182 305 cm /BirdWatermark Do Q\n";
  output += text(pageTitle.toUpperCase(), 48, 738, 12, "F2", primary);
  output += line(48, 725, PAGE_W - 48, 725, accent, 1.25);
  output += text(`Yom Dental · ${reportLabel} · Página ${pageNumber}`, 48, 58, 7, "F1", muted);
  output += text("Autoría: Dra. Yomira Salgado Martínez · YomDental", 48, 46, 6, "F1", muted);
  output += text("Cirujano Dentista · Especialidad en Ortodoncia · Maestría en Ciencias Odontológicas · Doctorado en Educación", 48, 35, 5.1, "F1", muted);
  return output;
}

function createPdf(input: PhotoReportInput): Uint8Array {
  const photos = input.photos?.length ? input.photos : [{
    label: input.fileName || "Fotografía activa", fileName: input.fileName || "Fotografía activa",
    dataUrl: input.photoDataUrl, width: input.photoWidth, height: input.photoHeight,
  }];
  const photoAssets = photos.map((photo, index) => ({
    name: "Photo" + index, objectId: 5 + index, width: photo.width, height: photo.height,
    bytes: base64ToBytes(photo.dataUrl),
  }));
  const reportAssets = [
    { name: "Logo", dataUrl: input.logoDataUrl, width: 96, height: 96 },
    { name: "ClinicLogo", dataUrl: input.clinicLogoDataUrl, width: 220, height: 220 },
    { name: "ClinicWatermark", dataUrl: input.clinicWatermarkDataUrl, width: 400, height: 400 },
    { name: "Bird", dataUrl: input.birdIconDataUrl, width: 128, height: 128 },
    { name: "BirdWatermark", dataUrl: input.birdWatermarkDataUrl, width: 320, height: 320 },
  ].filter((asset): asset is { name: string; dataUrl: string; width: number; height: number } => Boolean(asset.dataUrl))
    .map((asset, index) => ({ ...asset, objectId: 5 + photoAssets.length + index, bytes: base64ToBytes(asset.dataUrl) }));
  const sharedResources = reportAssets.map(asset => "/" + asset.name + " " + asset.objectId + " 0 R").join(" ");
  const pageResources = (photo?: { name: string; objectId: number }) =>
    [photo ? "/" + photo.name + " " + photo.objectId + " 0 R" : "", sharedResources].filter(Boolean).join(" ");
  const drawFrame = (title: string, pageNumber: number, date: string) =>
    drawPageFrame(title, pageNumber, date, input.palette, input.reportLabel,
      Boolean(input.logoDataUrl), Boolean(input.clinicLogoDataUrl),
      Boolean(input.birdIconDataUrl), Boolean(input.birdWatermarkDataUrl));
  const plum = toRgb(input.palette.plum), mint = toRgb(input.palette.mint);
  const primary = toRgb(input.palette.primary), soft = toRgb(input.palette.soft);
  const muted = toRgb(input.palette.muted), border = toRgb(input.palette.border);
  const generatedAt = input.generatedAt.toLocaleString("es-MX", {
    year: "numeric", month: "long", day: "2-digit", hour: "2-digit", minute: "2-digit",
  });
  const pages: string[] = [], resources: string[] = [];
  const addPage = (content: string, resource: string) => { pages.push(content); resources.push(resource); };
  photos.forEach((photo, index) => {
    const asset = photoAssets[index];
    let page = drawFrame("Registro fotográfico", pages.length + 1, generatedAt);
    page += text(input.title, 48, 704, 10.5, "F2", primary);
    page += text(photo.label + " · " + photo.fileName, 48, 687, 8, "F2", BLACK);
    page += text(photo.width + " × " + photo.height + " px", 48, 673, 7.5, "F1", muted);
    const box = { x: 48, y: 105, width: PAGE_W - 96, height: 550 };
    const scale = Math.min(box.width / photo.width, box.height / photo.height);
    const width = photo.width * scale, height = photo.height * scale;
    const x = box.x + (box.width - width) / 2, y = box.y + (box.height - height) / 2;
    page += rectangle(box.x, box.y, box.width, box.height, [250, 249, 251], plum, 0.6);
    page += "q " + width.toFixed(2) + " 0 0 " + height.toFixed(2) + " " + x.toFixed(2) + " " + y.toFixed(2) + " cm /" + asset.name + " Do Q\n";
    page += rectangle(x, y, width, height, null, plum, 0.4);
    if (index === 0) {
      for (const [label, point] of Object.entries(input.points || {})) {
        const px = x + point.x * scale, py = y + height - point.y * scale;
        page += "q " + color(primary, true) + " 1.2 w " + px.toFixed(2) + " " + py.toFixed(2) + " 4 0 360 arc S Q\n";
        page += text(label, px + 7, py + 5, 7, "F2", primary);
      }
    }
    page += text("Fotografía " + (index + 1) + " de " + photos.length, 48, 82, 7, "F1", muted);
    addPage(page, pageResources(asset));
  });

  const tableX = 48, tableW = PAGE_W - 96;
  const columns = [tableX + 9, tableX + 177, tableX + 270];
  const maxChars = [31, 17, 51];
  const rows = input.results.length ? input.results : [{ label: "Resultados", value: "Sin datos", reference: "No se registraron resultados." }];
  let tablePage = "", y = 650;
  const startTablePage = () => {
    y = 650;
    tablePage = drawFrame("Resultados y mediciones", pages.length + 1, generatedAt);
    tablePage += text(input.title, 48, 704, 10, "F2", primary);
    tablePage += text("Estado: " + input.status + " · Fotografías incluidas: " + photos.length, 48, 688, 8, "F1", BLACK);
    tablePage += text("Las medidas en píxeles no equivalen a milímetros.", 48, 674, 7.2, "F1", muted);
    tablePage += rectangle(tableX, y - 22, tableW, 22, soft, plum, 0.75);
    tablePage += text("MEDICIÓN", columns[0], y - 14, 7.2, "F2", plum);
    tablePage += text("RESULTADO", columns[1], y - 14, 7.2, "F2", plum);
    tablePage += text("REFERENCIA / COMPARACIÓN", columns[2], y - 14, 7.2, "F2", plum);
    y -= 22;
  };
  const finishTablePage = () => {
    tablePage += line(tableX, y, tableX + tableW, y, plum, 0.65);
    addPage(tablePage, sharedResources);
  };
  startTablePage();
  for (const row of rows) {
    const cells = [wrapWords(row.label || "—", maxChars[0]), wrapWords(row.value || "—", maxChars[1]), wrapWords(row.reference || "—", maxChars[2])];
    const rowHeight = Math.max(21, Math.max(...cells.map(cell => cell.length)) * 9 + 8);
    if (y - rowHeight < 88) { finishTablePage(); startTablePage(); }
    tablePage += line(tableX, y - rowHeight, tableX + tableW, y - rowHeight, border, 0.35);
    cells.forEach((cellLines, columnIndex) => cellLines.forEach((value, lineIndex) => {
      tablePage += text(value, columns[columnIndex], y - 12 - lineIndex * 9, 7.2, columnIndex === 1 ? "F2" : "F1", BLACK);
    }));
    y -= rowHeight;
  }
  finishTablePage();

  const notes = ([
    ["Criterios visuales", Object.entries(input.visualAssessment).filter(([, value]) => value && value !== "Sin evaluar").map(([label, value]) => label + ": " + value).join("; ")],
    ["Conclusiones", input.conclusions.join(" · ")],
    ["Observaciones", input.observations],
    ["Conclusión profesional", input.professionalConclusion],
  ] as Array<[string, string]>).filter(([, value]) => Boolean(value?.trim()));
  if (notes.length) {
    let page = drawFrame("Notas y conclusiones", pages.length + 1, generatedAt);
    let noteY = 704;
    page += text(input.title, 48, noteY, 10, "F2", primary); noteY -= 28;
    for (const [label, value] of notes) {
      const lines = wrapWords(value, 112), needed = 16 + lines.length * 10;
      if (noteY - needed < 76) {
        addPage(page, sharedResources); page = drawFrame("Notas y conclusiones", pages.length + 1, generatedAt); noteY = 704;
      }
      page += text(label.toUpperCase(), 48, noteY, 8, "F2", plum); noteY -= 14;
      for (const lineValue of lines) { page += text(lineValue, 48, noteY, 7.4, "F1", BLACK); noteY -= 10; }
      noteY -= 10;
    }
    addPage(page, sharedResources);
  }

  const pdfFonts: Record<string, [string, string]> = {
    helvetica: ["/Helvetica", "/Helvetica-Bold"], helveticaOblique: ["/Helvetica-Oblique", "/Helvetica-BoldOblique"],
    times: ["/Times-Roman", "/Times-Bold"], timesItalic: ["/Times-Italic", "/Times-BoldItalic"],
    courier: ["/Courier", "/Courier-Bold"], courierOblique: ["/Courier-Oblique", "/Courier-BoldOblique"],
    helveticaBold: ["/Helvetica-Bold", "/Helvetica-Bold"], timesBold: ["/Times-Bold", "/Times-Bold"],
    courierBold: ["/Courier-Bold", "/Courier-Bold"], helveticaBoldOblique: ["/Helvetica-BoldOblique", "/Helvetica-BoldOblique"],
  };
  const selectedFonts = pdfFonts[input.pdfTypeface ?? "helvetica"] ?? pdfFonts.helvetica;
  const pageCount = pages.length;
  const pageObjectBase = 5 + photoAssets.length + reportAssets.length;
  const kids = Array.from({ length: pageCount }, (_, index) => (pageObjectBase + index * 2) + " 0 R").join(" ");
  const objects: Uint8Array[] = [
    ascii("1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n"),
    ascii("2 0 obj\n<< /Type /Pages /Kids [" + kids + "] /Count " + pageCount + " >>\nendobj\n"),
    ascii("3 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont " + selectedFonts[0] + " /Encoding /WinAnsiEncoding >>\nendobj\n"),
    ascii("4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont " + selectedFonts[1] + " /Encoding /WinAnsiEncoding >>\nendobj\n"),
  ];
  for (const asset of photoAssets) objects.push(concatBytes([
    ascii(asset.objectId + " 0 obj\n<< /Type /XObject /Subtype /Image /Width " + asset.width + " /Height " + asset.height + " /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length " + asset.bytes.length + " >>\nstream\n"),
    asset.bytes, ascii("\nendstream\nendobj\n"),
  ]));
  for (const asset of reportAssets) objects.push(concatBytes([
    ascii(asset.objectId + " 0 obj\n<< /Type /XObject /Subtype /Image /Width " + asset.width + " /Height " + asset.height + " /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length " + asset.bytes.length + " >>\nstream\n"),
    asset.bytes, ascii("\nendstream\nendobj\n"),
  ]));
  pages.forEach((content, index) => {
    const pageId = pageObjectBase + index * 2, contentId = pageId + 1;
    objects.push(ascii(pageId + " 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.28 841.89] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> /XObject << " + resources[index] + " >> >> /Contents " + contentId + " 0 R >>\nendobj\n"));
    const bytes = ascii(content);
    objects.push(concatBytes([ascii(contentId + " 0 obj\n<< /Length " + bytes.length + " >>\nstream\n"), bytes, ascii("\nendstream\nendobj\n")]));
  });
  const chunks: Uint8Array[] = [ascii("%PDF-1.4\n")], offsets: number[] = [0];
  let byteOffset = chunks[0].length;
  objects.forEach(objectBytes => { offsets.push(byteOffset); chunks.push(objectBytes); byteOffset += objectBytes.length; });
  const xrefOffset = byteOffset;
  let xref = "xref\n0 " + (objects.length + 1) + "\n0000000000 65535 f \n";
  for (let index = 1; index < offsets.length; index += 1) xref += offsets[index].toString().padStart(10, "0") + " 00000 n \n";
  xref += "trailer\n<< /Size " + (objects.length + 1) + " /Root 1 0 R >>\nstartxref\n" + xrefOffset + "\n%%EOF";
  chunks.push(ascii(xref));
  return concatBytes(chunks);
}

export function buildPhotoReportPdf(input: PhotoReportInput): Uint8Array {
  return createPdf(input);
}
