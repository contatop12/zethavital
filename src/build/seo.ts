import { SITE, FAQ_HOME, MANIFESTO, AREAS } from "../content/site.ts";
import { SERVICOS, PROFISSIONAIS, ARTIGOS, PRODUTOS, CURSOS, findProfissional, type Faq } from "../content/data.ts";
import { imageUrl, strip } from "./html.ts";

const ORG_ID = `${SITE.url}/#organizacao`;
const SITE_ID = `${SITE.url}/#website`;
const abs = (p: string) => (p.startsWith("http") ? p : SITE.url + p);

export function organization() {
  return {
    "@type": ["MedicalBusiness", "LocalBusiness"],
    "@id": ORG_ID,
    name: SITE.name,
    alternateName: ["ZethA Vital", "Espaço Vital Zetha", "Zetha Vital"],
    description: SITE.description,
    slogan: SITE.slogan,
    url: SITE.url + "/",
    logo: abs("/img/logo.png"),
    image: [abs("/og-default.jpg"), abs(imageUrl("salas/sala-atual-1"))],
    telephone: SITE.phoneE164,
    taxID: SITE.cnpj,
    address: {
      "@type": "PostalAddress",
      streetAddress: SITE.address.street,
      addressLocality: SITE.address.city,
      addressRegion: SITE.address.region,
      postalCode: SITE.address.postalCode,
      addressCountry: SITE.address.country,
    },
    areaServed: { "@type": "City", name: "São Paulo" },
    sameAs: [SITE.instagram],
    contactPoint: {
      "@type": "ContactPoint",
      telephone: SITE.phoneE164,
      contactType: "customer service",
      availableLanguage: "Portuguese",
    },
    knowsAbout: AREAS.flatMap((a) => a.items),
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Serviços do Espaço Vital ZethA",
      itemListElement: SERVICOS.map((s) => ({
        "@type": "Offer",
        itemOffered: { "@type": "Service", name: s.title, url: `${SITE.url}/servicos/${s.slug}/` },
      })),
    },
    employee: PROFISSIONAIS.map((p) => ({ "@id": `${SITE.url}/profissionais/${p.slug}/#pessoa` })),
  };
}

export function website() {
  return { "@type": "WebSite", "@id": SITE_ID, url: SITE.url + "/", name: SITE.name, inLanguage: "pt-BR", publisher: { "@id": ORG_ID } };
}

export function webPage(path: string, title: string, description: string, type = "WebPage") {
  return {
    "@type": type,
    "@id": `${SITE.url}${path}#pagina`,
    url: SITE.url + path,
    name: title,
    description,
    inLanguage: "pt-BR",
    isPartOf: { "@id": SITE_ID },
    about: { "@id": ORG_ID },
  };
}

export function breadcrumbs(items: { name: string; path: string }[]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: SITE.url + it.path })),
  };
}

export function faqPage(faq: Faq[]) {
  return {
    "@type": "FAQPage",
    mainEntity: faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };
}

export function personLd(slug: string) {
  const p = findProfissional(slug)!;
  return {
    "@type": "Person",
    "@id": `${SITE.url}/profissionais/${p.slug}/#pessoa`,
    name: p.name,
    jobTitle: p.role,
    description: p.headline,
    image: abs(imageUrl(p.image)),
    url: `${SITE.url}/profissionais/${p.slug}/`,
    worksFor: { "@id": ORG_ID },
    workLocation: { "@id": ORG_ID },
    ...(p.email ? { email: `mailto:${p.email}` } : {}),
    ...(p.phone ? { telephone: "+55" + p.phone.replace(/\D/g, "") } : {}),
    ...(p.instagram ? { sameAs: [`https://www.instagram.com/${p.instagram}/`] } : {}),
  };
}

export const ldScript = (graph: object[]) =>
  `<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replace(/</g, "\\u003c")}</script>`;

/* ------------------------- sitemap / robots / llms ------------------------- */

export interface SitemapEntry { path: string; lastmod: string; priority: number; images?: string[] }

export function sitemapXml(entries: SitemapEntry[]) {
  const urls = entries
    .map(
      (e) => `  <url>
    <loc>${SITE.url}${e.path}</loc>
    <lastmod>${e.lastmod}</lastmod>
    <priority>${e.priority.toFixed(1)}</priority>${(e.images ?? []).map((i) => `\n    <image:image><image:loc>${abs(i)}</image:loc></image:image>`).join("")}
  </url>`,
    )
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${urls}
</urlset>
`;
}

export function robotsTxt() {
  return `# ${SITE.name} — ${SITE.url}
# Buscadores e assistentes de IA são bem-vindos para indexar e citar o conteúdo público.

User-agent: *
Allow: /
Disallow: /cdn-cgi/

# Buscadores
User-agent: Googlebot
Allow: /

User-agent: Bingbot
Allow: /

# Assistentes e buscadores de IA (respostas com citação de fonte)
User-agent: OAI-SearchBot
Allow: /

User-agent: ChatGPT-User
Allow: /

User-agent: PerplexityBot
Allow: /

User-agent: Perplexity-User
Allow: /

User-agent: Claude-SearchBot
Allow: /

User-agent: Claude-User
Allow: /

User-agent: Google-Extended
Allow: /

User-agent: Applebot-Extended
Allow: /

Sitemap: ${SITE.url}/sitemap.xml
`;
}

export function llmsTxt() {
  const L = (path: string, title: string, desc: string) => `- [${title}](${SITE.url}${path}): ${desc}`;
  return `# ${SITE.name}

> ${SITE.description} Endereço: ${SITE.address.full}. WhatsApp: ${SITE.phoneDisplay}. CNPJ ${SITE.cnpj}.

${MANIFESTO.seres}

Atendimento: agendamentos pelo WhatsApp ${SITE.phoneDisplay} ou diretamente com cada profissional (contatos nas páginas individuais). Alguns profissionais atendem online.

## Serviços
${SERVICOS.map((s) => L(`/servicos/${s.slug}/`, s.title, s.capsule)).join("\n")}

## Profissionais
${PROFISSIONAIS.map((p) => L(`/profissionais/${p.slug}/`, p.name, `${p.role}${p.registro ? ` (${p.registro})` : ""}.`)).join("\n")}

## Locação de salas
${L("/locacao-de-salas/", "Locação de salas por hora", "Salas aconchegantes para profissionais de saúde e terapeutas atenderem; locação apenas por hora, valores via WhatsApp.")}

## Artigos
${ARTIGOS.map((a) => L(`/artigos/${a.slug}/`, a.title, `${a.description} Por ${a.author}.`)).join("\n")}

## Produtos
${PRODUTOS.map((p) => L(`/produtos/${p.slug}/`, p.title, p.summary)).join("\n")}

## Institucional
${L("/sobre/", "Sobre o Espaço Vital ZethA", "Proposta, áreas de atuação e valores.")}
${L("/contato/", "Contato e localização", SITE.address.full)}
${L("/cursos/", "Cursos e grupos de estudo", "Vídeos de cursos e eventos.")}

## Opcional
- [Conteúdo completo em texto](${SITE.url}/llms-full.txt): todas as páginas em Markdown.
`;
}

export function llmsFullTxt() {
  const out: string[] = [`# ${SITE.name} — conteúdo completo`, "", SITE.description, "", `Endereço: ${SITE.address.full}`, `WhatsApp: ${SITE.phoneDisplay}`, `Instagram: ${SITE.instagram}`, `CNPJ: ${SITE.cnpj}`, ""];
  out.push("## Perguntas frequentes", "", ...FAQ_HOME.flatMap((f) => [`### ${f.q}`, f.a, ""]));
  out.push("## Serviços", "");
  for (const s of SERVICOS) {
    out.push(`### ${s.title}`, `URL: ${SITE.url}/servicos/${s.slug}/`, "", s.capsule, "", ...s.body, "");
    if (s.list) out.push(s.list.intro, ...s.list.items.map((i) => `- ${i}`), "");
    if (s.closing) out.push(...s.closing, "");
    const pros = s.profissionais.map((p) => findProfissional(p)?.name).filter(Boolean);
    if (pros.length) out.push(`Profissionais: ${pros.join(", ")}.`, "");
    out.push(...s.faq.flatMap((f) => [`**${f.q}** ${f.a}`, ""]));
  }
  out.push("## Profissionais", "");
  for (const p of PROFISSIONAIS) {
    out.push(`### ${p.name} — ${p.role}${p.registro ? ` (${p.registro})` : ""}`, `URL: ${SITE.url}/profissionais/${p.slug}/`, "", p.headline, ...p.bio, ...(p.formacao ?? []).map((f) => `- ${f}`), p.modalidade ? `Atendimento: ${p.modalidade}.` : "", "");
  }
  out.push("## Artigos", "");
  for (const a of ARTIGOS) {
    out.push(`### ${a.title}`, `Por ${a.author} (${a.authorBio}) — ${a.date}`, `URL: ${SITE.url}/artigos/${a.slug}/`, "");
    for (const b of a.body) out.push(b.type === "ul" ? b.items.map((i) => `- ${i}`).join("\n") : strip(b.html), "");
  }
  out.push("## Produtos", "", ...PRODUTOS.map((p) => `- **${p.title}**: ${p.summary} ${p.details.join(". ")}.${p.price ? ` Preço: R$ ${p.price.toFixed(2).replace(".", ",")}.` : " Preço sob consulta."}`), "");
  out.push("## Cursos e vídeos", "", ...CURSOS.map((c) => `- ${c.title}: https://www.youtube.com/watch?v=${c.youtubeId}`), "");
  return out.join("\n");
}
