/**
 * Worker do Espaço Vital ZethA.
 * Os arquivos estáticos (dist/) são servidos direto pelo Workers Static Assets.
 * O Worker só roda primeiro para as URLs do site antigo em PHP (ver run_worker_first
 * em wrangler.jsonc) e as redireciona (301) para as novas URLs, preservando o SEO.
 */
import { telefoneBrasileiro, temLink } from "./antispam.ts";
import { SERVICOS, PROFISSIONAIS, ARTIGOS, PRODUTOS } from "../content/data.ts";

interface Env {
  ASSETS: Fetcher;
  LEAD_WEBHOOK_URL?: string;
}

type Section = { param: string; base: string; items: { slug: string; legacyKey: string }[] };

const LEGACY: Record<string, Section> = {
  "/servico.php": { param: "servico", base: "/servicos/", items: SERVICOS },
  "/profissional.php": { param: "profissional", base: "/profissionais/", items: PROFISSIONAIS },
  "/artigo.php": { param: "artigo", base: "/artigos/", items: ARTIGOS },
  "/produto.php": { param: "produto", base: "/produtos/", items: PRODUTOS },
};

const slugify = (s: string) =>
  s.normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/[^a-zA-Z0-9]+/g, "-").replace(/^-+|-+$/g, "").toLowerCase();

export function legacyRedirect(url: URL): string | null {
  const path = url.pathname.toLowerCase();
  if (path === "/index.php" || path === "/index.html") return "/";
  const section = LEGACY[path];
  if (!section) return null;
  const key = url.searchParams.get(section.param);
  if (!key) return section.base;
  const hit =
    section.items.find((i) => i.legacyKey === key) ??
    section.items.find((i) => i.slug === slugify(key));
  return hit ? `${section.base}${hit.slug}/` : section.base;
}

const UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content", "gclid", "fbclid", "gbraid", "wbraid"];
const CAMPOS = ["Interesse", "Mensagem"];
const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json", "cache-control": "no-store" } });
const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

async function handleLead(request: Request, env: Env, ctx: ExecutionContext, url: URL): Promise<Response> {
  if (request.method !== "POST") return json({ ok: false, error: "method" }, 405);
  const origin = request.headers.get("origin");
  if (origin) {
    let host = "";
    try { host = new URL(origin).host; } catch { /* Origin: null */ }
    if (host !== url.host) return json({ ok: false, error: "origin" }, 403);
  }
  if (!(request.headers.get("content-type") ?? "").includes("application/json")) return json({ ok: false, error: "json" }, 415);
  const raw = await request.text();
  if (raw.length > 10_240) return json({ ok: false, error: "size" }, 413);
  let b: Record<string, any>;
  try { b = JSON.parse(raw); if (!b || typeof b !== "object") throw 0; } catch { return json({ ok: false, error: "json" }, 400); }
  if (str(b.website, 200)) return json({ ok: true });
  const nome = str(b.nome, 200);
  const telefone = str(b.telefone, 40);
  if (nome.length < 2 || !telefoneBrasileiro(telefone)) return json({ ok: false, error: "invalid" }, 422);
  const campos: Record<string, string> = {};
  for (const k of CAMPOS) { const v = str(b.campos?.[k], 2000); if (v) campos[k] = v; }
  // Link no nome ou nos campos digitados é spam (cliente não manda link pelo formulário). Mesmo "ok" das outras armadilhas.
  // Não vale para página, landing, referrer e UTMs, que têm URL de verdade.
  if (temLink([nome, ...Object.values(campos)].join("\n"))) {
    console.warn(`[lead] descartado: link no texto (${request.cf?.country ?? "?"})`);
    return json({ ok: true });
  }
  const utm: Record<string, string> = {};
  for (const k of UTM_KEYS) { const v = str(b.utm?.[k], 200); if (v) utm[k] = v; }
  const payload = JSON.stringify({
    site: "zethavital", formulario: str(b.formulario, 40) || "contato", nome, telefone, email: "",
    campos, pagina: str(b.pagina, 300), landing: str(b.landing, 300), referrer: str(b.referrer, 300), utm,
    recebido_em: new Date().toISOString(),
  });
  if (!env.LEAD_WEBHOOK_URL) {
    console.log("lead recebido, mas LEAD_WEBHOOK_URL não configurada (lead não encaminhado)");
    return json({ ok: true });
  }
  ctx.waitUntil(
    fetch(env.LEAD_WEBHOOK_URL, { method: "POST", headers: { "content-type": "application/json" }, body: payload })
      .then((r) => { if (!r.ok) console.error("webhook de leads respondeu", r.status); })
      .catch((e) => console.error("falha ao encaminhar lead", e instanceof Error ? e.message : "erro")),
  );
  return json({ ok: true });
}

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname === "/api/lead") return handleLead(request, env, ctx, url);
    if (url.pathname.startsWith("/api/")) return json({ ok: false, error: "not_found" }, 404);
    const target = legacyRedirect(url);
    if (target) {
      return new Response(null, {
        status: 301,
        headers: { Location: new URL(target, url.origin).toString(), "Cache-Control": "public, max-age=86400" },
      });
    }
    return env.ASSETS.fetch(request);
  },
} satisfies ExportedHandler<Env>;
