import React, { useEffect, useRef, useState } from "react";
import type { AvisPalette } from "./themePalettes";

type Article = { title: string; authors: string; journal: string; year: string; doi: string; url: string; source: string; citations?: number };
type Message = { role: "user" | "assistant"; content: string };

export default function BirdAssistant({ palette, context }: { palette: AvisPalette; context: Record<string, unknown> }) {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<"chat" | "research">("chat");
  const [messages, setMessages] = useState<Message[]>([{ role: "assistant", content: "Hola. Soy el asistente de AVIS. Puedo orientarte sobre los módulos, puntos anatómicos, colocación y conceptos odontológicos. También puedo ayudarte a localizar artículos científicos verificables." }]);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [query, setQuery] = useState("");
  const [articles, setArticles] = useState<Article[]>([]);
  const [researchNotice, setResearchNotice] = useState("");
  const [error, setError] = useState("");
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => { if (open) endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" }); }, [messages, open, articles]);

  async function sendMessage(value = draft) {
    const question = value.trim();
    if (!question || busy) return;
    const next = [...messages, { role: "user" as const, content: question }];
    setMessages(next);
    setDraft("");
    setError("");
    setBusy(true);
    try {
      const response = await fetch("/api/assistant", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: next.slice(-10), context })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "No se pudo responder.");
      setMessages((current) => [...current, { role: "assistant", content: data.answer }]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo conectar.");
    } finally { setBusy(false); }
  }

  async function searchArticles(event?: React.FormEvent) {
    event?.preventDefault();
    const term = query.trim();
    if (term.length < 3 || busy) return;
    setBusy(true); setError(""); setArticles([]); setResearchNotice("");
    try {
      const response = await fetch("/api/research?q=" + encodeURIComponent(term));
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "No se pudo buscar bibliografía.");
      setArticles(data.articles || []);
      setResearchNotice(data.notice || "");
    } catch (err) { setError(err instanceof Error ? err.message : "Error al buscar artículos."); }
    finally { setBusy(false); }
  }

  return (
    <div className="bird-assistant-root">
      {open && <section className="bird-assistant-panel" aria-label="Asistente de AVIS">
        <header className="bird-assistant-header">
          <img src={palette.birdImage} alt="" />
          <div><strong>Asistente AVIS</strong><small>Orientación odontológica e investigación</small></div>
          <button type="button" className="bird-assistant-close" onClick={() => setOpen(false)} aria-label="Cerrar asistente">×</button>
        </header>
        <nav className="bird-assistant-tabs">
          <button type="button" className={tab === "chat" ? "active" : ""} onClick={() => { setTab("chat"); setError(""); }}>Preguntar</button>
          <button type="button" className={tab === "research" ? "active" : ""} onClick={() => { setTab("research"); setError(""); }}>Artículos científicos</button>
        </nav>
        {tab === "chat" ? <>
          <div className="bird-assistant-messages" aria-live="polite">
            {messages.map((message, index) => <div key={index} className={"bird-message " + message.role}><span>{message.role === "assistant" ? "AVIS" : "Tú"}</span><p>{message.content}</p></div>)}
            {busy && <div className="bird-message assistant"><span>AVIS</span><p>Estoy preparando la respuesta…</p></div>}
            <div ref={endRef} />
          </div>
          <div className="bird-suggestions">
            {["¿Qué significan los puntos anatómicos?", "¿Cómo debo colocar correctamente un punto?", "¿Qué puedo hacer en este módulo?"].map((item) => <button key={item} type="button" onClick={() => sendMessage(item)} disabled={busy}>{item}</button>)}
          </div>
          <form className="bird-assistant-compose" onSubmit={(event) => { event.preventDefault(); void sendMessage(); }}>
            <textarea value={draft} onChange={(event) => setDraft(event.target.value)} placeholder="Escribe tu pregunta…" rows={2} maxLength={1800} />
            <button className="primary" type="submit" disabled={busy || !draft.trim()}>Enviar</button>
          </form>
        </> : <>
          <form className="bird-research-form" onSubmit={searchArticles}>
            <label htmlFor="bird-research-query">Tema, punto anatómico o método</label>
            <input id="bird-research-query" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Ej. cefalometría de Steiner…" maxLength={180} />
            <button className="primary" type="submit" disabled={busy || query.trim().length < 3}>Buscar en PubMed y Crossref</button>
          </form>
          <div className="bird-articles">
            {busy && <p>Buscando registros científicos…</p>}
            {!busy && !articles.length && <p className="bird-research-empty">Busca por tema para localizar artículos, DOI y enlaces a las bases bibliográficas.</p>}
            {articles.map((article, index) => <article key={article.doi || article.url || index}>
              <strong>{article.title}</strong>
              <p>{article.authors}</p><small>{article.journal} · {article.year} · {article.source}</small>
              {article.doi && <small>DOI: {article.doi}</small>}
              <a href={article.url} target="_blank" rel="noreferrer">Consultar registro original ↗</a>
              {article.citations !== undefined && <small>Citas registradas en Crossref: {article.citations}</small>}
            </article>)}
            {researchNotice && <p className="bird-research-notice">{researchNotice}</p>}
          </div>
        </>}
        {error && <p className="bird-assistant-error" role="alert">{error}</p>}
        <p className="bird-assistant-disclaimer">Herramienta educativa y de búsqueda bibliográfica. Verifica los artículos originales; no sustituye el juicio clínico. No compartas datos identificables de pacientes.</p>
      </section>}
      <button type="button" className={"bird-assistant-launcher" + (open ? " is-open" : "")} onClick={() => setOpen((value) => !value)} aria-label={open ? "Cerrar asistente AVIS" : "Abrir asistente AVIS"} aria-expanded={open}>
        <img src={palette.birdImage} alt="" /><span>{open ? "×" : "Pregúntale al ave"}</span>
      </button>
    </div>
  );
}
