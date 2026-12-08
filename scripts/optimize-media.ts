/**
 * Otimiza as mídias de media-src/ para public/ (AVIF + WebP responsivos, favicons, imagem social)
 * e grava o manifesto src/content/images.json usado pelo build (dimensões → sem CLS).
 * Rodar localmente quando as imagens mudarem: `npm run media`. As saídas são versionadas.
 */
import sharp from "sharp";
import { mkdir, readdir, writeFile, copyFile, stat } from "node:fs/promises";
import { join, parse } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const SRC = join(ROOT, "media-src", "img");
const OUT = join(ROOT, "public", "img");

type Fit = "cover" | "inside";
interface Preset { widths: number[]; aspect?: number; fit: Fit; quality?: { avif: number; webp: number } }

const PRESETS: Record<string, Preset> = {
  profissionais: { widths: [200, 400, 600], aspect: 1, fit: "cover" },
  servicos: { widths: [160, 320, 480], aspect: 1, fit: "cover" },
  produtos: { widths: [240, 480, 720], aspect: 1, fit: "cover" },
  artigos: { widths: [400, 800], aspect: 1, fit: "cover" },
  salas: { widths: [480, 960, 1600], fit: "inside" },
  "3d": { widths: [400, 800, 1200], fit: "inside", quality: { avif: 60, webp: 82 } },
  root: { widths: [640, 1280], fit: "inside" },
};

export interface ImageEntry { w: number; h: number; widths: number[]; color: string }
const manifest: Record<string, ImageEntry> = {};

async function processImage(file: string, group: string, key: string) {
  const p = PRESETS[group];
  const img = sharp(file, { failOn: "none" }).rotate();
  const meta = await img.metadata();
  const srcW = meta.width ?? 0;
  const srcH = meta.height ?? 0;
  const widths = p.widths.filter((w) => w <= srcW * 1.05);
  if (!widths.length) widths.push(Math.min(srcW, p.widths[0]));
  const outDir = join(OUT, group === "root" ? "" : group);
  await mkdir(outDir, { recursive: true });
  const name = parse(file).name;
  let outW = 0, outH = 0;
  for (const w of widths) {
    const h = p.aspect ? Math.round(w / p.aspect) : undefined;
    const base = img.clone().resize({ width: w, height: h, fit: p.fit, position: "attention", withoutEnlargement: true });
    const q = p.quality ?? { avif: 52, webp: 78 };
    const avif = await base.clone().avif({ quality: q.avif, effort: 6 }).toFile(join(outDir, `${name}-${w}.avif`));
    await base.clone().webp({ quality: q.webp, effort: 6 }).toFile(join(outDir, `${name}-${w}.webp`));
    outW = avif.width; outH = avif.height;
  }
  const { dominant, isOpaque } = await img.clone().stats();
  // imagens com transparência não recebem cor de placeholder (senão o fundo vira um bloco sólido)
  const hex = !isOpaque
    ? "transparent"
    : "#" + [dominant.r, dominant.g, dominant.b].map((c) => c.toString(16).padStart(2, "0")).join("");
  manifest[key] = { w: outW, h: outH, widths, color: hex };
  console.log(`${key.padEnd(52)} ${srcW}x${srcH} -> [${widths.join(", ")}]`);
}

const ICON_SVG = (size: number, pad = 0) => Buffer.from(`
<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 64 64">
  ${pad ? `<rect width="64" height="64" fill="#6E337E"/>` : ""}
  <circle cx="32" cy="32" r="${pad ? 24 : 31}" fill="#6E337E"/>
  <circle cx="32" cy="32" r="${pad ? 20 : 26.5}" fill="none" stroke="#E8DDF0" stroke-width="1.4" opacity=".85"/>
  <path d="${pad ? "M25 24.5h14L25 39.5h14" : "M22.5 21.5h19L22.5 42.5h19"}" fill="none" stroke="#FFFFFF" stroke-width="${pad ? 3.2 : 4.2}" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`);

function pngToIco(png: Buffer, size: number): Buffer {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0); header.writeUInt16LE(1, 2); header.writeUInt16LE(1, 4);
  const entry = Buffer.alloc(16);
  entry.writeUInt8(size >= 256 ? 0 : size, 0); entry.writeUInt8(size >= 256 ? 0 : size, 1);
  entry.writeUInt8(0, 2); entry.writeUInt8(0, 3); entry.writeUInt16LE(1, 4); entry.writeUInt16LE(32, 6);
  entry.writeUInt32LE(png.length, 8); entry.writeUInt32LE(22, 12);
  return Buffer.concat([header, entry, png]);
}

async function icons() {
  const pub = join(ROOT, "public");
  await writeFile(join(pub, "favicon.svg"), ICON_SVG(64).toString().trim());
  const png32 = await sharp(ICON_SVG(32)).png().toBuffer();
  await writeFile(join(pub, "favicon.ico"), pngToIco(png32, 32));
  await sharp(ICON_SVG(180, 1)).png().toFile(join(pub, "apple-touch-icon.png"));
  await sharp(ICON_SVG(192)).png().toFile(join(pub, "icon-192.png"));
  await sharp(ICON_SVG(512)).png().toFile(join(pub, "icon-512.png"));
  await sharp(ICON_SVG(512, 1)).png().toFile(join(pub, "icon-maskable-512.png"));
  // Logo original (emblema) em tamanhos de exibição
  const logo = join(SRC, "logo.png");
  await mkdir(join(OUT), { recursive: true });
  for (const w of [64, 128]) {
    await sharp(logo).resize(w).webp({ quality: 90 }).toFile(join(OUT, `logo-${w}.webp`));
    await sharp(logo).resize(w).png({ compressionLevel: 9, palette: true }).toFile(join(OUT, `logo-${w}.png`));
  }
}

async function socialImage() {
  const W = 1200, H = 630;
  const bg = await sharp(join(SRC, "oceano-poster.jpg")).resize(W, H, { fit: "cover" }).modulate({ brightness: 1.04 }).toBuffer();
  const crystal = await sharp(join(SRC, "3d", "ametista.png")).resize(520).toBuffer();
  const logo = await sharp(join(SRC, "logo.png")).resize(112).toBuffer();
  const text = Buffer.from(`
  <svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
    <defs><linearGradient id="g" x1="0" x2="1"><stop offset="0" stop-color="#F6F3F8" stop-opacity=".92"/><stop offset=".62" stop-color="#F6F3F8" stop-opacity=".55"/><stop offset="1" stop-color="#F6F3F8" stop-opacity="0"/></linearGradient></defs>
    <rect width="${W}" height="${H}" fill="url(#g)"/>
    <text x="80" y="300" font-family="Georgia, 'Times New Roman', serif" font-size="66" fill="#2A1233">Espaço Vital ZethA</text>
    <text x="80" y="372" font-family="Segoe UI, Arial, sans-serif" font-size="30" fill="#4A2A57">Seu oásis de paz, acolhimento e cura</text>
    <text x="80" y="420" font-family="Segoe UI, Arial, sans-serif" font-size="24" fill="#1F6E6B">Saúde integrativa na zona sul de São Paulo</text>
    <rect x="80" y="476" width="120" height="3" fill="#6E337E"/>
  </svg>`);
  await sharp(bg)
    .composite([
      { input: text, left: 0, top: 0 },
      { input: crystal, left: W - 560, top: 70 },
      { input: logo, left: 80, top: 130 },
    ])
    .jpeg({ quality: 82, mozjpeg: true })
    .toFile(join(ROOT, "public", "og-default.jpg"));
  console.log("og-default.jpg", (await stat(join(ROOT, "public", "og-default.jpg"))).size, "bytes");
}

async function main() {
  for (const group of Object.keys(PRESETS)) {
    if (group === "root") continue;
    const dir = join(SRC, group);
    for (const f of (await readdir(dir)).sort()) {
      if (!/\.(png|jpe?g|webp)$/i.test(f)) continue;
      await processImage(join(dir, f), group, `${group}/${parse(f).name}`);
    }
  }
  await processImage(join(SRC, "oceano-poster.jpg"), "root", "oceano-poster");
  await icons();
  await socialImage();
  await writeFile(join(ROOT, "src", "content", "images.json"), JSON.stringify(manifest, null, 1));
  await copyFile(join(SRC, "logo.png"), join(OUT, "logo.png"));
  console.log("manifest:", Object.keys(manifest).length, "imagens");
}

main().catch((e) => { console.error(e); process.exit(1); });
