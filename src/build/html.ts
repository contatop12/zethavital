import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

interface ImageEntry { w: number; h: number; widths: number[]; color: string }
const IMAGES: Record<string, ImageEntry> = JSON.parse(
  readFileSync(fileURLToPath(new URL("../content/images.json", import.meta.url)), "utf8"),
);

/** Escapa texto para HTML. */
export const esc = (s: unknown) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/** Remove tags (para meta/JSON-LD a partir de HTML inline confiável). */
export const strip = (s: string) => s.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();

export const imageEntry = (key: string) => {
  const e = IMAGES[key];
  if (!e) throw new Error(`Imagem não encontrada no manifesto: ${key}`);
  return e;
};

/** URL de uma variante (maior por padrão) — útil para og:image e JSON-LD. */
export function imageUrl(key: string, fmt: "webp" | "avif" = "webp", width?: number) {
  const e = imageEntry(key);
  const w = width && e.widths.includes(width) ? width : e.widths[e.widths.length - 1];
  return `/img/${key}-${w}.${fmt}`;
}

interface PicOpts {
  alt: string;
  sizes: string;
  eager?: boolean;
  className?: string;
  /** largura máxima de variante a usar (evita baixar demais em miniaturas) */
  max?: number;
}

/** <picture> responsivo com AVIF + WebP, dimensões explícitas (sem CLS) e cor de fundo dominante. */
export function picture(key: string, o: PicOpts) {
  const e = imageEntry(key);
  const widths = e.widths.filter((w) => !o.max || w <= o.max);
  const list = widths.length ? widths : [e.widths[0]];
  const set = (fmt: string) => list.map((w) => `/img/${key}-${w}.${fmt} ${w}w`).join(", ");
  const fallback = `/img/${key}-${list[Math.min(1, list.length - 1)]}.webp`;
  const ratioH = Math.round((e.h / e.w) * list[list.length - 1]);
  return `<picture><source type="image/avif" srcset="${set("avif")}" sizes="${o.sizes}"><img src="${fallback}" srcset="${set("webp")}" sizes="${o.sizes}" width="${list[list.length - 1]}" height="${ratioH}" alt="${esc(o.alt)}"${o.className ? ` class="${o.className}"` : ""} ${o.eager ? 'loading="eager" fetchpriority="high"' : 'loading="lazy"'} decoding="async" style="background-color:${e.color}"></picture>`;
}

export const brl = (n: number) => n.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

export const dateBR = (iso: string) =>
  new Date(`${iso}T12:00:00Z`).toLocaleDateString("pt-BR", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

export const readingTime = (text: string) => Math.max(1, Math.round(strip(text).split(" ").length / 200));

/** Divide texto em palavras <span class="w"> para o efeito de scroll do manifesto. */
export function scrubWords(text: string, keys: string[] = []) {
  return text
    .split(/\s+/)
    .map((w) => {
      const bare = w.toLowerCase().replace(/[^\p{L}-]/gu, "");
      return `<span class="w${keys.includes(bare) ? " w--key" : ""}">${esc(w)}</span>`;
    })
    .join(" ");
}

/* ---------------- Ícones (SVG inline, stroke = currentColor) ---------------- */
const svg = (d: string, extra = "") =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"${extra}>${d}</svg>`;

export const ICON = {
  arrow: svg('<path d="M5 12h14M13 6l6 6-6 6"/>'),
  arrowLeft: svg('<path d="M19 12H5M11 6l-6 6 6 6"/>'),
  pin: svg('<path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>'),
  phone: svg('<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>'),
  mail: svg('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>'),
  instagram: svg('<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".6" fill="currentColor"/>'),
  check: svg('<path d="M20 6 9 17l-5-5"/>'),
  clock: svg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
  doc: svg('<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6M8 13h8M8 17h5"/>'),
  play: `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z"/></svg>`,
  close: svg('<path d="M6 6l12 12M18 6 6 18"/>'),
  pause: svg('<path d="M9 5v14M15 5v14"/>'),
  whatsapp: `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" d="M12.04 2a9.9 9.9 0 0 0-8.5 14.98L2 22l5.17-1.5A9.93 9.93 0 1 0 12.04 2zm0 18.1a8.2 8.2 0 0 1-4.18-1.15l-.3-.18-3.07.89.9-2.99-.2-.31a8.18 8.18 0 1 1 6.85 3.74zm4.5-6.13c-.25-.12-1.46-.72-1.69-.8-.23-.08-.39-.12-.55.12-.16.25-.63.8-.78.96-.14.17-.29.19-.53.06-.25-.12-1.04-.38-1.98-1.22a7.4 7.4 0 0 1-1.37-1.7c-.14-.25-.02-.38.11-.5.11-.11.25-.29.37-.43.12-.15.16-.25.25-.41.08-.17.04-.31-.02-.44-.06-.12-.55-1.33-.76-1.82-.2-.48-.4-.41-.55-.42h-.47a.9.9 0 0 0-.65.31c-.23.25-.86.84-.86 2.05s.88 2.38 1 2.55c.12.16 1.73 2.64 4.2 3.7.58.25 1.04.4 1.4.52.59.19 1.12.16 1.55.1.47-.07 1.46-.6 1.66-1.17.21-.58.21-1.07.15-1.17-.06-.1-.22-.17-.47-.29z"/></svg>`,
};
