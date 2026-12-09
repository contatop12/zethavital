/**
 * Interações do site — carregado como módulo (defer). Sem dependências.
 */
import { telefoneBrasileiro } from "../worker/antispam.ts";
const $ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) => root.querySelector<T>(sel);
const $$ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) => Array.from(root.querySelectorAll<T>(sel));
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
type NetInfo = { saveData?: boolean; effectiveType?: string };
const conn = (navigator as Navigator & { connection?: NetInfo }).connection;
const lowData = !!conn && (conn.saveData === true || /(^|-)2g$/.test(conn.effectiveType ?? ""));

document.documentElement.classList.add("js");

/* ---------------- Header: estado ao rolar + esconde ao descer ---------------- */
function header() {
  const el = $(".site-header");
  const wa = $(".wa-float");
  if (!el) return;
  let last = window.scrollY;
  let ticking = false;
  const update = () => {
    const y = window.scrollY;
    el.classList.toggle("is-scrolled", y > 12);
    const goingDown = y > last && y > 400 && !document.body.classList.contains("nav-open");
    el.classList.toggle("is-hidden", goingDown);
    wa?.classList.toggle("is-visible", y > 480);
    last = y;
    ticking = false;
  };
  window.addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  update();
}

/* ---------------- Menu mobile ---------------- */
function mobileNav() {
  const btn = $<HTMLButtonElement>(".nav-toggle");
  const nav = $("#site-nav");
  if (!btn || !nav) return;
  const set = (open: boolean) => {
    btn.setAttribute("aria-expanded", String(open));
    btn.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
    nav.classList.toggle("is-open", open);
    document.body.classList.toggle("nav-open", open);
    if (open) $<HTMLAnchorElement>("a", nav)?.focus({ preventScroll: true });
  };
  btn.addEventListener("click", () => set(btn.getAttribute("aria-expanded") !== "true"));
  nav.addEventListener("click", (e) => { if ((e.target as Element).closest("a")) set(false); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && nav.classList.contains("is-open")) { set(false); btn.focus(); } });
  window.matchMedia("(min-width: 68.01rem)").addEventListener("change", (m) => { if (m.matches) set(false); });
}

/* ---------------- Revelar ao rolar ---------------- */
function reveal() {
  const items = $$("[data-reveal]");
  if (!items.length) return;
  if (reduceMotion || !("IntersectionObserver" in window)) { items.forEach((i) => i.classList.add("is-visible")); return; }
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) if (e.isIntersecting) { e.target.classList.add("is-visible"); io.unobserve(e.target); }
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });
  items.forEach((i) => io.observe(i));
}

/* ---------------- Manifesto: palavras acendem conforme o scroll ---------------- */
function manifesto() {
  const blocks = $$("[data-scrub]");
  if (!blocks.length || reduceMotion) { blocks.forEach((b) => $$(".w", b).forEach((w) => w.classList.add("is-lit"))); return; }
  const state = blocks.map((b) => ({ el: b, words: $$(".w", b), active: false }));
  let raf = 0;
  const schedule = () => { if (!raf) raf = requestAnimationFrame(paint); };
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) { const s = state.find((x) => x.el === e.target); if (s) s.active = e.isIntersecting; }
    schedule();
  });
  state.forEach((s) => io.observe(s.el));
  const paint = () => {
    raf = 0;
    const vh = window.innerHeight;
    for (const s of state) {
      if (!s.active) continue;
      const r = s.el.getBoundingClientRect();
      // 0 quando o topo do bloco está a 85% da tela, 1 quando o fim do bloco chega a 45%
      const start = vh * 0.85, end = vh * 0.45;
      const p = Math.min(1, Math.max(0, (start - r.top) / (start - end + r.height)));
      const lit = Math.round(p * s.words.length);
      s.words.forEach((w, i) => w.classList.toggle("is-lit", i < lit));
    }
  };
  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule, { passive: true });
}

/* ---------------- Vídeo do hero: carrega sob demanda, pausa fora da tela ---------------- */
function heroVideo() {
  const video = $<HTMLVideoElement>(".hero__media video");
  const toggle = $<HTMLButtonElement>(".hero__video-toggle");
  if (!video || reduceMotion || lowData) return;
  const small = window.matchMedia("(max-width: 52rem)").matches;
  for (const s of $$<HTMLSourceElement>("source", video)) {
    const src = small ? s.dataset.srcSm : s.dataset.src;
    if (src) s.src = src;
  }
  video.load();
  let userPaused = false;
  const play = () => video.play().then(() => video.classList.add("is-playing")).catch(() => {});
  video.addEventListener("canplay", () => { if (!userPaused) play(); }, { once: true });
  new IntersectionObserver(([e]) => {
    if (userPaused) return;
    if (e.isIntersecting) play(); else video.pause();
  }).observe(video);
  if (toggle) {
    toggle.hidden = false;
    toggle.addEventListener("click", () => {
      userPaused = !video.paused;
      if (userPaused) video.pause(); else play();
      toggle.setAttribute("aria-pressed", String(userPaused));
      const label = $("span", toggle);
      if (label) label.textContent = userPaused ? "Retomar vídeo" : "Pausar vídeo";
    });
  }
}

/* ---------------- Cristal 3D: parallax no scroll + inclinação com o ponteiro ---------------- */
function crystal() {
  const el = $(".hero__crystal");
  const hero = $(".hero");
  if (!el || !hero || reduceMotion) return;
  let px = 0, py = 0, sy = 0, raf = 0;
  const render = () => { raf = 0; el.style.transform = `translate3d(${px * 14}px, ${sy * -0.18 + py * 10}px, 0) rotateY(${px * 8}deg) rotateX(${py * -6}deg)`; };
  const queue = () => { if (!raf) raf = requestAnimationFrame(render); };
  window.addEventListener("scroll", () => { sy = Math.min(window.scrollY, 900); queue(); }, { passive: true });
  if (window.matchMedia("(pointer: fine)").matches) {
    hero.addEventListener("pointermove", (e) => {
      const r = hero.getBoundingClientRect();
      px = (e.clientX - r.left) / r.width - 0.5; py = (e.clientY - r.top) / r.height - 0.5; queue();
    });
    hero.addEventListener("pointerleave", () => { px = 0; py = 0; queue(); });
  }
}

/* ---------------- Brilho dos botões segue o cursor ---------------- */
function buttonGlow() {
  document.addEventListener("pointermove", (e) => {
    const b = (e.target as Element).closest?.<HTMLElement>(".btn");
    if (!b) return;
    const r = b.getBoundingClientRect();
    b.style.setProperty("--mx", `${e.clientX - r.left}px`);
    b.style.setProperty("--my", `${e.clientY - r.top}px`);
  }, { passive: true });
}

/* ---------------- Filtro de profissionais ---------------- */
function teamFilter() {
  const bar = $("[data-filter-bar]");
  const list = $("[data-filter-list]");
  if (!bar || !list) return;
  const chips = $$<HTMLButtonElement>("button[data-filter]", bar);
  const items = $$("li[data-areas]", list);
  const status = $("[data-filter-status]");
  const apply = (f: string) => {
    let shown = 0;
    for (const li of items) {
      const ok = f === "todos" || (li.dataset.areas ?? "").split(" ").includes(f);
      li.hidden = !ok;
      if (ok) shown++;
    }
    chips.forEach((c) => c.setAttribute("aria-pressed", String(c.dataset.filter === f)));
    if (status) status.textContent = `${shown} ${shown === 1 ? "profissional" : "profissionais"}`;
  };
  bar.addEventListener("click", (e) => {
    const chip = (e.target as Element).closest<HTMLButtonElement>("button[data-filter]");
    if (!chip) return;
    const f = chip.dataset.filter ?? "todos";
    const doc = document as Document & { startViewTransition?: (cb: () => void) => unknown };
    if (doc.startViewTransition && !reduceMotion) doc.startViewTransition(() => apply(f)); else apply(f);
  });
}

/* ---------------- Exercício de respiração ---------------- */
function breathe() {
  const stage = $("[data-breathe]");
  const btn = $<HTMLButtonElement>("[data-breathe-toggle]");
  if (!stage || !btn) return;
  const label = $("[data-breathe-label]", stage);
  const count = $("[data-breathe-count]", stage);
  const phases = [
    { id: "in", text: "Inspire", secs: 4 },
    { id: "hold", text: "Segure", secs: 4 },
    { id: "out", text: "Solte devagar", secs: 6 },
  ] as const;
  const CYCLES = 4;
  let timer = 0, tick = 0, running = false;
  const stop = (done = false) => {
    running = false; clearTimeout(timer); clearInterval(tick);
    stage.dataset.phase = "";
    if (label) label.textContent = done ? "Obrigado pela pausa" : "Pronto quando você estiver";
    if (count) count.textContent = done ? "Volte sempre que precisar" : "1 minuto · 4 ciclos";
    btn.textContent = done ? "Respirar de novo" : "Começar a respirar";
    btn.setAttribute("aria-pressed", "false");
  };
  const run = (cycle: number, idx: number) => {
    if (!running) return;
    if (cycle >= CYCLES) { stop(true); return; }
    const ph = phases[idx];
    stage.dataset.phase = ph.id;
    if (label) label.textContent = ph.text;
    let left = ph.secs;
    if (count) count.textContent = `${left}s · ciclo ${cycle + 1} de ${CYCLES}`;
    clearInterval(tick);
    tick = window.setInterval(() => { left--; if (left > 0 && count) count.textContent = `${left}s · ciclo ${cycle + 1} de ${CYCLES}`; }, 1000);
    timer = window.setTimeout(() => {
      const next = (idx + 1) % phases.length;
      run(next === 0 ? cycle + 1 : cycle, next);
    }, ph.secs * 1000);
  };
  btn.addEventListener("click", () => {
    if (running) { stop(); return; }
    running = true;
    btn.textContent = "Parar";
    btn.setAttribute("aria-pressed", "true");
    run(0, 0);
  });
}

/* ---------------- YouTube sob demanda (facade) ---------------- */
function youtube() {
  document.addEventListener("click", (e) => {
    const btn = (e.target as Element).closest<HTMLButtonElement>("[data-yt]");
    if (!btn) return;
    const id = btn.dataset.yt;
    const box = btn.parentElement;
    if (!id || !box) return;
    const iframe = document.createElement("iframe");
    iframe.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`;
    iframe.title = btn.getAttribute("aria-label") ?? "Vídeo do YouTube";
    iframe.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture";
    iframe.allowFullscreen = true;
    box.replaceChildren(iframe);
  });
  // pré-conecta ao passar o mouse
  let warmed = false;
  document.addEventListener("pointerover", (e) => {
    if (warmed || !(e.target as Element).closest?.("[data-yt]")) return;
    warmed = true;
    for (const href of ["https://www.youtube-nocookie.com", "https://i.ytimg.com", "https://www.google.com"]) {
      const l = document.createElement("link"); l.rel = "preconnect"; l.href = href; document.head.append(l);
    }
  });
}

/* ---------------- Mapa sob demanda ---------------- */
function map() {
  const btn = $<HTMLButtonElement>("[data-map]");
  if (!btn) return;
  btn.addEventListener("click", () => {
    const box = btn.closest(".map");
    if (!box) return;
    const iframe = document.createElement("iframe");
    iframe.src = btn.dataset.map ?? "";
    iframe.title = "Mapa: localização do Espaço Vital ZethA";
    iframe.loading = "lazy";
    iframe.referrerPolicy = "no-referrer-when-downgrade";
    box.append(iframe);
  });
}

/* ---------------- Galeria (lightbox com <dialog>) ---------------- */
function gallery() {
  const dlg = $<HTMLDialogElement>("#lightbox");
  const triggers = $$<HTMLButtonElement>("[data-lightbox]");
  if (!dlg || !triggers.length) return;
  const img = $<HTMLImageElement>("img", dlg);
  let i = 0;
  const show = (n: number) => {
    i = (n + triggers.length) % triggers.length;
    const t = triggers[i];
    if (img) { img.src = t.dataset.lightbox ?? ""; img.alt = $("img", t)?.getAttribute("alt") ?? ""; }
  };
  triggers.forEach((t, n) => t.addEventListener("click", () => { show(n); dlg.showModal(); }));
  $("[data-lb-prev]", dlg)?.addEventListener("click", () => show(i - 1));
  $("[data-lb-next]", dlg)?.addEventListener("click", () => show(i + 1));
  $("[data-lb-close]", dlg)?.addEventListener("click", () => dlg.close());
  dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });
  dlg.addEventListener("keydown", (e) => { if (e.key === "ArrowLeft") show(i - 1); if (e.key === "ArrowRight") show(i + 1); });
}

/* ---------------- Prateleira de produtos ---------------- */
function shelf() {
  for (const s of $$("[data-shelf]")) {
    const track = $(".shelf__track", s);
    if (!track) continue;
    const step = () => Math.max(track.clientWidth * 0.8, 240);
    $("[data-shelf-prev]", s)?.addEventListener("click", () => track.scrollBy({ left: -step(), behavior: reduceMotion ? "auto" : "smooth" }));
    $("[data-shelf-next]", s)?.addEventListener("click", () => track.scrollBy({ left: step(), behavior: reduceMotion ? "auto" : "smooth" }));
  }
}

/* ---------------- Pré-carregamento de páginas (fallback às Speculation Rules) ---------------- */
function prefetch() {
  if (HTMLScriptElement.supports?.("speculationrules") || lowData) return;
  const done = new Set<string>();
  const go = (a: HTMLAnchorElement) => {
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin || url.pathname === location.pathname || done.has(url.pathname)) return;
    done.add(url.pathname);
    const l = document.createElement("link"); l.rel = "prefetch"; l.href = url.pathname; document.head.append(l);
  };
  const handler = (e: Event) => { const a = (e.target as Element).closest?.<HTMLAnchorElement>("a[href]"); if (a) go(a); };
  document.addEventListener("pointerover", handler, { passive: true });
  document.addEventListener("touchstart", handler, { passive: true });
  document.addEventListener("focusin", handler);
}

/* ---------------- Atribuição (UTMs) e formulário de contato ---------------- */
const ATTR_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content", "gclid", "fbclid", "gbraid", "wbraid"];
const ATTR_STORE = "p12_attr";
function captureAttribution(): void {
  try {
    const p = new URLSearchParams(location.search);
    const utm: Record<string, string> = {};
    for (const k of ATTR_KEYS) { const v = p.get(k); if (v) utm[k] = v.slice(0, 200); }
    const ref = document.referrer && !document.referrer.startsWith(location.origin) ? document.referrer.slice(0, 300) : "";
    if (Object.keys(utm).length) {
      localStorage.setItem(ATTR_STORE, JSON.stringify({ utm, landing: (location.pathname + location.search).slice(0, 300), referrer: ref, ts: Date.now() }));
    } else if (ref && !localStorage.getItem(ATTR_STORE)) {
      localStorage.setItem(ATTR_STORE, JSON.stringify({ utm: {}, landing: location.pathname.slice(0, 300), referrer: ref, ts: Date.now() }));
    }
  } catch { /* storage blocked: ignore */ }
}
function getAttribution(): { utm: Record<string, string>; landing: string; referrer: string } {
  try {
    const a = JSON.parse(localStorage.getItem(ATTR_STORE) || "null");
    if (a && Date.now() - a.ts < 90 * 864e5) return { utm: a.utm || {}, landing: a.landing || "", referrer: a.referrer || "" };
  } catch { /* ignore */ }
  return { utm: {}, landing: "", referrer: "" };
}

function leadForm() {
  const form = $<HTMLFormElement>("#lead-form");
  if (!form) return;
  const err = $<HTMLElement>("#lf-erro")!;
  const f = (n: string) => form.elements.namedItem(n) as HTMLInputElement;
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const nome = f("nome").value.trim();
    const tel = f("telefone").value.trim();
    const bad: HTMLInputElement[] = [];
    if (nome.length < 2) bad.push(f("nome"));
    if (!telefoneBrasileiro(tel)) bad.push(f("telefone"));
    for (const n of ["nome", "telefone"]) f(n).setAttribute("aria-invalid", String(bad.includes(f(n))));
    if (bad.length) {
      err.textContent = bad[0].name === "nome" ? "Informe seu nome." : "Confira seu WhatsApp: informe um número válido com DDD.";
      err.hidden = false;
      bad[0].focus();
      return;
    }
    err.hidden = true;
    const interesse = f("interesse").value;
    const mensagem = f("mensagem").value.trim();
    const a = getAttribution();
    const body = JSON.stringify({
      formulario: "contato", nome, telefone: tel, website: f("website").value,
      campos: { Interesse: interesse, Mensagem: mensagem },
      pagina: location.pathname, landing: a.landing, referrer: a.referrer, utm: a.utm,
    });
    fetch("/api/lead", { method: "POST", headers: { "content-type": "application/json" }, body, keepalive: true }).catch(() => {});
    const text = `Olá! Vim pelo site do Espaço Vital ZethA.\nNome: ${nome}\nWhatsApp: ${tel}\nInteresse: ${interesse}` + (mensagem ? `\nMensagem: ${mensagem}` : "");
    window.open(`https://wa.me/${form.dataset.wa}?text=${encodeURIComponent(text)}`, "_blank", "noopener");
  });
}

header();
mobileNav();
reveal();
manifesto();
heroVideo();
crystal();
buttonGlow();
teamFilter();
breathe();
youtube();
map();
gallery();
shelf();
prefetch();
captureAttribution();
leadForm();
