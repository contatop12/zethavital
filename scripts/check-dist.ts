/**
 * QA do build: um H1 por página, title/description dentro do tamanho, canonical,
 * JSON-LD válido, e todos os links/recursos internos existentes em dist/.
 */
import { readdir, readFile, stat } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const DIST = fileURLToPath(new URL("../dist", import.meta.url));
const errors: string[] = [];
const warns: string[] = [];

const exists = async (p: string) => stat(p).then(() => true, () => false);

async function resolveLocal(href: string): Promise<boolean> {
  const path = decodeURIComponent(href.split(/[?#]/)[0]);
  if (path === "/") return exists(join(DIST, "index.html"));
  if (path.endsWith("/")) return exists(join(DIST, path, "index.html"));
  return exists(join(DIST, path));
}

const files = (await readdir(DIST, { recursive: true })).map(String).filter((f) => f.endsWith(".html"));
const titles = new Map<string, string>();
for (const f of files) {
  const html = await readFile(join(DIST, f), "utf8");
  const is404 = f.endsWith("404.html");
  const h1 = (html.match(/<h1[\s>]/g) ?? []).length;
  if (h1 !== 1) errors.push(`${f}: ${h1} h1`);
  const title = html.match(/<title>(.*?)<\/title>/)?.[1] ?? "";
  if (!title) errors.push(`${f}: sem <title>`);
  if (title.length > 70) warns.push(`${f}: title com ${title.length} caracteres`);
  if (titles.has(title)) errors.push(`${f}: title duplicado de ${titles.get(title)}`);
  titles.set(title, f);
  const desc = html.match(/<meta name="description" content="(.*?)">/)?.[1] ?? "";
  if (desc.length < 70 || desc.length > 170) warns.push(`${f}: description com ${desc.length} caracteres`);
  if (!is404 && !/<link rel="canonical" href="https:\/\/zethavital\.com\.br\//.test(html)) errors.push(`${f}: canonical ausente`);
  for (const m of html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)) {
    try { JSON.parse(m[1]); } catch (e) { errors.push(`${f}: JSON-LD inválido (${(e as Error).message})`); }
  }
  for (const m of html.matchAll(/<img\b[^>]*>/g)) if (!/\salt="/.test(m[0])) errors.push(`${f}: <img> sem alt`);
  const refs = new Set<string>();
  for (const m of html.matchAll(/(?:href|src)="(\/[^"]*)"/g)) refs.add(m[1]);
  for (const m of html.matchAll(/(?:srcset|imagesrcset)="([^"]*)"/g)) for (const part of m[1].split(",")) refs.add(part.trim().split(" ")[0]);
  for (const m of html.matchAll(/data-(?:src|src-sm|lightbox)="(\/[^"]*)"/g)) refs.add(m[1]);
  for (const r of refs) if (r.startsWith("/") && !r.startsWith("//") && !(await resolveLocal(r))) errors.push(`${f}: link/recurso quebrado ${r}`);
}

for (const f of ["sitemap.xml", "robots.txt", "llms.txt", "llms-full.txt", "_headers", "site.webmanifest", "favicon.ico"]) {
  if (!(await exists(join(DIST, f)))) errors.push(`ausente: ${f}`);
}
const sitemap = await readFile(join(DIST, "sitemap.xml"), "utf8");
for (const m of sitemap.matchAll(/<loc>https:\/\/zethavital\.com\.br(\/[^<]*)<\/loc>/g)) {
  if (!(await resolveLocal(m[1]))) errors.push(`sitemap aponta para inexistente: ${m[1]}`);
}

warns.forEach((w) => console.warn("⚠", w));
if (errors.length) { errors.forEach((e) => console.error("✗", e)); process.exit(1); }
console.log(`✓ ${files.length} páginas verificadas: H1, title, description, canonical, JSON-LD, links e recursos OK`);
