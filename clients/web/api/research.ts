type RequestLike = { method?: string; query?: Record<string, string | string[] | undefined> };
type ResponseLike = { status: (code: number) => ResponseLike; json: (value: unknown) => void; setHeader: (name: string, value: string) => void };

function text(value: unknown): string {
  return Array.isArray(value) ? String(value[0] ?? "") : String(value ?? "");
}

export default async function handler(req: RequestLike, res: ResponseLike) {
  res.setHeader("Cache-Control", "public, s-maxage=1800, stale-while-revalidate=3600");
  res.setHeader("X-Content-Type-Options", "nosniff");
  if (req.method !== "GET") return res.status(405).json({ error: "Método no permitido." });
  const query = text(req.query?.q).trim().slice(0, 180);
  if (query.length < 3) return res.status(400).json({ error: "Escribe un tema de al menos 3 caracteres." });

  const results: Array<{ title: string; authors: string; journal: string; year: string; doi: string; url: string; source: string; citations?: number }> = [];
  const errors: string[] = [];
  try {
    const url = new URL("https://api.crossref.org/works");
    url.searchParams.set("query.bibliographic", query);
    url.searchParams.set("rows", "8");
    url.searchParams.set("select", "DOI,title,author,published-print,published-online,container-title,type,URL,is-referenced-by-count");
    const response = await fetch(url, { headers: { "User-Agent": "AVIS-Dental-Research/1.0 (educational literature discovery)" } });
    if (!response.ok) throw new Error("Crossref no disponible");
    const data = await response.json() as { message?: { items?: Array<Record<string, any>> } };
    for (const item of data.message?.items || []) {
      const date = item["published-print"]?.["date-parts"]?.[0] || item["published-online"]?.["date-parts"]?.[0] || [];
      const doi = String(item.DOI || "");
      results.push({
        title: String(item.title?.[0] || "Título no disponible"),
        authors: (item.author || []).slice(0, 5).map((a: any) => [a.given, a.family].filter(Boolean).join(" ")).filter(Boolean).join(", ") || "Autores no disponibles",
        journal: String(item["container-title"]?.[0] || "Revista no disponible"),
        year: String(date[0] || "s. f."),
        doi,
        url: doi ? "https://doi.org/" + doi : String(item.URL || ""),
        source: "Crossref",
        citations: Number.isFinite(item["is-referenced-by-count"]) ? item["is-referenced-by-count"] : undefined
      });
    }
  } catch { errors.push("Crossref no respondió."); }

  try {
    const searchUrl = new URL("https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi");
    searchUrl.searchParams.set("db", "pubmed");
    searchUrl.searchParams.set("term", query);
    searchUrl.searchParams.set("retmax", "6");
    searchUrl.searchParams.set("retmode", "json");
    const searchResponse = await fetch(searchUrl);
    if (!searchResponse.ok) throw new Error("PubMed no disponible");
    const searchData = await searchResponse.json() as { esearchresult?: { idlist?: string[] } };
    const ids = searchData.esearchresult?.idlist || [];
    if (ids.length) {
      const summaryUrl = new URL("https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi");
      summaryUrl.searchParams.set("db", "pubmed");
      summaryUrl.searchParams.set("id", ids.join(","));
      summaryUrl.searchParams.set("retmode", "json");
      const summaryResponse = await fetch(summaryUrl);
      if (!summaryResponse.ok) throw new Error("No se pudieron leer los registros de PubMed");
      const summary = await summaryResponse.json() as { result?: Record<string, any> };
      for (const id of ids) {
        const item = summary.result?.[id];
        if (!item) continue;
        const doi = (item.articleids || []).find((a: any) => a.idtype === "doi")?.value || "";
        results.push({
          title: String(item.title || "Título no disponible").replace(/<[^>]+>/g, ""),
          authors: (item.authors || []).slice(0, 5).map((a: any) => a.name).join(", ") || "Autores no disponibles",
          journal: String(item.fulljournalname || item.source || "Revista no disponible"),
          year: String(item.pubdate || "").match(/\\d{4}/)?.[0] || "s. f.",
          doi,
          url: "https://pubmed.ncbi.nlm.nih.gov/" + id + "/",
          source: "PubMed"
        });
      }
    }
  } catch { errors.push("PubMed no respondió."); }

  const seen = new Set<string>();
  const unique = results.filter((item) => {
    const key = item.doi.toLowerCase() || item.title.toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  }).slice(0, 12);
  if (!unique.length) return res.status(502).json({ error: errors.join(" ") || "No se encontraron registros para esa búsqueda.", articles: [] });
  return res.status(200).json({ query, articles: unique, notice: "Registros bibliográficos recuperados de Crossref y PubMed. Verifica los detalles en la fuente original; la indexación no garantiza acceso al texto completo." });
}
