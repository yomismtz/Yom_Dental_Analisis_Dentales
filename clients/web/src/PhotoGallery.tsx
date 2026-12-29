import React, { useEffect, useRef, useState } from "react";
import ImageIntake from "./ImageIntake";
import "./photo-gallery.css";

type GalleryView = { key: string; label: string };
type GalleryImage = { url: string; name: string; width: number; height: number; editedUrl?: string };
type Props = {
  views: GalleryView[];
  images: Partial<Record<string, GalleryImage>>;
  onUpload: (key: string, event: React.ChangeEvent<HTMLInputElement>) => void;
  onSaveEdit: (key: string, dataUrl: string) => void;
};

function canvasWidth(canvas: HTMLCanvasElement) { return canvas.width; }
function canvasHeight(canvas: HTMLCanvasElement) { return canvas.height; }

function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("No fue posible abrir la fotografía."));
    image.src = url;
  });
}

export default function PhotoGallery({ views, images, onUpload, onSaveEdit }: Props) {
  const [activeKey, setActiveKey] = useState("");
  const [tolerance, setTolerance] = useState(42);
  const [brushSize, setBrushSize] = useState(28);
  const [brushMode, setBrushMode] = useState<"erase" | "restore">("erase");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const originalCanvas = useRef<HTMLCanvasElement>(null);
  const editedCanvas = useRef<HTMLCanvasElement>(null);
  const sourceImage = useRef<HTMLImageElement | null>(null);
  const drawing = useRef(false);

  const activeView = views.find(view => view.key === activeKey);
  const activeImage = activeKey ? images[activeKey] : undefined;

  useEffect(() => {
    let cancelled = false;
    if (!activeImage || !originalCanvas.current || !editedCanvas.current) return;
    setError("");
    void (async () => {
      try {
        const image = await loadImage(activeImage.url);
        if (cancelled || !originalCanvas.current || !editedCanvas.current) return;
        sourceImage.current = image;
        const scale = Math.min(1, 2400 / Math.max(image.naturalWidth, image.naturalHeight));
        const width = Math.max(1, Math.round(image.naturalWidth * scale));
        const height = Math.max(1, Math.round(image.naturalHeight * scale));
        for (const canvas of [originalCanvas.current, editedCanvas.current]) {
          canvas.width = width;
          canvas.height = height;
        }
        const originalContext = originalCanvas.current.getContext("2d");
        const editedContext = editedCanvas.current.getContext("2d");
        if (!originalContext || !editedContext) throw new Error("No se pudo preparar el editor.");
        originalContext.drawImage(image, 0, 0, width, height);
        if (activeImage.editedUrl) {
          const edited = await loadImage(activeImage.editedUrl);
          if (cancelled) return;
          editedContext.drawImage(edited, 0, 0, canvasWidth(originalCanvas.current), canvasHeight(originalCanvas.current));
        } else editedContext.drawImage(image, 0, 0, canvasWidth(originalCanvas.current), canvasHeight(originalCanvas.current));
      } catch (cause) {
        if (!cancelled) setError(cause instanceof Error ? cause.message : "Error al cargar la imagen.");
      }
    })();
    return () => { cancelled = true; sourceImage.current = null; };
  }, [activeKey, activeImage?.url, activeImage?.editedUrl]);

  async function removeBackground() {
    const image = sourceImage.current, canvas = editedCanvas.current;
    if (!image || !canvas) return;
    setBusy(true); setError("");
    try {
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      if (!ctx) throw new Error("No se pudo procesar la fotografía.");
      const scale = Math.min(1, 2400 / Math.max(image.naturalWidth, image.naturalHeight));
      canvas.width = Math.max(1, Math.round(image.naturalWidth * scale)); canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
      ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
      const frame = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const { data } = frame, width = canvas.width, height = canvas.height;
      const samplePoints = [[0,0],[width-1,0],[0,height-1],[width-1,height-1]];
      const background = [0,1,2].map(channel => samplePoints.reduce((sum,[x,y]) => sum + data[(y*width+x)*4+channel],0) / 4);
      const limit = tolerance * 3;
      const seen = new Uint8Array(width * height);
      const queue = new Int32Array(width * height);
      let head = 0, tail = 0;
      const enqueue = (index: number) => {
        if (seen[index]) return;
        const offset = index * 4;
        const distance = Math.hypot(data[offset]-background[0], data[offset+1]-background[1], data[offset+2]-background[2]);
        if (distance <= limit) { seen[index] = 1; queue[tail++] = index; }
      };
      for (let x=0;x<width;x++) { enqueue(x); enqueue((height-1)*width+x); }
      for (let y=1;y<height-1;y++) { enqueue(y*width); enqueue(y*width+width-1); }
      while (head < tail) {
        const index = queue[head++], x=index%width, y=Math.floor(index/width);
        data[index*4+3] = 0;
        if (x>0) enqueue(index-1);
        if (x<width-1) enqueue(index+1);
        if (y>0) enqueue(index-width);
        if (y<height-1) enqueue(index+width);
      }
      ctx.putImageData(frame,0,0);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "No fue posible eliminar el fondo.");
    } finally { setBusy(false); }
  }

  function pointerPosition(event: React.PointerEvent<HTMLCanvasElement>) {
    const canvas = event.currentTarget, rect = canvas.getBoundingClientRect();
    return { x: (event.clientX-rect.left)*canvas.width/rect.width, y: (event.clientY-rect.top)*canvas.height/rect.height };
  }
  function paint(event: React.PointerEvent<HTMLCanvasElement>) {
    if (!drawing.current) return;
    const canvas=event.currentTarget, ctx=canvas.getContext("2d");
    const image=sourceImage.current;
    if (!ctx || !image) return;
    const {x,y}=pointerPosition(event);
    ctx.save(); ctx.beginPath(); ctx.arc(x,y,brushSize,0,Math.PI*2);
    if (brushMode==="erase") { ctx.globalCompositeOperation="destination-out"; ctx.fill(); }
    else { ctx.clip(); ctx.globalCompositeOperation="source-over"; ctx.drawImage(image,0,0,canvas.width,canvas.height); }
    ctx.restore();
  }
  function startPaint(event: React.PointerEvent<HTMLCanvasElement>) {
    drawing.current=true; event.currentTarget.setPointerCapture(event.pointerId); paint(event);
  }
  function stopPaint() { drawing.current=false; }

  function restoreOriginal() {
    const image=sourceImage.current, canvas=editedCanvas.current, ctx=canvas?.getContext("2d");
    if (image && canvas && ctx) { ctx.clearRect(0,0,canvas.width,canvas.height); ctx.drawImage(image,0,0,canvas.width,canvas.height); }
  }
  function saveEdited() {
    if (!activeKey || !editedCanvas.current) return;
    try { onSaveEdit(activeKey, editedCanvas.current.toDataURL("image/png")); setActiveKey(""); }
    catch { setError("No fue posible guardar la versión editada. Prueba con una fotografía de menor resolución."); }
  }

  return <section className="panel photo-gallery-panel">
    <div className="panel-heading"><div><h2>2. Galería fotográfica</h2><p>Las 11 vistas se administran desde esta página. La fotografía original se conserva; las ediciones se guardan como una copia.</p></div><strong>{Object.keys(images).length}/11</strong></div>
    <div className="photo-gallery-grid">
      {views.map(view => {
        const photo=images[view.key];
        return <article className="photo-gallery-card" key={view.key}>
          <div className="photo-gallery-preview">
            {photo ? <img src={photo.editedUrl || photo.url} alt={view.label}/> : <span>Fotografía pendiente</span>}
          </div>
          <div className="photo-gallery-info"><strong>{view.label}</strong><small>{photo ? photo.name + (photo.editedUrl ? " · Fondo editado" : " · Original") : "Sin fotografía"}</small></div>
          {photo ? <div className="photo-gallery-actions">
            <button type="button" className="secondary" onClick={()=>{setActiveKey(view.key);setTolerance(42);}}>Editar fondo</button>
            <button type="button" className="secondary" onClick={()=>onSaveEdit(view.key,"")}>Restaurar original</button>
          </div> : null}
          <ImageIntake label={view.label} onChange={event=>onUpload(view.key,event)}/>
        </article>;
      })}
    </div>
    <p className="clinical-note">El borrado automático identifica regiones conectadas al borde con color parecido al fondo. Puede dejar restos o borrar zonas anatómicas con tonos similares. Revisa siempre la imagen y corrige manualmente; no uses la imagen procesada como sustituto del original diagnóstico.</p>
    {activeImage && activeView && <div className="image-editor-backdrop" role="dialog" aria-modal="true" aria-label={"Editar fondo: "+activeView.label}>
      <div className="image-editor-dialog photo-background-editor">
        <div className="panel-heading"><div><h2>Edición de fondo · {activeView.label}</h2><p>Original a la izquierda; copia editada a la derecha. Los cambios no modifican el original.</p></div></div>
        <div className="photo-compare-grid">
          <div><strong>Original</strong><canvas ref={originalCanvas}/></div>
          <div><strong>Versión editada</strong><canvas ref={editedCanvas} onPointerDown={startPaint} onPointerMove={paint} onPointerUp={stopPaint} onPointerCancel={stopPaint} onPointerLeave={stopPaint}/></div>
        </div>
        <label className="visual-field"><span>Tolerancia del color de fondo: {tolerance}</span><input type="range" min="8" max="110" value={tolerance} onChange={event=>setTolerance(Number(event.target.value))}/></label>
        <div className="point-actions">
          <button type="button" className="primary" disabled={busy} onClick={removeBackground}>{busy?"Procesando…":"Eliminar fondo automáticamente"}</button>
          <button type="button" className={brushMode==="erase"?"primary":"secondary"} onClick={()=>setBrushMode("erase")}>Pincel: borrar</button>
          <button type="button" className={brushMode==="restore"?"primary":"secondary"} onClick={()=>setBrushMode("restore")}>Pincel: restaurar</button>
          <label className="photo-brush-size">Tamaño <input type="range" min="5" max="100" value={brushSize} onChange={event=>setBrushSize(Number(event.target.value))}/></label>
          <button type="button" className="secondary" onClick={restoreOriginal}>Restaurar imagen completa</button>
        </div>
        <p className="clinical-note">Pinta sobre la imagen editada: «borrar» hace transparente la zona; «restaurar» recupera esa zona desde la fotografía original. El resultado se exporta con transparencia en PNG.</p>
        {error && <p className="error-text" role="alert">{error}</p>}
        <div className="point-actions"><button type="button" className="primary" onClick={saveEdited}>Guardar copia editada</button><button type="button" className="secondary" onClick={()=>setActiveKey("")}>Cerrar sin guardar</button></div>
      </div>
    </div>}
    {error && !activeImage && <p className="error-text" role="alert">{error}</p>}
  </section>;
}
