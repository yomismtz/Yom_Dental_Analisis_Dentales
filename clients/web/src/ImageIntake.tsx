import React, { useEffect, useRef, useState } from "react";

type Props = { onChange: (event: React.ChangeEvent<HTMLInputElement>) => void; label: string };
type Adjustments = { zoom: number; x: number; y: number; contrast: number; saturation: number; sharpness: number };

const initial: Adjustments = { zoom: 1, x: 0, y: 0, contrast: 100, saturation: 100, sharpness: 0 };

export default function ImageIntake({ onChange, label }: Props) {
  const cameraInput = useRef<HTMLInputElement>(null);
  const galleryInput = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const previewCanvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [cameraError, setCameraError] = useState("");
  const [pending, setPending] = useState<File | null>(null);
  const [sourceUrl, setSourceUrl] = useState("");
  const [rotation, setRotation] = useState(0);
  const [adjust, setAdjust] = useState<Adjustments>(initial);
  const [processing, setProcessing] = useState(false);

  function stopCamera() {
    streamRef.current?.getTracks().forEach(track => track.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    setCameraOpen(false);
  }
  useEffect(() => () => {
    streamRef.current?.getTracks().forEach(track => track.stop());
    if (sourceUrl) URL.revokeObjectURL(sourceUrl);
  }, [sourceUrl]);

  async function openCamera() {
    setCameraError("");
    if (!navigator.mediaDevices?.getUserMedia) {
      cameraInput.current?.click();
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: "environment" } }, audio: false });
      streamRef.current = stream;
      setCameraOpen(true);
      requestAnimationFrame(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          void videoRef.current.play().catch(() => setCameraError("No se pudo iniciar la vista previa. Revisa el permiso de cámara."));
        }
      });
    } catch {
      setCameraError("No se pudo acceder a la cámara. Revisa los permisos o selecciona una imagen de la galería.");
      cameraInput.current?.click();
    }
  }

  function openEditor(file: File) {
    if (!file.type.startsWith("image/")) return;
    if (sourceUrl) URL.revokeObjectURL(sourceUrl);
    setPending(file);
    setSourceUrl(URL.createObjectURL(file));
    setRotation(0);
    setAdjust(initial);
  }

  function captureCamera() {
    const video = videoRef.current;
    if (!video || !video.videoWidth || !video.videoHeight) return;
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(video, 0, 0);
    canvas.toBlob(blob => {
      if (!blob) { setCameraError("No fue posible capturar la fotografía."); return; }
      stopCamera();
      openEditor(new File([blob], `YomDental_${Date.now()}.jpg`, { type: "image/jpeg" }));
    }, "image/jpeg", 0.96);
  }

  useEffect(() => {
    if (!sourceUrl) return;
    let cancelled = false;
    const image = new Image();
    image.onload = () => {
      if (cancelled || !previewCanvasRef.current) return;
      const quarterTurn = Math.abs(rotation % 180) === 90;
      const rotatedWidth = quarterTurn ? image.naturalHeight : image.naturalWidth;
      const rotatedHeight = quarterTurn ? image.naturalWidth : image.naturalHeight;
      const scale = Math.min(1, 3000 / Math.max(rotatedWidth, rotatedHeight));
      const width = Math.max(1, Math.round(rotatedWidth * scale));
      const height = Math.max(1, Math.round(rotatedHeight * scale));
      const base = document.createElement("canvas");
      base.width = width; base.height = height;
      const baseContext = base.getContext("2d");
      if (!baseContext) return;
      baseContext.translate(width / 2, height / 2);
      baseContext.rotate(rotation * Math.PI / 180);
      baseContext.drawImage(image, -image.naturalWidth * scale / 2, -image.naturalHeight * scale / 2, image.naturalWidth * scale, image.naturalHeight * scale);
      const cropWidth = width / adjust.zoom;
      const cropHeight = height / adjust.zoom;
      const maxX = Math.max(0, (width - cropWidth) / 2);
      const maxY = Math.max(0, (height - cropHeight) / 2);
      const sx = Math.max(0, Math.min(width - cropWidth, (width - cropWidth) / 2 + adjust.x / 100 * maxX));
      const sy = Math.max(0, Math.min(height - cropHeight, (height - cropHeight) / 2 + adjust.y / 100 * maxY));
      const canvas = previewCanvasRef.current;
      canvas.width = Math.max(1, Math.round(cropWidth));
      canvas.height = Math.max(1, Math.round(cropHeight));
      const context = canvas.getContext("2d");
      if (!context) return;
      context.filter = `contrast(${adjust.contrast}%) saturate(${adjust.saturation}%)`;
      context.drawImage(base, sx, sy, cropWidth, cropHeight, 0, 0, canvas.width, canvas.height);
    };
    image.src = sourceUrl;
    return () => { cancelled = true; };
  }, [sourceUrl, rotation, adjust]);

  async function applyAndUpload() {
    if (!sourceUrl || !pending) return;
    setProcessing(true);
    try {
      const image = new Image();
      image.src = sourceUrl;
      await new Promise<void>((resolve, reject) => { image.onload = () => resolve(); image.onerror = () => reject(new Error("No se pudo leer la imagen.")); });
      const quarterTurn = Math.abs(rotation % 180) === 90;
      const rotatedWidth = quarterTurn ? image.naturalHeight : image.naturalWidth;
      const rotatedHeight = quarterTurn ? image.naturalWidth : image.naturalHeight;
      const scale = Math.min(1, 3000 / Math.max(rotatedWidth, rotatedHeight));
      const width = Math.max(1, Math.round(rotatedWidth * scale));
      const height = Math.max(1, Math.round(rotatedHeight * scale));
      const base = document.createElement("canvas");
      base.width = width; base.height = height;
      const bctx = base.getContext("2d", { willReadFrequently: true });
      if (!bctx) throw new Error("No se pudo preparar el editor de imagen.");
      bctx.translate(width / 2, height / 2);
      bctx.rotate(rotation * Math.PI / 180);
      bctx.drawImage(image, -image.naturalWidth * scale / 2, -image.naturalHeight * scale / 2, image.naturalWidth * scale, image.naturalHeight * scale);

      const cropWidth = width / adjust.zoom;
      const cropHeight = height / adjust.zoom;
      const maxX = Math.max(0, (width - cropWidth) / 2);
      const maxY = Math.max(0, (height - cropHeight) / 2);
      const sx = Math.max(0, Math.min(width - cropWidth, (width - cropWidth) / 2 + adjust.x / 100 * maxX));
      const sy = Math.max(0, Math.min(height - cropHeight, (height - cropHeight) / 2 + adjust.y / 100 * maxY));
      const output = document.createElement("canvas");
      output.width = Math.max(1, Math.round(cropWidth));
      output.height = Math.max(1, Math.round(cropHeight));
      const ctx = output.getContext("2d", { willReadFrequently: true });
      if (!ctx) throw new Error("No se pudo generar la imagen ajustada.");
      ctx.filter = `contrast(${adjust.contrast}%) saturate(${adjust.saturation}%)`;
      ctx.drawImage(base, sx, sy, cropWidth, cropHeight, 0, 0, output.width, output.height);
      if (adjust.sharpness > 0) {
        const original = ctx.getImageData(0, 0, output.width, output.height);
        const blurCanvas = document.createElement("canvas");
        blurCanvas.width = output.width; blurCanvas.height = output.height;
        const blurCtx = blurCanvas.getContext("2d", { willReadFrequently: true });
        if (blurCtx) {
          blurCtx.filter = "blur(1px)";
          blurCtx.drawImage(output, 0, 0);
          const blurred = blurCtx.getImageData(0, 0, output.width, output.height);
          const amount = adjust.sharpness / 100;
          for (let i = 0; i < original.data.length; i += 4) {
            for (let c = 0; c < 3; c++) {
              original.data[i + c] = Math.max(0, Math.min(255, original.data[i + c] + amount * (original.data[i + c] - blurred.data[i + c])));
            }
          }
          ctx.putImageData(original, 0, 0);
        }
      }
      const mime = pending.type === "image/png" ? "image/png" : "image/jpeg";
      const blob = await new Promise<Blob>((resolve, reject) => output.toBlob(value => value ? resolve(value) : reject(new Error("No se pudo guardar la imagen.")), mime, 0.96));
      const edited = new File([blob], pending.name.replace(/\.[^.]+$/, "") + "_editada." + (mime === "image/png" ? "png" : "jpg"), { type: mime });
      const input = { files: [edited], value: "" };
      onChange({ target: input, currentTarget: input } as unknown as React.ChangeEvent<HTMLInputElement>);
      closeEditor();
    } catch (error) {
      setCameraError(error instanceof Error ? error.message : "No fue posible procesar la imagen.");
    } finally {
      setProcessing(false);
    }
  }

  function closeEditor() {
    if (sourceUrl) URL.revokeObjectURL(sourceUrl);
    setSourceUrl(""); setPending(null); setAdjust(initial); setRotation(0); setCameraError("");
  }

  return <>
    <div className="image-intake-actions">
      <button type="button" className="primary" aria-label={`Tomar fotografía para ${label}`} onClick={openCamera}>📷 Tomar fotografía</button>
      <button type="button" className="secondary" aria-label={`Elegir imagen para ${label}`} onClick={() => galleryInput.current?.click()}>▧ Elegir de galería</button>
      <input ref={cameraInput} type="file" accept="image/*" capture="environment" hidden onChange={e => { const f=e.target.files?.[0]; if(f)openEditor(f); e.currentTarget.value=""; }} />
      <input ref={galleryInput} type="file" accept="image/*" hidden onChange={e => { const f=e.target.files?.[0]; if(f)openEditor(f); e.currentTarget.value=""; }} />
    </div>
    {cameraError && !sourceUrl && <p className="error-text" role="alert">{cameraError}</p>}
    {cameraOpen && <div role="dialog" aria-modal="true" aria-label="Cámara" className="image-editor-backdrop">
      <div className="image-editor-dialog">
        <h2>Tomar fotografía</h2>
        <video ref={videoRef} autoPlay playsInline muted style={{width:"100%",maxHeight:420,background:"#111",borderRadius:12}} />
        {cameraError && <p className="error-text">{cameraError}</p>}
        <div className="point-actions"><button type="button" className="primary" onClick={captureCamera}>Capturar</button><button type="button" className="secondary" onClick={stopCamera}>Cancelar</button></div>
      </div>
    </div>}
    {sourceUrl && <div role="dialog" aria-modal="true" aria-label="Editar fotografía" className="image-editor-backdrop">
      <div className="image-editor-dialog">
        <div className="panel-heading"><div><h2>Editar imagen antes de subir</h2><p>{pending?.name} · los cambios se aplican a una copia.</p></div></div>
        <div style={{overflow:"hidden",width:"100%",background:"#171923",borderRadius:12,display:"flex",alignItems:"center",justifyContent:"center"}}>
          <canvas ref={previewCanvasRef} role="img" aria-label="Vista previa del recorte y los ajustes que se guardarán" style={{display:"block",width:"100%",maxHeight:420,objectFit:"contain",background:"#171923"}} />
        </div>
        <div className="point-actions">
          <button type="button" className="secondary" onClick={() => setRotation(v => (v + 270) % 360)}>↶ Girar -90°</button>
          <button type="button" className="secondary" onClick={() => setRotation(v => (v + 90) % 360)}>↷ Girar +90°</button>
          <button type="button" className="secondary" onClick={() => {setRotation(0);setAdjust(initial);}}>Restablecer</button>
        </div>
        <div className="image-editor-controls">
          {([
            ["Recorte / zoom","zoom",1,3,.05],
            ["Desplazar recorte horizontal","x",-100,100,1],
            ["Desplazar recorte vertical","y",-100,100,1],
            ["Contraste","contrast",50,180,1],
            ["Saturación","saturation",0,200,1],
            ["Nitidez","sharpness",0,100,1],
          ] as const).map(([title,key,min,max,step]) => <label key={key} className="visual-field"><span>{title}: {adjust[key]}{key==="zoom"?"×":key==="contrast"||key==="saturation"?"%":""}</span><input type="range" min={min} max={max} step={step} value={adjust[key]} onChange={e=>setAdjust(v=>({...v,[key]:Number(e.target.value)}))}/></label>)}
        </div>
        <p className="clinical-note">El recorte y los ajustes se guardan en una copia. Para conservar la apariencia diagnóstica original, evita exagerar nitidez, contraste o saturación.</p>
        {cameraError && <p className="error-text" role="alert">{cameraError}</p>}
        <div className="point-actions"><button type="button" className="primary" disabled={processing} onClick={applyAndUpload}>{processing?"Procesando…":"Aplicar ajustes y subir"}</button><button type="button" className="secondary" disabled={processing} onClick={closeEditor}>Cancelar</button></div>
      </div>
    </div>}
  </>;
}
