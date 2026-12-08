/**
 * Worker do Espaço Vital ZethA.
 * Os arquivos estáticos (dist/) são servidos direto pelo Workers Static Assets.
 * O Worker só roda primeiro para as URLs do site antigo em PHP (ver run_worker_first
 * em wrangler.jsonc) e as redireciona (301) para as novas URLs, preservando o SEO.
 */
import { SERVICOS, PROFISSIONAIS, ARTIGOS, PRODUTOS } from "../content/data.ts";

interface Env {
  ASSETS: Fetcher;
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

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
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
