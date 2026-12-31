import React, { useState } from "react";

type Props = { onClose: () => void };

const PRIVACY_URL = "https://yomismtz.github.io/Yom_Dental_Analisis_Dentales_VERCEL/legal/aviso-de-privacidad.html";
const TERMS_URL = "https://yomismtz.github.io/Yom_Dental_Analisis_Dentales_VERCEL/legal/terminos-de-uso.html";

export default function PolicyTerms({ onClose }: Props) {
  const [copied, setCopied] = useState<"privacy" | "terms" | "">("");

  async function copyUrl(kind: "privacy" | "terms", url: string) {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(kind);
    } catch {
      setCopied("");
    }
  }

  return (
    <div className="yd-guide-backdrop" role="presentation" onMouseDown={event => { if (event.target === event.currentTarget) onClose(); }}>
      <section className="yd-guide-dialog yd-policy-dialog" role="dialog" aria-modal="true" aria-labelledby="yd-policy-title">
        <div className="yd-guide-heading">
          <div>
            <p className="eyebrow">YOM DENTAL · INFORMACIÓN LEGAL</p>
            <h2 id="yd-policy-title">Documentos legales</h2>
            <p>Consulta cada documento en su propia página o copia su enlace para Google Play Console.</p>
          </div>
          <button type="button" className="secondary" onClick={onClose} aria-label="Cerrar documentos legales">Cerrar</button>
        </div>
        <div className="yd-guide-content">
          <div className="yd-guide-intro">
            Selecciona únicamente el documento que deseas consultar. Los enlaces son independientes y pueden registrarse por separado en Google Play.
          </div>
          <section aria-labelledby="yd-privacy-link-title">
            <h3 id="yd-privacy-link-title">1. Política de privacidad</h3>
            <p>Abre el aviso de privacidad en una página independiente.</p>
            <p><a href={PRIVACY_URL} target="_blank" rel="noopener noreferrer">Abrir política de privacidad</a></p>
            <p><code>{PRIVACY_URL}</code></p>
            <button type="button" className="secondary" onClick={() => void copyUrl("privacy", PRIVACY_URL)}>
              {copied === "privacy" ? "Enlace de privacidad copiado" : "Copiar enlace de privacidad"}
            </button>
          </section>
          <section aria-labelledby="yd-terms-link-title">
            <h3 id="yd-terms-link-title">2. Términos y condiciones de uso</h3>
            <p>Abre los términos de uso en una página independiente.</p>
            <p><a href={TERMS_URL} target="_blank" rel="noopener noreferrer">Abrir términos de uso</a></p>
            <p><code>{TERMS_URL}</code></p>
            <button type="button" className="secondary" onClick={() => void copyUrl("terms", TERMS_URL)}>
              {copied === "terms" ? "Enlace de términos copiado" : "Copiar enlace de términos"}
            </button>
          </section>
          <div className="yd-guide-caution">
            Antes de enviar la aplicación a Google Play, completa la identidad y domicilio legal de la persona responsable y revisa el contenido del aviso de privacidad. Los enlaces públicos no sustituyen esa revisión.
          </div>
        </div>
      </section>
    </div>
  );
}
