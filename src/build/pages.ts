import { SITE, MANIFESTO, AREAS, FAQ_HOME, waLink } from "../content/site.ts";
import {
  SERVICOS, PROFISSIONAIS, ARTIGOS, PRODUTOS, CURSOS, AREA_LABELS,
  findProfissional, servicosDe, artigosDe,
  type Servico, type Profissional, type Artigo, type Produto, type Faq, type AreaTag,
} from "../content/data.ts";
import { esc, strip, picture, imageUrl, brl, dateBR, readingTime, scrubWords, ICON } from "./html.ts";
import { organization, website, webPage, breadcrumbs, faqPage, personLd } from "./seo.ts";
import type { PageMeta } from "./layout.ts";

export interface Page { meta: PageMeta; main: string }

const WA = (msg: string) => waLink(msg);
const WA_AGENDAR = WA("Olá! Vim pelo site e gostaria de agendar um atendimento no Espaço Vital ZethA.");
const WA_SALAS = WA("Olá! Vim pelo site e gostaria de saber a disponibilidade e os valores da locação de sala por hora.");
const ext = 'target="_blank" rel="noopener"';
/** Cargo curto para o <title>: corta na primeira vírgula, " e " ou " especialista". */
const shortRole = (role: string) => role.split(/,| e | especialista/)[0].trim();

/* =============================== componentes =============================== */

const head = (title: string, text?: string, tag = "h2") =>
  `<div class="section__head" data-reveal><${tag}>${title}</${tag}>${text ? `<p>${text}</p>` : ""}</div>`;

function crumbs(items: { name: string; path?: string }[]) {
  return `<nav class="crumbs" aria-label="Trilha de navegação"><ol>${items
    .map((it, i) => (i === items.length - 1 ? `<li><span aria-current="page">${esc(it.name)}</span></li>` : `<li><a href="${it.path}">${esc(it.name)}</a></li>`))
    .join("")}</ol></nav>`;
}

function pageHero(o: { crumbs: { name: string; path?: string }[]; title: string; lead?: string; extra?: string }) {
  return `<section class="page-hero"><div class="wrap">${crumbs(o.crumbs)}<h1 data-reveal>${o.title}</h1>${o.lead ? `<p class="lead" data-reveal style="--i:1">${o.lead}</p>` : ""}${o.extra ?? ""}</div></section>`;
}

const waFor = (p: Profissional) =>
  p.whatsapp
    ? waLink(`Olá, ${p.name.split(" ")[0]}! Vim pelo site do Espaço Vital ZethA e gostaria de agendar um atendimento.`, p.whatsapp)
    : WA(`Olá! Vim pelo site e gostaria de falar com ${p.name}.`);

function svcList(list: Servico[]) {
  return `<ul class="svc-list">${list
    .map(
      (s, i) => `<li class="svc" data-reveal style="--i:${i}"><a class="svc__link" href="/servicos/${s.slug}/">
      <span class="svc__img">${picture(s.image, { alt: "", sizes: "72px", max: 160 })}</span>
      <div><h3 class="svc__title">${s.title}</h3><p class="svc__desc">${esc(s.capsule)}</p></div>
      <span class="svc__go" aria-hidden="true">${ICON.arrow}</span></a></li>`,
    )
    .join("")}</ul>`;
}

function personCard(p: Profissional, i = 0, headingTag = "h3") {
  return `<a class="person" href="/profissionais/${p.slug}/">
    <span class="person__photo">${picture(p.image, { alt: `Foto de ${p.name}`, sizes: "152px", max: 400 })}</span>
    <${headingTag} class="person__name">${esc(p.name)}</${headingTag}>
    <p class="person__role">${esc(p.role)}</p></a>`;
}

function teamGrid(list: Profissional[], withFilters: boolean, headingTag = "h3") {
  const counts = (Object.keys(AREA_LABELS) as AreaTag[]).map((a) => [a, list.filter((p) => p.areas.includes(a)).length] as const);
  const filters = withFilters
    ? `<div class="filters" role="toolbar" aria-label="Filtrar profissionais por área" data-filter-bar>
        <button class="chip" type="button" data-filter="todos" aria-pressed="true">Todos<span class="chip__count">${list.length}</span></button>
        ${counts.map(([a, n]) => `<button class="chip" type="button" data-filter="${a}" aria-pressed="false">${AREA_LABELS[a]}<span class="chip__count">${n}</span></button>`).join("")}
      </div><p class="visually-hidden" aria-live="polite" data-filter-status></p>`
    : "";
  return `${filters}<ul class="team" data-filter-list>${list
    .map((p, i) => `<li data-areas="${p.areas.join(" ")}" data-reveal style="--i:${i % 4}">${personCard(p, i, headingTag)}</li>`)
    .join("")}</ul>`;
}

function postCard(a: Artigo, variant: "feature" | "side" | "grid" = "grid", i = 0) {
  const sizes = variant === "feature" ? "(max-width: 52rem) 92vw, 40rem" : variant === "side" ? "112px" : "(max-width: 40rem) 92vw, 22rem";
  return `<a class="post post--${variant}" href="/artigos/${a.slug}/" data-reveal style="--i:${i}">
    <span class="post__img">${picture(a.image, { alt: "", sizes, max: variant === "side" ? 400 : 800 })}</span>
    <div><h3 class="post__title">${esc(a.title)}</h3><p class="post__meta">${esc(a.author)} · ${dateBR(a.date)}</p></div></a>`;
}

function videoCard(c: (typeof CURSOS)[number], i = 0) {
  return `<article class="video-card" data-reveal style="--i:${i}">
    <div class="yt"><img src="https://i.ytimg.com/vi/${c.youtubeId}/hqdefault.jpg" alt="" width="480" height="360" loading="lazy" decoding="async">
      <button type="button" data-yt="${c.youtubeId}" aria-label="Assistir: ${esc(c.title)}"><span class="yt__play">${ICON.play}</span></button></div>
    <h3>${esc(c.title)}</h3><p>${esc(c.description)}</p></article>`;
}

const priceTag = (p: Produto) =>
  p.price ? `<span class="price">${brl(p.price)}</span>` : `<span class="price price--muted">Valor sob consulta</span>`;

function productCard(p: Produto, headingTag = "h3") {
  return `<a class="product" href="/produtos/${p.slug}/">
    <span class="product__img">${picture(p.image, { alt: p.title, sizes: "(max-width: 40rem) 80vw, 18rem", max: 480 })}</span>
    <div class="product__body"><${headingTag} class="product__title">${esc(p.title)}</${headingTag}><p class="product__summary">${esc(p.summary)}</p>${priceTag(p)}</div></a>`;
}

function faqBlock(faq: Faq[], title = "Perguntas frequentes", intro?: string) {
  return `<div class="faq-wrap"><div data-reveal><h2>${title}</h2>${intro ? `<p class="lead">${intro}</p>` : ""}</div>
    <div class="faq" data-reveal style="--i:1">${faq
      .map((f, i) => `<details${i === 0 ? " open" : ""}><summary>${esc(f.q)}</summary><div class="faq__a"><p>${esc(f.a)}</p></div></details>`)
      .join("")}</div></div>`;
}

function ctaBand(title: string, text: string, href = WA_AGENDAR, label = "Agendar pelo WhatsApp") {
  return `<div class="cta-band" data-reveal="scale"><div><h2>${title}</h2><p>${text}</p></div>
    <a class="btn btn--light" href="${href}" ${ext}>${ICON.whatsapp}${label}</a></div>`;
}

function napBlock() {
  return `<address class="nap">
    <div class="nap__row">${ICON.pin}<span><strong>Endereço</strong>${esc(SITE.address.street)}<br>${SITE.address.city} — ${SITE.address.region} · CEP ${SITE.address.postalCode}</span></div>
    <div class="nap__row">${ICON.phone}<span><strong>Telefone e WhatsApp</strong><a href="tel:${SITE.phoneE164}">${SITE.phoneDisplay}</a></span></div>
    <div class="nap__row">${ICON.instagram}<span><strong>Instagram</strong><a href="${SITE.instagram}" ${ext}>${SITE.instagramHandle}</a></span></div>
    <div class="nap__row">${ICON.doc}<span><strong>CNPJ</strong>${SITE.cnpj}</span></div>
  </address>`;
}

function mapBlock() {
  return `<div class="map" data-reveal="fade">
    <div><span class="map__pin">${ICON.pin}</span>
      <p><strong>Rua Alexandre Dumas, 1268</strong><br>zona sul de São Paulo</p>
      <div class="btn-row" style="justify-content:center">
        <button class="btn btn--ghost" type="button" data-map="${SITE.mapsEmbed}">Mostrar mapa</button>
        <a class="btn" href="${SITE.mapsUrl}" ${ext}>Abrir rotas no Google Maps</a>
      </div></div></div>`;
}

function contactSection(titleTag = "h2") {
  return `<section class="section" id="contato"><div class="wrap">
    <div class="contact"><div data-reveal><${titleTag}>Venha nos visitar</${titleTag}>
      <p class="lead">Atendimentos com hora marcada. Fale com a gente pelo WhatsApp para agendar ou tirar dúvidas.</p>
      ${napBlock()}
      <div class="btn-row"><a class="btn btn--wa" href="${WA_AGENDAR}" ${ext}>${ICON.whatsapp}Agendar pelo WhatsApp</a>
      <a class="btn btn--ghost" href="tel:${SITE.phoneE164}">${ICON.phone}Ligar</a></div></div>
      ${mapBlock()}</div></div></section>`;
}

function contactForm() {
  const opts = ["Agendar atendimento", "Aluguel de salas", "Cursos", "Produtos", "Outro assunto"];
  return `<section class="section section--tint" id="fale-conosco"><div class="wrap wrap--narrow">
    <div data-reveal><h2>Fale com a gente</h2>
    <p class="lead">Preencha os campos e continue a conversa pelo WhatsApp.</p>
    <form class="lead-form" id="lead-form" novalidate data-wa="${SITE.whatsapp}">
      <div class="field"><label for="lf-nome">Nome</label>
        <input id="lf-nome" name="nome" type="text" autocomplete="name" required minlength="2" maxlength="120"></div>
      <div class="field"><label for="lf-tel">WhatsApp</label>
        <input id="lf-tel" name="telefone" type="tel" inputmode="tel" autocomplete="tel" required maxlength="30" placeholder="(11) 90000-0000"></div>
      <div class="field"><label for="lf-int">Interesse</label>
        <select id="lf-int" name="interesse">${opts.map((o) => `<option>${o}</option>`).join("")}</select></div>
      <div class="field"><label for="lf-msg">Mensagem <span class="field__opt">(opcional)</span></label>
        <textarea id="lf-msg" name="mensagem" rows="4" maxlength="1000"></textarea></div>
      <div class="field--hp" aria-hidden="true"><label>Não preencha <input type="text" name="website" tabindex="-1" autocomplete="off"></label></div>
      <p class="lead-form__error" id="lf-erro" role="alert" hidden></p>
      <button class="btn btn--wa" type="submit">${ICON.whatsapp}Enviar pelo WhatsApp</button>
      <p class="lead-form__note"><small>Seus dados são enviados à equipe do ${SITE.name} apenas para responder ao seu pedido. Veja a <a href="/politica-de-privacidade/">política de privacidade</a>.</small></p>
    </form></div></div></section>`;
}

function roomsMosaic(cls = "mosaic") {
  const rooms = [1, 2, 3, 4].map((n) => `salas/sala-atual-${n}`);
  const alts = ["Sala de atendimento com sofá, poltrona e janelas amplas", "Sala de atendimento do Espaço Vital ZethA", "Ambiente acolhedor para terapias", "Detalhe da sala de atendimento"];
  return `<div class="${cls}" data-reveal="fade">${rooms
    .map((k, i) => `<button type="button" data-lightbox="${imageUrl(k, "webp")}" aria-label="Ampliar foto ${i + 1} das salas">${picture(k, { alt: alts[i], sizes: i === 0 ? "(max-width: 52rem) 60vw, 30rem" : "(max-width: 52rem) 40vw, 18rem", max: 960 })}</button>`)
    .join("")}</div>
  <dialog class="lightbox" id="lightbox" aria-label="Fotos das salas"><img src="" alt="" width="1600" height="1200">
    <div class="lightbox__bar"><button class="icon-btn" type="button" data-lb-prev aria-label="Foto anterior">${ICON.arrowLeft}</button>
    <button class="icon-btn" type="button" data-lb-close aria-label="Fechar">${ICON.close}</button>
    <button class="icon-btn" type="button" data-lb-next aria-label="Próxima foto">${ICON.arrow}</button></div></dialog>`;
}

const roomFacts = () => `<ul class="facts">
  <li>${ICON.clock}<span>Locação apenas por hora, conforme a sua agenda.</span></li>
  <li>${ICON.check}<span>Salas aconchegantes, iluminadas e preparadas para atendimento.</span></li>
  <li>${ICON.pin}<span>Rua Alexandre Dumas, 1268 — zona sul de São Paulo.</span></li>
  <li>${ICON.whatsapp}<span>Disponibilidade e valores pelo WhatsApp ${SITE.phoneDisplay}.</span></li></ul>`;

/* ================================== home ================================== */

export function home(): Page {
  const heroPoster = picture("oceano-poster", { alt: "", sizes: "100vw", eager: true });
  const main = `
<section class="hero" aria-labelledby="hero-title">
  <div class="hero__media" aria-hidden="true">${heroPoster}
    <video muted loop playsinline preload="none" disablepictureinpicture tabindex="-1">
      <source type="video/webm" data-src="/media/oceano-1280.webm" data-src-sm="/media/oceano-960.webm">
      <source type="video/mp4" data-src="/media/oceano-1280.mp4" data-src-sm="/media/oceano-960.mp4">
    </video></div>
  <div class="wrap hero__inner">
    <div>
      <h1 class="hero__title" id="hero-title"><span class="hero__lead">Seu oásis de paz, acolhimento e cura</span>
        <span class="hero__sub">Saúde integrativa, psicologia e terapias na zona sul de São Paulo</span></h1>
      <p class="hero__text">${PROFISSIONAIS.length} profissionais de psicologia, psicanálise, homeopatia, nutrição, terapias orientais e desenvolvimento humano reunidos em um só espaço — para você recarregar a energia e seguir nos seus propósitos de vida.</p>
      <div class="btn-row"><a class="btn btn--wa" href="${WA_AGENDAR}" ${ext}>${ICON.whatsapp}Agendar pelo WhatsApp</a>
        <a class="btn btn--ghost" href="/profissionais/">Encontrar um profissional</a></div>
      <p class="hero__address">${ICON.pin}<span>${esc(SITE.address.street)} · ${SITE.address.city}, ${SITE.address.region}</span></p>
    </div>
    <div class="hero__crystal">${picture("3d/ametista", { alt: "Drusa de ametista em 3D, símbolo de equilíbrio do Espaço Vital ZethA", sizes: "(max-width: 52rem) 62vw, 30rem", eager: true })}</div>
  </div>
  <button class="hero__video-toggle" type="button" aria-pressed="false" hidden>${ICON.pause}<span>Pausar vídeo</span></button>
  <span class="hero__scroll" aria-hidden="true"></span>
</section>

<section class="section manifesto" aria-labelledby="manifesto-title">
  <div class="wrap">
    <h2 class="visually-hidden" id="manifesto-title">Nossa visão de cuidado</h2>
    <p class="manifesto__text" data-scrub>${scrubWords(MANIFESTO.seres, ["multidimensionais", "bio", "psico", "social", "espiritual", "integrados", "plena"])}</p>
    <div class="manifesto__grid">
      <blockquote class="manifesto__quote" data-reveal>Toda cura é uma autocura.</blockquote>
      <div data-reveal style="--i:1"><p class="lead">Todo ser humano traz em si a semente para a sua cura e evolução. Esperamos que você encontre aqui o profissional que vai acompanhar essa jornada de desenvolvimento dos seus potenciais de cura e felicidade.</p>
        <a class="link-arrow" href="/sobre/">Conheça o Espaço Vital ZethA ${ICON.arrow}</a></div>
    </div>
  </div>
</section>

<section class="section section--tint" aria-labelledby="areas-title">
  <div class="wrap">
    ${head('<span id="areas-title">Profissionais de diversas áreas</span>', "Saúde, bem-estar e educação caminham juntas: cada pessoa é cuidada como um todo.")}
    <div class="areas">${AREAS.map((a, i) => `<div class="area" data-reveal style="--i:${i}"><h3>${a.title}</h3><ul>${a.items.map((x) => `<li>${x}</li>`).join("")}</ul></div>`).join("")}</div>
  </div>
</section>

<section class="section" id="servicos" aria-labelledby="servicos-title">
  <div class="wrap">
    ${head('<span id="servicos-title">Serviços</span>', "Conheça os atendimentos do Espaço Vital ZethA e escolha o cuidado que faz sentido para você.")}
    ${svcList(SERVICOS)}
  </div>
</section>

<section class="section section--pearl" id="profissionais" aria-labelledby="pro-title">
  <div class="wrap">
    ${head('<span id="pro-title">Profissionais</span>', "Encontre o profissional que vai te ajudar: talentos especiais prontos para acolher as suas necessidades.")}
    ${teamGrid(PROFISSIONAIS, true)}
  </div>
</section>

<section class="section breathe" aria-labelledby="breathe-title">
  <div class="wrap breathe__grid">
    <div data-reveal>
      <h2 id="breathe-title">Uma pausa para respirar</h2>
      <p class="lead" style="color:inherit">Antes de seguir, experimente um minuto de respiração consciente: inspire em quatro tempos, segure em quatro e solte devagar em seis.</p>
      <p>Pequenas pausas ajudam a voltar para o corpo e para o momento presente. Acompanhe o círculo.</p>
      <button class="btn btn--light" type="button" data-breathe-toggle aria-pressed="false">Começar a respirar</button>
    </div>
    <div class="breathe__stage" data-breathe data-phase="" role="img" aria-label="Círculo que expande e contrai guiando a respiração">
      <span class="breathe__ring"></span><span class="breathe__ring"></span><span class="breathe__ring"></span>
      <p class="breathe__label" aria-live="polite"><span data-breathe-label>Pronto quando você estiver</span><span class="breathe__count" data-breathe-count>1 minuto · 4 ciclos</span></p>
    </div>
  </div>
</section>

<section class="section" id="artigos" aria-labelledby="artigos-title">
  <div class="wrap">
    <div class="section__head section__head--split"><div data-reveal><h2 id="artigos-title">Artigos</h2>
      <p>Saúde, bem-estar, filosofia, arte, educação, ciência e espiritualidade, escritos pelos nossos profissionais e convidados.</p></div>
      <a class="link-arrow" href="/artigos/" data-reveal>Todos os artigos ${ICON.arrow}</a></div>
    <div class="posts">${postCard(ARTIGOS[0], "feature")}<div class="posts__side">${ARTIGOS.slice(1).map((a, i) => postCard(a, "side", i + 1)).join("")}</div></div>
  </div>
</section>

<section class="section section--tint" id="cursos" aria-labelledby="cursos-title">
  <div class="wrap">
    ${head('<span id="cursos-title">Cursos e grupos de estudo</span>', "Conheça nossos cursos e eventos.")}
    <div class="videos">${CURSOS.map((c, i) => videoCard(c, i)).join("")}</div>
  </div>
</section>

<section class="section" id="produtos" aria-labelledby="produtos-title">
  <div class="wrap shelf" data-shelf>
    <div class="section__head section__head--split"><div data-reveal><h2 id="produtos-title">Produtos</h2>
      <p>Fitoterapia, aromaterapia e mimos para o seu bem-estar e alegria. Peça pelo WhatsApp.</p></div>
      <div class="shelf__nav"><button class="icon-btn" type="button" data-shelf-prev aria-label="Produtos anteriores">${ICON.arrowLeft}</button><button class="icon-btn" type="button" data-shelf-next aria-label="Próximos produtos">${ICON.arrow}</button></div></div>
    <ul class="shelf__track" data-reveal="fade">${PRODUTOS.map((p) => `<li>${productCard(p)}</li>`).join("")}</ul>
  </div>
</section>

<section class="section section--pearl" id="salas" aria-labelledby="salas-title">
  <div class="wrap rooms">
    <div data-reveal><h2 id="salas-title">Locação de salas por hora</h2>
      <p class="lead">${MANIFESTO.salas}</p>${roomFacts()}
      <div class="btn-row"><a class="btn btn--wa" href="${WA_SALAS}" ${ext}>${ICON.whatsapp}Consultar disponibilidade</a><a class="btn btn--ghost" href="/locacao-de-salas/">Ver as salas</a></div></div>
    ${roomsMosaic()}
  </div>
</section>

<section class="section section--tint" aria-label="Perguntas frequentes"><div class="wrap">${faqBlock(FAQ_HOME, "Perguntas frequentes", "Respostas rápidas sobre atendimento, localização e locação de salas.")}</div></section>
${contactSection()}`;

  return {
    meta: {
      path: "/",
      title: "Saúde integrativa e terapias em São Paulo",
      description: "Psicologia, psicanálise, homeopatia, nutrição clínica e terapias orientais na zona sul de São Paulo. Agende pelo WhatsApp ou alugue sala por hora.",
      preload: `<link rel="preload" as="image" type="image/avif" imagesrcset="/img/oceano-poster-640.avif 640w, /img/oceano-poster-1280.avif 1280w" imagesizes="100vw" fetchpriority="high">`,
      jsonLd: [organization(), website(), webPage("/", SITE.name, SITE.description), faqPage(FAQ_HOME)],
      bodyClass: "page-home",
    },
    main,
  };
}

/* ================================= serviços ================================= */

export function servicosIndex(): Page {
  const main = `${pageHero({ crumbs: [{ name: "Início", path: "/" }, { name: "Serviços" }], title: "Serviços de saúde integrativa", lead: "Psicologia, psicanálise, homeopatia, nutrição, psicopedagogia e terapias orientais na zona sul de São Paulo." })}
  <section class="section"><div class="wrap">${svcList(SERVICOS)}</div></section>
  <section class="section section--tint"><div class="wrap">${ctaBand("Não sabe por onde começar?", "Conte o que você procura e indicamos o profissional mais adequado.")}</div></section>`;
  return {
    meta: {
      path: "/servicos/", title: "Serviços de saúde integrativa em São Paulo",
      description: "Consulta homeopática, psicanalítica e psicológica, psicopedagogia, nutrição clínica e terapias orientais no Espaço Vital ZethA, zona sul de São Paulo.",
      jsonLd: [webPage("/servicos/", "Serviços", "Serviços do Espaço Vital ZethA", "CollectionPage"), breadcrumbs([{ name: "Início", path: "/" }, { name: "Serviços", path: "/servicos/" }]), organization()],
    },
    main,
  };
}

export function servico(s: Servico): Page {
  const path = `/servicos/${s.slug}/`;
  const pros = s.profissionais.map(findProfissional).filter((p): p is Profissional => !!p);
  const others = SERVICOS.filter((x) => x.slug !== s.slug);
  const main = `${pageHero({ crumbs: [{ name: "Início", path: "/" }, { name: "Serviços", path: "/servicos/" }, { name: s.title }], title: s.title, lead: s.description })}
  <section class="section"><div class="wrap layout-aside">
    <article>
      <div class="capsule" data-reveal><h2>Em resumo</h2><p>${esc(s.capsule)}</p></div>
      <div class="prose" data-reveal>
        <h2>Como funciona</h2>${s.body.map((p) => `<p>${esc(p)}</p>`).join("")}
        ${s.list ? `<p>${esc(s.list.intro)}</p><ul>${s.list.items.map((i) => `<li>${esc(i)}</li>`).join("")}</ul>` : ""}
        ${(s.closing ?? []).map((p) => `<p>${esc(p)}</p>`).join("")}
      </div>
      ${pros.length ? `<h2 style="margin-top:var(--space-l)">Quem atende</h2><ul class="mini-team">${pros.map((p) => `<li><a href="/profissionais/${p.slug}/">${picture(p.image, { alt: "", sizes: "56px", max: 200 })}<span><strong>${esc(p.name)}</strong><span>${esc(p.role)}${p.registro ? ` · ${p.registro}` : ""}</span></span></a></li>`).join("")}</ul>` : ""}
    </article>
    <aside class="aside-card" aria-label="Agendamento">
      ${picture(s.image, { alt: s.title, sizes: "120px", max: 320, className: "aside-img" })}
      <h2>Agende ${s.title.toLowerCase().startsWith("consulta") ? "sua consulta" : "seu atendimento"}</h2>
      <p>Fale com o Espaço Vital ZethA pelo WhatsApp e encontre o melhor horário.</p>
      <a class="btn btn--wa" href="${WA(`Olá! Vim pelo site e gostaria de agendar: ${s.title}.`)}" ${ext}>${ICON.whatsapp}Agendar pelo WhatsApp</a>
      <a class="btn btn--ghost" href="tel:${SITE.phoneE164}">${ICON.phone}${SITE.phoneDisplay}</a>
    </aside>
  </div></section>
  <section class="section section--tint"><div class="wrap">${faqBlock(s.faq, `Dúvidas sobre ${s.title.toLowerCase()}`)}</div></section>
  <section class="section"><div class="wrap">${head("Outros serviços")}${svcList(others)}</div></section>`;
  return {
    meta: {
      path, title: s.seoTitle, description: s.description, ogImage: imageUrl(s.image),
      jsonLd: [
        webPage(path, s.title, s.description),
        {
          "@type": "Service", "@id": `${SITE.url}${path}#servico`, name: s.title, description: s.capsule, serviceType: s.title,
          url: SITE.url + path, image: SITE.url + imageUrl(s.image),
          provider: { "@id": `${SITE.url}/#organizacao` }, areaServed: { "@type": "City", name: "São Paulo" },
          ...(pros.length ? { availableChannel: { "@type": "ServiceChannel", servicePhone: SITE.phoneE164, serviceUrl: SITE.url + path } } : {}),
        },
        ...pros.map((p) => personLd(p.slug)),
        faqPage(s.faq),
        breadcrumbs([{ name: "Início", path: "/" }, { name: "Serviços", path: "/servicos/" }, { name: s.title, path }]),
        organization(),
      ],
    },
    main,
  };
}

/* =============================== profissionais =============================== */

export function profissionaisIndex(): Page {
  const main = `${pageHero({ crumbs: [{ name: "Início", path: "/" }, { name: "Profissionais" }], title: "Nossos profissionais", lead: "Psicólogas, psicanalistas, médica psiquiatra, homeopata, nutricionistas, acupunturista e terapeutas prontos para acolher as suas necessidades." })}
  <section class="section"><div class="wrap">${teamGrid(PROFISSIONAIS, true, "h2")}</div></section>
  <section class="section section--tint"><div class="wrap">${ctaBand("Ficou em dúvida sobre quem procurar?", "Conte o que você precisa e indicamos o profissional mais adequado.")}</div></section>`;
  return {
    meta: {
      path: "/profissionais/", title: "Psicólogos e terapeutas em São Paulo",
      description: `Conheça os ${PROFISSIONAIS.length} profissionais do Espaço Vital ZethA: psicologia, psicanálise, psiquiatria integrativa, homeopatia, nutrição e terapias na zona sul de SP.`,
      jsonLd: [
        webPage("/profissionais/", "Profissionais", "Equipe do Espaço Vital ZethA", "CollectionPage"),
        { "@type": "ItemList", itemListElement: PROFISSIONAIS.map((p, i) => ({ "@type": "ListItem", position: i + 1, url: `${SITE.url}/profissionais/${p.slug}/`, name: p.name })) },
        breadcrumbs([{ name: "Início", path: "/" }, { name: "Profissionais", path: "/profissionais/" }]),
      ],
    },
    main,
  };
}

export function profissional(p: Profissional): Page {
  const path = `/profissionais/${p.slug}/`;
  const svcs = servicosDe(p.slug);
  const posts = artigosDe(p.slug);
  const colleagues = PROFISSIONAIS.filter((x) => x.slug !== p.slug && x.areas.some((a) => p.areas.includes(a))).slice(0, 4);
  const contact = `<aside class="aside-card" aria-label="Contato">
      <h2>Agende com ${esc(p.name.split(" ")[0])}</h2>
      ${p.modalidade ? `<p>${ICON.check} Atendimento ${p.modalidade.toLowerCase()}</p>` : ""}
      <a class="btn btn--wa" href="${waFor(p)}" ${ext}>${ICON.whatsapp}Agendar pelo WhatsApp</a>
      ${p.phone && p.whatsapp ? `<a class="btn btn--ghost" href="tel:+55${p.phone.replace(/\D/g, "")}">${ICON.phone}${p.phone}</a>` : ""}
      ${p.email ? `<a class="link-arrow" href="mailto:${p.email}">${ICON.mail}${p.email}</a>` : ""}
      ${p.instagram ? `<a class="link-arrow" href="https://www.instagram.com/${p.instagram}/" ${ext}>${ICON.instagram}@${p.instagram}</a>` : ""}
      ${!p.whatsapp ? `<p style="font-size:var(--step--1);color:var(--ink-soft)">O agendamento é feito pela recepção do Espaço Vital ZethA.</p>` : ""}
    </aside>`;
  const main = `<section class="page-hero"><div class="wrap">
    ${crumbs([{ name: "Início", path: "/" }, { name: "Profissionais", path: "/profissionais/" }, { name: p.name }])}
    <div class="profile"><div class="profile__photo" data-reveal="scale">${picture(p.image, { alt: `Foto de ${p.name}`, sizes: "(max-width: 44rem) 176px, 240px", eager: true })}</div>
      <div data-reveal style="--i:1"><h1>${esc(p.name)}</h1><p class="profile__role">${esc(p.role)}</p>${p.registro ? `<span class="profile__reg">${esc(p.registro)}</span>` : ""}
      <p class="lead">${esc(p.headline)}</p></div></div></div></section>
  <section class="section"><div class="wrap layout-aside">
    <article class="prose" data-reveal>
      ${p.bio.length || p.formacao ? `<h2>Sobre ${esc(p.name.split(" ")[0])}</h2>` : ""}
      ${p.bio.map((b) => `<p>${esc(b)}</p>`).join("")}
      ${p.formacao ? `<h3>Formação e experiência</h3><ul>${p.formacao.map((f) => `<li>${esc(f)}</li>`).join("")}</ul>` : ""}
      <h3>Áreas</h3><ul class="tag-list">${p.areas.map((a) => `<li><span>${AREA_LABELS[a]}</span></li>`).join("")}${svcs.map((s) => `<li><a href="/servicos/${s.slug}/">${s.title}</a></li>`).join("")}</ul>
      ${posts.length ? `<h3>Artigos de ${esc(p.name.split(" ")[0])}</h3><ul>${posts.map((a) => `<li><a href="/artigos/${a.slug}/">${esc(a.title)}</a></li>`).join("")}</ul>` : ""}
      <p style="margin-top:var(--space-m)">Atendimento no ${SITE.name}: ${esc(SITE.address.full)}.</p>
    </article>
    ${contact}
  </div></section>
  ${colleagues.length ? `<section class="section section--pearl"><div class="wrap">${head("Profissionais de áreas próximas")}<ul class="team">${colleagues.map((c, i) => `<li data-reveal style="--i:${i}">${personCard(c, i)}</li>`).join("")}</ul></div></section>` : ""}`;
  return {
    meta: {
      path, title: `${p.name} — ${shortRole(p.role)}`,
      description: `${p.name}, ${p.role.toLowerCase()} no Espaço Vital ZethA (zona sul de São Paulo). ${strip(p.headline)}`.slice(0, 158),
      ogImage: imageUrl(p.image), ogType: "profile",
      jsonLd: [
        { ...webPage(path, p.name, p.headline, "ProfilePage"), mainEntity: { "@id": `${SITE.url}${path}#pessoa` } },
        personLd(p.slug),
        breadcrumbs([{ name: "Início", path: "/" }, { name: "Profissionais", path: "/profissionais/" }, { name: p.name, path }]),
        organization(),
      ],
    },
    main,
  };
}

/* ================================== artigos ================================== */

export function artigosIndex(): Page {
  const main = `${pageHero({ crumbs: [{ name: "Início", path: "/" }, { name: "Artigos" }], title: "Artigos", lead: "Saúde, bem-estar, filosofia, arte, educação, ciência e espiritualidade. Textos para elevar o seu astral e abrir novas possibilidades de desenvolvimento." })}
  <section class="section"><div class="wrap"><div class="post-grid">${ARTIGOS.map((a, i) => postCard(a, "grid", i)).join("")}</div></div></section>`;
  return {
    meta: {
      path: "/artigos/", title: "Artigos sobre saúde integrativa e bem-estar",
      description: "Artigos sobre homeopatia, fitoterapia, ansiedade, psicanálise e saúde integrativa escritos pelos profissionais do Espaço Vital ZethA.",
      jsonLd: [
        { ...webPage("/artigos/", "Artigos", "Artigos do Espaço Vital ZethA", "CollectionPage") },
        { "@type": "Blog", "@id": `${SITE.url}/artigos/#blog`, name: `Artigos — ${SITE.name}`, publisher: { "@id": `${SITE.url}/#organizacao` }, blogPost: ARTIGOS.map((a) => ({ "@type": "BlogPosting", headline: a.title, url: `${SITE.url}/artigos/${a.slug}/`, datePublished: a.date })) },
        breadcrumbs([{ name: "Início", path: "/" }, { name: "Artigos", path: "/artigos/" }]),
      ],
    },
    main,
  };
}

export function artigo(a: Artigo): Page {
  const path = `/artigos/${a.slug}/`;
  const text = a.body.map((b) => (b.type === "ul" ? b.items.join(" ") : b.html)).join(" ");
  const mins = readingTime(text);
  const author = a.authorSlug ? findProfissional(a.authorSlug) : undefined;
  const authorLink = author ? `<a href="/profissionais/${author.slug}/">${esc(a.author)}</a>` : esc(a.author);
  const body = a.body
    .map((b) => (b.type === "p" ? `<p>${b.html}</p>` : b.type === "quote" ? `<blockquote><p>${b.html}</p></blockquote>` : `<ul>${b.items.map((i) => `<li>${esc(i)}</li>`).join("")}</ul>`))
    .join("");
  const related = ARTIGOS.filter((x) => x.slug !== a.slug).slice(0, 3);
  const main = `<section class="page-hero"><div class="wrap">
    ${crumbs([{ name: "Início", path: "/" }, { name: "Artigos", path: "/artigos/" }, { name: a.title }])}
    <div class="article-head"><div><h1 data-reveal>${esc(a.title)}</h1><p class="lead" data-reveal style="--i:1">${esc(a.description)}</p>
      <p class="byline">Por ${authorLink} <span>Publicado em <time datetime="${a.date}">${dateBR(a.date)}</time></span><span>${mins} min de leitura</span></p></div>
      <span class="post__img" data-reveal="scale">${picture(a.image, { alt: a.title, sizes: "16rem", eager: true })}</span></div></div></section>
  <section class="section"><div class="wrap wrap--narrow">
    <article class="prose">${body}
      ${a.sources ? `<p class="sources">Para saber mais: ${a.sources.map((s) => `<a href="${s.url}" ${ext}>${esc(s.label)}</a>`).join("; ")}.</p>` : ""}
      <div class="author-box"><h2>Sobre ${author ? "a autora" : "o autor"}: ${esc(a.author)}</h2><p>${esc(a.authorBio)}</p>${author ? `<a class="link-arrow" href="/profissionais/${author.slug}/">Ver perfil e agendar ${ICON.arrow}</a>` : ""}</div>
    </article></div></section>
  <section class="section section--tint"><div class="wrap">${head("Continue lendo")}<div class="post-grid">${related.map((r, i) => postCard(r, "grid", i)).join("")}</div></div></section>`;
  return {
    meta: {
      path, title: a.title, description: a.description, ogImage: imageUrl(a.image), ogType: "article",
      article: { published: a.date, author: a.author },
      jsonLd: [
        webPage(path, a.title, a.description),
        {
          "@type": "BlogPosting", "@id": `${SITE.url}${path}#artigo`, headline: a.title, description: a.description,
          image: SITE.url + imageUrl(a.image), datePublished: a.date, dateModified: a.date, inLanguage: "pt-BR",
          wordCount: strip(text).split(" ").length, mainEntityOfPage: SITE.url + path,
          author: author ? { "@id": `${SITE.url}/profissionais/${author.slug}/#pessoa`, "@type": "Person", name: a.author, url: `${SITE.url}/profissionais/${author.slug}/` } : { "@type": "Person", name: a.author, description: a.authorBio },
          publisher: { "@id": `${SITE.url}/#organizacao` },
          ...(a.sources ? { citation: a.sources.map((s) => s.url) } : {}),
        },
        breadcrumbs([{ name: "Início", path: "/" }, { name: "Artigos", path: "/artigos/" }, { name: a.title, path }]),
        organization(),
      ],
    },
    main,
  };
}

/* ================================== cursos ================================== */

export function cursos(): Page {
  const main = `${pageHero({ crumbs: [{ name: "Início", path: "/" }, { name: "Cursos" }], title: "Cursos e grupos de estudo", lead: "Encontros de arte educação, terapia e desenvolvimento humano. Assista aos vídeos e fale com a gente para saber das próximas turmas." })}
  <section class="section"><div class="wrap"><div class="videos">${CURSOS.map((c, i) => videoCard(c, i)).join("")}</div></div></section>
  <section class="section section--tint"><div class="wrap">${ctaBand("Quer participar dos próximos encontros?", "Pergunte pelo WhatsApp sobre cursos, grupos de estudo e eventos.", WA("Olá! Vim pelo site e gostaria de saber sobre os próximos cursos e grupos de estudo."), "Perguntar pelo WhatsApp")}</div></section>`;
  return {
    meta: {
      path: "/cursos/", title: "Cursos e grupos de estudo em São Paulo",
      description: "Cursos, grupos de estudo e eventos de arte educação, terapia e desenvolvimento humano no Espaço Vital ZethA, zona sul de São Paulo.",
      jsonLd: [
        webPage("/cursos/", "Cursos e grupos de estudo", "Cursos e eventos do Espaço Vital ZethA"),
        ...CURSOS.map((c) => ({ "@type": "VideoObject", name: c.title, description: c.description, thumbnailUrl: `https://i.ytimg.com/vi/${c.youtubeId}/hqdefault.jpg`, embedUrl: `https://www.youtube-nocookie.com/embed/${c.youtubeId}`, contentUrl: `https://www.youtube.com/watch?v=${c.youtubeId}`, uploadDate: "2021-01-01" })),
        breadcrumbs([{ name: "Início", path: "/" }, { name: "Cursos", path: "/cursos/" }]),
      ],
    },
    main,
  };
}

/* ================================= produtos ================================= */

export function produtosIndex(): Page {
  const main = `${pageHero({ crumbs: [{ name: "Início", path: "/" }, { name: "Produtos" }], title: "Produtos naturais para o seu bem-estar", lead: "Fitoterapia, aromaterapia, incensos, sais de banho e mimos para o seu bem-estar e alegria. Os pedidos são feitos pelo WhatsApp." })}
  <section class="section"><div class="wrap"><ul class="product-grid">${PRODUTOS.map((p, i) => `<li data-reveal style="--i:${i % 4}">${productCard(p, "h2")}</li>`).join("")}</ul></div></section>`;
  return {
    meta: {
      path: "/produtos/", title: "Aromaterapia e produtos naturais",
      description: "Elixir harmonizador com cristais de ametista, aromaterapia, incensos indianos, óleo de massagem e sais de banho. Peça pelo WhatsApp no Espaço Vital ZethA.",
      jsonLd: [
        webPage("/produtos/", "Produtos", "Produtos do Espaço Vital ZethA", "CollectionPage"),
        { "@type": "ItemList", itemListElement: PRODUTOS.map((p, i) => ({ "@type": "ListItem", position: i + 1, url: `${SITE.url}/produtos/${p.slug}/`, name: p.title })) },
        breadcrumbs([{ name: "Início", path: "/" }, { name: "Produtos", path: "/produtos/" }]),
      ],
    },
    main,
  };
}

export function produto(p: Produto): Page {
  const path = `/produtos/${p.slug}/`;
  const others = PRODUTOS.filter((x) => x.slug !== p.slug);
  const main = `<section class="page-hero"><div class="wrap">
    ${crumbs([{ name: "Início", path: "/" }, { name: "Produtos", path: "/produtos/" }, { name: p.title }])}
    <div class="product-page"><div class="product-page__img" data-reveal="scale">${picture(p.image, { alt: p.title, sizes: "(max-width: 48rem) 92vw, 32rem", eager: true })}</div>
      <div data-reveal style="--i:1"><h1>${esc(p.title)}</h1><p class="lead">${esc(p.summary)}</p>
        <ul class="facts">${p.details.map((d) => `<li>${ICON.check}<span>${esc(d)}</span></li>`).join("")}</ul>
        <p>${p.price ? `<span class="price">${brl(p.price)}</span>` : `<span class="price price--muted">Valor sob consulta</span>`}</p>
        <div class="btn-row"><a class="btn btn--wa" href="${WA(`Olá! Vim pelo site e tenho interesse no produto: ${p.title}.`)}" ${ext}>${ICON.whatsapp}Pedir pelo WhatsApp</a>
        <a class="btn btn--ghost" href="/produtos/">Ver todos os produtos</a></div></div></div></div></section>
  <section class="section"><div class="wrap shelf" data-shelf>
    <div class="section__head section__head--split"><h2>Outros produtos</h2><div class="shelf__nav"><button class="icon-btn" type="button" data-shelf-prev aria-label="Produtos anteriores">${ICON.arrowLeft}</button><button class="icon-btn" type="button" data-shelf-next aria-label="Próximos produtos">${ICON.arrow}</button></div></div>
    <ul class="shelf__track">${others.map((o) => `<li>${productCard(o)}</li>`).join("")}</ul></div></section>`;
  return {
    meta: {
      path, title: p.title, description: `${p.summary} ${p.details.join(". ")}. ${p.price ? brl(p.price) : "Valor sob consulta"} — Espaço Vital ZethA.`.slice(0, 160),
      ogImage: imageUrl(p.image), ogType: "product",
      jsonLd: [
        webPage(path, p.title, p.summary, "ItemPage"),
        {
          "@type": "Product", name: p.title, description: `${p.summary} ${p.details.join(". ")}`, image: SITE.url + imageUrl(p.image),
          brand: { "@type": "Brand", name: SITE.name }, url: SITE.url + path,
          ...(p.price ? { offers: { "@type": "Offer", price: p.price.toFixed(2), priceCurrency: "BRL", availability: "https://schema.org/InStock", url: SITE.url + path, seller: { "@id": `${SITE.url}/#organizacao` } } } : {}),
        },
        breadcrumbs([{ name: "Início", path: "/" }, { name: "Produtos", path: "/produtos/" }, { name: p.title, path }]),
      ],
    },
    main,
  };
}

/* ============================ salas / sobre / contato ============================ */

export function salas(): Page {
  const faq: Faq[] = [
    { q: "Como funciona a locação de salas?", a: "A locação é feita apenas por hora. Você escolhe os horários de acordo com a sua agenda e atende seus pacientes ou clientes em uma sala aconchegante e preparada para atendimento." },
    { q: "Para quem são as salas?", a: "Para profissionais de saúde, terapeutas e demais profissionais que precisam de um local de trabalho acolhedor na zona sul de São Paulo." },
    { q: "Como consultar valores e disponibilidade?", a: `Pelo WhatsApp ${SITE.phoneDisplay}. Informe os dias e horários desejados.` },
  ];
  const main = `${pageHero({ crumbs: [{ name: "Início", path: "/" }, { name: "Locação de salas" }], title: "Locação de salas por hora na zona sul de São Paulo", lead: MANIFESTO.salas })}
  <section class="section"><div class="wrap rooms">
    ${roomsMosaic()}
    <div data-reveal><h2>Um lugar acolhedor para você atender</h2><p>O Espaço Vital ZethA reúne profissionais de saúde, terapias e educação em um ambiente pensado para o acolhimento: janelas amplas, luz natural e decoração aconchegante.</p>${roomFacts()}
      <a class="btn btn--wa" href="${WA_SALAS}" ${ext}>${ICON.whatsapp}Consultar disponibilidade e valores</a></div>
  </div></section>
  <section class="section section--tint"><div class="wrap">${faqBlock(faq, "Dúvidas sobre a locação")}</div></section>`;
  return {
    meta: {
      path: "/locacao-de-salas/", title: "Sala por hora para terapeutas em São Paulo",
      description: "Alugue sala por hora para atendimento de psicólogos, terapeutas e profissionais de saúde na zona sul de São Paulo. Consulte valores pelo WhatsApp.",
      ogImage: imageUrl("salas/sala-atual-1"),
      jsonLd: [
        webPage("/locacao-de-salas/", "Locação de salas por hora", MANIFESTO.salas),
        { "@type": "Service", name: "Locação de sala por hora para atendimento", serviceType: "Locação de consultório por hora", provider: { "@id": `${SITE.url}/#organizacao` }, areaServed: { "@type": "City", name: "São Paulo" }, url: `${SITE.url}/locacao-de-salas/`, image: [1, 2, 3, 4].map((n) => SITE.url + imageUrl(`salas/sala-atual-${n}`)) },
        faqPage(faq),
        breadcrumbs([{ name: "Início", path: "/" }, { name: "Locação de salas", path: "/locacao-de-salas/" }]),
        organization(),
      ],
    },
    main,
  };
}

export function sobre(): Page {
  const main = `${pageHero({ crumbs: [{ name: "Início", path: "/" }, { name: "Sobre" }], title: "Sobre o Espaço Vital ZethA", lead: MANIFESTO.oasis })}
  <section class="section manifesto"><div class="wrap">
    <p class="manifesto__text" data-scrub>${scrubWords(MANIFESTO.seres, ["multidimensionais", "bio", "psico", "social", "espiritual", "integrados", "plena"])}</p>
    <div class="manifesto__grid"><blockquote class="manifesto__quote" data-reveal>Toda cura é uma autocura.</blockquote>
      <div class="prose" data-reveal style="--i:1"><p>${esc(MANIFESTO.autocura)}</p>
      <p>Reunimos em um só endereço, na zona sul de São Paulo, profissionais de saúde, bem-estar e educação que olham para cada pessoa de forma integral — corpo, mente, relações e espiritualidade.</p>
      <p>Além dos atendimentos, promovemos cursos, grupos de estudo e eventos, oferecemos produtos naturais e disponibilizamos salas por hora para profissionais que buscam um lugar acolhedor para atender.</p></div></div>
  </div></section>
  <section class="section section--tint"><div class="wrap">${head("Áreas de atuação", "Profissionais de diversas áreas trabalhando de forma integrada.")}
    <div class="areas">${AREAS.map((a, i) => `<div class="area" data-reveal style="--i:${i}"><h3>${a.title}</h3><ul>${a.items.map((x) => `<li>${x}</li>`).join("")}</ul></div>`).join("")}</div></div></section>
  <section class="section"><div class="wrap">${head("Serviços")}${svcList(SERVICOS)}</div></section>
  ${contactSection()}`;
  return {
    meta: {
      path: "/sobre/", title: "Sobre nós — saúde integrativa na zona sul de SP",
      description: "O Espaço Vital ZethA é um oásis de paz, acolhimento e cura na zona sul de São Paulo, com profissionais de saúde, bem-estar e educação.",
      jsonLd: [webPage("/sobre/", "Sobre o Espaço Vital ZethA", SITE.description, "AboutPage"), organization(), breadcrumbs([{ name: "Início", path: "/" }, { name: "Sobre", path: "/sobre/" }])],
    },
    main,
  };
}

export function contato(): Page {
  const main = `${pageHero({ crumbs: [{ name: "Início", path: "/" }, { name: "Contato" }], title: "Contato e localização", lead: "Agende pelo WhatsApp ou visite o Espaço Vital ZethA na Rua Alexandre Dumas, zona sul de São Paulo." })}
  ${contactSection("h2")}
  ${contactForm()}
  <section class="section section--tint"><div class="wrap">${faqBlock(FAQ_HOME.slice(0, 4), "Antes de vir")}</div></section>`;
  return {
    meta: {
      path: "/contato/", title: "Contato, endereço e WhatsApp",
      description: `Fale com o Espaço Vital ZethA: WhatsApp ${SITE.phoneDisplay}. Rua Alexandre Dumas, 1268, cj. 126 — São Paulo, SP. Veja como chegar.`,
      jsonLd: [webPage("/contato/", "Contato", "Contato do Espaço Vital ZethA", "ContactPage"), organization(), faqPage(FAQ_HOME.slice(0, 4)), breadcrumbs([{ name: "Início", path: "/" }, { name: "Contato", path: "/contato/" }])],
    },
    main,
  };
}

export function privacidade(): Page {
  const main = `${pageHero({ crumbs: [{ name: "Início", path: "/" }, { name: "Política de privacidade" }], title: "Política de privacidade" })}
  <section class="section"><div class="wrap wrap--narrow prose">
    <p>Esta política explica como o ${SITE.name} (CNPJ ${SITE.cnpj}) trata dados pessoais neste site, em conformidade com a Lei Geral de Proteção de Dados (Lei nº 13.709/2018).</p>
    <h2>Dados coletados</h2>
    <p>Este site não exige cadastro e não utiliza cookies de rastreamento ou publicidade. O formulário da página de contato coleta seu nome, WhatsApp, interesse e mensagem; esses dados são enviados à equipe do Espaço Vital ZethA e armazenados apenas para responder à sua solicitação (LGPD, art. 7º, I e V). Guardamos no seu navegador, sem cookies, a origem do seu acesso (como a campanha pela qual você chegou) para medir a eficácia dos nossos anúncios. Os registros técnicos de acesso (como endereço IP e navegador) são processados pela infraestrutura de hospedagem apenas para segurança e funcionamento do site.</p>
    <h2>Contato pelo WhatsApp e telefone</h2>
    <p>Ao clicar nos botões de WhatsApp, você é direcionado ao aplicativo e inicia uma conversa por iniciativa própria. As informações que você compartilhar serão usadas somente para responder à sua solicitação e organizar agendamentos.</p>
    <h2>Conteúdos de terceiros</h2>
    <p>Vídeos do YouTube e o mapa do Google só são carregados quando você clica para exibi-los. A partir desse momento, aplicam-se as políticas de privacidade do Google.</p>
    <h2>Seus direitos</h2>
    <p>Você pode solicitar acesso, correção ou exclusão dos seus dados pessoais a qualquer momento pelo WhatsApp ${SITE.phoneDisplay} ou presencialmente em ${esc(SITE.address.full)}.</p>
    <p><small>Última atualização: ${dateBR(new Date().toISOString().slice(0, 10))}.</small></p>
  </div></section>`;
  return {
    meta: {
      path: "/politica-de-privacidade/", title: "Política de privacidade",
      description: "Como o Espaço Vital ZethA trata dados pessoais neste site, em conformidade com a LGPD.",
      jsonLd: [webPage("/politica-de-privacidade/", "Política de privacidade", "Política de privacidade e LGPD"), breadcrumbs([{ name: "Início", path: "/" }, { name: "Política de privacidade", path: "/politica-de-privacidade/" }])],
    },
    main,
  };
}

export function notFound(): Page {
  const main = `<section class="section not-found"><div class="wrap wrap--narrow">
    <h1>Esta página não foi encontrada</h1>
    <p class="lead">O endereço pode ter mudado com o novo site. Use os atalhos abaixo ou fale com a gente.</p>
    <div class="btn-row" style="justify-content:center"><a class="btn" href="/">Ir para o início</a><a class="btn btn--ghost" href="/profissionais/">Ver profissionais</a><a class="btn btn--ghost" href="/servicos/">Ver serviços</a></div>
  </div></section>`;
  return { meta: { path: "/404.html", title: "Página não encontrada", description: "A página procurada não existe ou mudou de endereço.", noindex: true }, main };
}
