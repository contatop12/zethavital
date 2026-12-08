/**
 * Gerador estático: renderiza todas as páginas em dist/, empacota CSS/TS com hash,
 * e gera sitemap.xml, robots.txt, llms.txt, llms-full.txt, manifest e _headers.
 */
import { build as esbuild } from "esbuild";
import { cp, mkdir, rm, writeFile, readdir } from "node:fs/promises";
import { join, dirname, basename } from "node:path";
import { fileURLToPath } from "node:url";
import { SITE } from "../content/site.ts";
import { SERVICOS, PROFISSIONAIS, ARTIGOS, PRODUTOS } from "../content/data.ts";
import { layout, type Assets } from "./layout.ts";
import * as P from "./pages.ts";
import { sitemapXml, robotsTxt, llmsTxt, llmsFullTxt, type SitemapEntry } from "./seo.ts";
import { imageUrl } from "./html.ts";

const ROOT = fileURLToPath(new URL("../..", import.meta.url));
const DIST = join(ROOT, "dist");
const TODAY = new Date().toISOString().slice(0, 10);

async function bundle(): Promise<Assets> {
  const result = await esbuild({
    entryPoints: { main: join(ROOT, "src/client/main.ts"), styles: join(ROOT, "src/styles/main.css") },
    outdir: join(DIST, "assets"),
    entryNames: "[name]-[hash]",
    bundle: true,
    minify: true,
    format: "esm",
    target: ["es2020", "safari15"],
    external: ["/fonts/*", "/img/*"],
    metafile: true,
    legalComments: "none",
    logLevel: "warning",
  });
  const outs = Object.keys(result.metafile.outputs).map((o) => "/assets/" + basename(o));
  const js = outs.find((o) => o.endsWith(".js"));
  const css = outs.find((o) => o.endsWith(".css"));
  if (!js || !css) throw new Error("Falha ao gerar assets");
  return { js, css };
}

/** Minificação conservadora: remove indentação e linhas vazias. */
const minifyHtml = (html: string) =>
  html.split("\n").map((l) => l.trim()).filter(Boolean).join("\n").replace(/>\n</g, "><");

async function writePage(path: string, html: string) {
  const file = path.endsWith(".html") ? join(DIST, path) : join(DIST, path, "index.html");
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, minifyHtml(html));
}

const HEADERS = `/*
  X-Content-Type-Options: nosniff
  X-Frame-Options: SAMEORIGIN
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()
  Strict-Transport-Security: max-age=31536000; includeSubDomains
  Cross-Origin-Opener-Policy: same-origin
  Content-Security-Policy: default-src 'self'; script-src 'self' 'inline-speculation-rules' https://static.cloudflareinsights.com; style-src 'self' 'unsafe-inline'; img-src 'self' data: https://i.ytimg.com; media-src 'self'; font-src 'self'; frame-src https://www.youtube-nocookie.com https://www.google.com; connect-src 'self' https://cloudflareinsights.com; base-uri 'self'; form-action 'self'; frame-ancestors 'self'; object-src 'none'; upgrade-insecure-requests

/assets/*
  Cache-Control: public, max-age=31536000, immutable

/fonts/*
  Cache-Control: public, max-age=31536000, immutable
  Access-Control-Allow-Origin: *

/img/*
  Cache-Control: public, max-age=2592000, stale-while-revalidate=604800

/media/*
  Cache-Control: public, max-age=2592000, stale-while-revalidate=604800

/*.xml
  Cache-Control: public, max-age=3600

/*.txt
  Cache-Control: public, max-age=3600
  Content-Type: text/plain; charset=utf-8
`;

const MANIFEST = {
  name: SITE.name,
  short_name: "ZethA Vital",
  description: SITE.description,
  lang: "pt-BR",
  start_url: "/",
  display: "standalone",
  background_color: "#f6f3f8",
  theme_color: "#6e337e",
  icons: [
    { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
    { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
    { src: "/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
  ],
};

async function main() {
  const t0 = performance.now();
  await rm(DIST, { recursive: true, force: true });
  await mkdir(DIST, { recursive: true });
  await cp(join(ROOT, "public"), DIST, { recursive: true });
  const assets = await bundle();

  const pages: { page: P.Page; priority: number; images?: string[] }[] = [
    { page: P.home(), priority: 1, images: ["/og-default.jpg", imageUrl("3d/ametista"), ...[1, 2, 3, 4].map((n) => imageUrl(`salas/sala-atual-${n}`))] },
    { page: P.servicosIndex(), priority: 0.9 },
    ...SERVICOS.map((s) => ({ page: P.servico(s), priority: 0.9, images: [imageUrl(s.image)] })),
    { page: P.profissionaisIndex(), priority: 0.9 },
    ...PROFISSIONAIS.map((p) => ({ page: P.profissional(p), priority: 0.7, images: [imageUrl(p.image)] })),
    { page: P.artigosIndex(), priority: 0.6 },
    ...ARTIGOS.map((a) => ({ page: P.artigo(a), priority: 0.6, images: [imageUrl(a.image)] })),
    { page: P.produtosIndex(), priority: 0.6 },
    ...PRODUTOS.map((p) => ({ page: P.produto(p), priority: 0.5, images: [imageUrl(p.image)] })),
    { page: P.cursos(), priority: 0.5 },
    { page: P.salas(), priority: 0.8, images: [1, 2, 3, 4].map((n) => imageUrl(`salas/sala-atual-${n}`)) },
    { page: P.sobre(), priority: 0.7 },
    { page: P.contato(), priority: 0.8 },
    { page: P.privacidade(), priority: 0.2 },
    { page: P.notFound(), priority: 0 },
  ];

  const sitemap: SitemapEntry[] = [];
  for (const { page, priority, images } of pages) {
    await writePage(page.meta.path, layout(page.meta, assets, page.main));
    if (!page.meta.noindex) sitemap.push({ path: page.meta.path, lastmod: TODAY, priority, images });
  }

  await writeFile(join(DIST, "sitemap.xml"), sitemapXml(sitemap));
  await writeFile(join(DIST, "robots.txt"), robotsTxt());
  await writeFile(join(DIST, "llms.txt"), llmsTxt());
  await writeFile(join(DIST, "llms-full.txt"), llmsFullTxt());
  await writeFile(join(DIST, "site.webmanifest"), JSON.stringify(MANIFEST, null, 2));
  await writeFile(join(DIST, "_headers"), HEADERS);
  await mkdir(join(DIST, ".well-known"), { recursive: true });
  await writeFile(join(DIST, ".well-known", "security.txt"), `Contact: https://wa.me/${SITE.whatsapp}\nPreferred-Languages: pt-BR\nCanonical: ${SITE.url}/.well-known/security.txt\nExpires: ${new Date(Date.now() + 365 * 864e5).toISOString()}\n`);

  const count = (await readdir(DIST, { recursive: true })).filter((f) => String(f).endsWith(".html")).length;
  console.log(`✓ ${count} páginas · ${sitemap.length} URLs no sitemap · ${assets.css} · ${assets.js} · ${Math.round(performance.now() - t0)} ms`);
}

main().catch((e) => { console.error(e); process.exit(1); });
