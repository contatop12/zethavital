import { SITE, NAV, waLink } from "../content/site.ts";
import { SERVICOS } from "../content/data.ts";
import { esc, ICON } from "./html.ts";
import { ldScript } from "./seo.ts";

export interface Assets { css: string; js: string }

export interface PageMeta {
  path: string;
  title: string;          // sem a marca; a marca é acrescentada
  description: string;
  ogImage?: string;
  ogType?: "website" | "article" | "profile" | "product";
  jsonLd?: object[];
  preload?: string;       // <link rel=preload ...> extra (imagem LCP)
  noindex?: boolean;
  bodyClass?: string;
  article?: { published: string; author: string };
}

const WA_DEFAULT = waLink("Olá! Vim pelo site e gostaria de agendar um atendimento no Espaço Vital ZethA.");

function header(path: string) {
  const items = NAV.map(
    (n, i) =>
      `<li style="--i:${i}"><a class="nav__link" href="${n.href}"${path.startsWith(n.href) ? ' aria-current="page"' : ""}>${n.label}</a></li>`,
  ).join("");
  return `<header class="site-header">
  <div class="wrap site-header__inner">
    <a class="brand" href="/" aria-label="${SITE.name} — página inicial">
      <picture><source type="image/webp" srcset="/img/logo-64.webp 1x, /img/logo-128.webp 2x"><img src="/img/logo-64.png" width="44" height="44" alt=""></picture>
      <span class="brand__name">Espaço Vital ZethA</span>
    </a>
    <nav class="nav" id="site-nav" aria-label="Principal">
      <ul class="nav__list">${items}</ul>
      <a class="btn btn--wa nav__cta" href="${WA_DEFAULT}" target="_blank" rel="noopener">${ICON.whatsapp}Agendar pelo WhatsApp</a>
    </nav>
    <a class="btn header-cta" href="${WA_DEFAULT}" target="_blank" rel="noopener">${ICON.whatsapp}Agendar</a>
    <button class="nav-toggle" type="button" aria-controls="site-nav" aria-expanded="false" aria-label="Abrir menu"><span></span><span></span><span></span></button>
  </div>
</header>`;
}

function footer() {
  const year = new Date().getFullYear();
  return `<footer class="site-footer">
  <div class="wrap">
    <div class="footer-grid">
      <div class="footer-brand">
        <img src="/img/logo-128.png" width="64" height="64" alt="Emblema do Espaço Vital ZethA" loading="lazy">
        <p class="footer-title">${SITE.name}</p>
        <p>${esc(SITE.slogan)}.</p>
      </div>
      <nav aria-label="Serviços">
        <p class="footer-title">Serviços</p>
        <ul class="footer-list">${SERVICOS.map((s) => `<li><a href="/servicos/${s.slug}/">${s.title}</a></li>`).join("")}</ul>
      </nav>
      <nav aria-label="Navegação do rodapé">
        <p class="footer-title">O espaço</p>
        <ul class="footer-list">
          <li><a href="/sobre/">Sobre</a></li>
          <li><a href="/profissionais/">Profissionais</a></li>
          <li><a href="/artigos/">Artigos</a></li>
          <li><a href="/cursos/">Cursos</a></li>
          <li><a href="/produtos/">Produtos</a></li>
          <li><a href="/locacao-de-salas/">Locação de salas</a></li>
          <li><a href="/politica-de-privacidade/">Privacidade</a></li>
        </ul>
      </nav>
      <div>
        <p class="footer-title">Contato</p>
        <address class="footer-list" style="font-style:normal">
          <span>${esc(SITE.address.street)}<br>${SITE.address.city} — ${SITE.address.region}, CEP ${SITE.address.postalCode}</span>
          <a href="tel:${SITE.phoneE164}">${SITE.phoneDisplay}</a>
          <a href="${WA_DEFAULT}" target="_blank" rel="noopener">WhatsApp</a>
          <a href="${SITE.instagram}" target="_blank" rel="noopener">Instagram ${SITE.instagramHandle}</a>
        </address>
      </div>
    </div>
    <div class="footer-bottom">
      <span>© ${year} ${SITE.name} · CNPJ ${SITE.cnpj}</span>
      <span>Desenvolvido por <a href="${SITE.credit.url}" target="_blank" rel="noopener">${SITE.credit.label}</a></span>
    </div>
  </div>
</footer>
<a class="wa-float" href="${WA_DEFAULT}" target="_blank" rel="noopener" aria-label="Conversar no WhatsApp">${ICON.whatsapp}</a>`;
}

const SPECULATION = `<script type="speculationrules">{"prerender":[{"where":{"and":[{"href_matches":"/*"},{"not":{"href_matches":"/*.xml"}},{"not":{"selector_matches":"[target=_blank]"}}]},"eagerness":"moderate"}],"prefetch":[{"where":{"href_matches":"/*"},"eagerness":"conservative"}]}</script>`;

export function layout(meta: PageMeta, assets: Assets, main: string) {
  const fullTitle = meta.path === "/" ? `${SITE.name} | ${meta.title}` : `${meta.title} | ${SITE.name}`;
  const url = SITE.url + meta.path;
  const og = SITE.url + (meta.ogImage ?? "/og-default.jpg");
  return `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(fullTitle)}</title>
<meta name="description" content="${esc(meta.description)}">
<link rel="canonical" href="${url}">
<meta name="robots" content="${meta.noindex ? "noindex, follow" : "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1"}">
<meta name="theme-color" content="#f6f3f8">
<meta name="author" content="${SITE.name}">
<meta name="geo.region" content="BR-SP">
<meta name="geo.placename" content="São Paulo">
<link rel="alternate" hreflang="pt-BR" href="${url}">
<link rel="preload" href="/fonts/marcellus-400.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/fonts/raleway-var.woff2" as="font" type="font/woff2" crossorigin>
${meta.preload ?? ""}
<link rel="stylesheet" href="${assets.css}">
<link rel="modulepreload" href="${assets.js}">
<link rel="icon" href="/favicon.ico" sizes="32x32">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
<link rel="sitemap" type="application/xml" href="/sitemap.xml">
<meta property="og:locale" content="pt_BR">
<meta property="og:type" content="${meta.ogType ?? "website"}">
<meta property="og:site_name" content="${SITE.name}">
<meta property="og:title" content="${esc(fullTitle)}">
<meta property="og:description" content="${esc(meta.description)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${og}">
<meta property="og:image:alt" content="${esc(meta.title)}">
${meta.article ? `<meta property="article:published_time" content="${meta.article.published}">\n<meta property="article:author" content="${esc(meta.article.author)}">` : ""}
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(fullTitle)}">
<meta name="twitter:description" content="${esc(meta.description)}">
<meta name="twitter:image" content="${og}">
${meta.jsonLd?.length ? ldScript(meta.jsonLd) : ""}
${SPECULATION}
<script type="module" src="${assets.js}"></script>
</head>
<body${meta.bodyClass ? ` class="${meta.bodyClass}"` : ""}>
<a class="skip-link" href="#conteudo">Pular para o conteúdo</a>
${header(meta.path)}
<main id="conteudo">
${main}
</main>
${footer()}
</body>
</html>`;
}
