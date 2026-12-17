type RequestLike = { method?: string; body?: unknown };
type ResponseLike = { status: (code: number) => ResponseLike; json: (value: unknown) => void; setHeader: (name: string, value: string) => void };

const SYSTEM_PROMPT = `Eres el asistente educativo de AVIS, una plataforma de análisis odontológico. Responde en español claro, preciso y didáctico.
Funciones: explicar el uso de módulos y secciones de AVIS; explicar puntos anatómicos y orientar sobre su identificación y colocación; aclarar qué significan las mediciones; apoyar investigación odontológica.
Reglas: usa el contexto de módulo que recibes, pero no afirmes que has visto imágenes o datos que no recibiste. No inventes definiciones, referencias anatómicas, valores normales, artículos, DOI ni resultados. Si una pregunta requiere una referencia específica no incluida en el contexto, indícalo y sugiere buscar bibliografía verificable. Distingue orientación educativa de diagnóstico o indicación clínica. No sustituyas el criterio profesional. No afirmes que los resultados de AVIS están clínicamente validados. No solicites nombres, identificadores ni datos personales de pacientes. Las fotografías, mediciones e información clínica no se deben enviar: solo recibes preguntas y el contexto funcional mínimo del módulo. Cuando te pidan artículos, explica que pueden usar la pestaña Investigación para consultar Crossref y PubMed y verificar los registros originales.`;

export default async function handler(req: RequestLike, res: ResponseLike) {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");
  if (req.method !== "POST") return res.status(405).json({ error: "Método no permitido." });
  const key = process.env.OPENAI_API_KEY;
  if (!key) return res.status(503).json({ error: "El asistente conversacional aún no está conectado. Falta configurar OPENAI_API_KEY en el entorno Preview de AVIS." });

  const body = (req.body && typeof req.body === "object" ? req.body : {}) as {
    messages?: Array<{ role?: string; content?: string }>;
    context?: Record<string, unknown>;
  };
  const messages = Array.isArray(body.messages) ? body.messages.slice(-10) : [];
  const safeMessages = messages
    .filter((m) => (m.role === "user" || m.role === "assistant") && typeof m.content === "string")
    .map((m) => ({ role: m.role as "user" | "assistant", content: m.content!.slice(0, 1800) }));
  if (!safeMessages.length || safeMessages[safeMessages.length - 1].role !== "user") {
    return res.status(400).json({ error: "Escribe una pregunta para continuar." });
  }
  const context = body.context && typeof body.context === "object" ? JSON.stringify(body.context).slice(0, 1800) : "{}";
  try {
    const upstream = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || "gpt-4.1-mini",
        instructions: SYSTEM_PROMPT + "\\n\\nContexto funcional actual de AVIS (no contiene imágenes ni datos de paciente): " + context,
        input: safeMessages.map((m) => ({ role: m.role, content: [{ type: "input_text", text: m.content }] })),
        max_output_tokens: 700,
        store: false
      })
    });
    const data = await upstream.json() as { output_text?: string; error?: { message?: string }; output?: Array<{ content?: Array<{ type?: string; text?: string }> }> };
    if (!upstream.ok) return res.status(upstream.status === 401 ? 503 : 502).json({ error: data.error?.message || "No se pudo obtener respuesta del servicio de IA." });
    const answer = data.output_text || data.output?.flatMap((item) => item.content || []).find((part) => part.type === "output_text")?.text;
    if (!answer) return res.status(502).json({ error: "El servicio no devolvió una respuesta legible." });
    return res.status(200).json({ answer });
  } catch {
    return res.status(502).json({ error: "No se pudo conectar con el servicio de IA. Inténtalo de nuevo." });
  }
}
