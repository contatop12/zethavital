# Espaço Vital ZethA — site

Novo site de [zethavital.com.br](https://zethavital.com.br): HTML estático gerado em TypeScript, CSS e TS puros (sem framework), servido pelo **Cloudflare Workers** com Static Assets.

## Comandos

```bash
npm install
npm run build       # gera dist/ (45 páginas, sitemap, robots, llms.txt…)
npm run check       # typecheck + build + QA (H1, títulos, JSON-LD, links quebrados)
npm run dev         # build + wrangler dev (http://127.0.0.1:8787)
npm run deploy      # build + wrangler deploy
npm run media       # reotimiza imagens de media-src/ → public/img (só quando trocar fotos)
```

## Estrutura

| Caminho | O que é |
|---|---|
| `src/content/site.ts` | Dados institucionais (NAP, WhatsApp, CNPJ), menu, manifesto, FAQ da home |
| `src/content/data.ts` | Serviços, profissionais, artigos, produtos e cursos — **edite aqui o conteúdo** |
| `src/content/images.json` | Manifesto de imagens (gerado por `npm run media`) |
| `src/build/` | Gerador: `layout.ts` (head/header/footer), `pages.ts` (templates), `seo.ts` (JSON-LD, sitemap, robots, llms) |
| `src/client/main.ts` | Interações: menu, animações de scroll, filtro da equipe, respiração guiada, vídeo, galeria, YouTube/mapa sob demanda |
| `src/styles/main.css` | Estilos (tokens, componentes, responsivo, `prefers-reduced-motion`) |
| `src/worker/index.ts` | Worker: redireciona 301 as URLs antigas (`servico.php?servico=…` etc.) para as novas |
| `media-src/` | Originais: fotos do site antigo, vídeo, render 3D (`3d/ametista.png` + script Blender) |
| `public/` | Arquivos estáticos otimizados (AVIF/WebP, vídeo MP4/WebM, fontes, ícones) |

### Adicionar um profissional
1. Coloque a foto em `media-src/img/profissionais/<slug>.jpg` e rode `npm run media`.
2. Adicione o objeto em `PROFISSIONAIS` (`src/content/data.ts`) e, se for o caso, o slug em `profissionais` do serviço.
3. `npm run check` e `npm run deploy`.

## SEO / GEO / AEO
- Title, description, canonical, Open Graph e Twitter Card únicos por página.
- JSON-LD: `MedicalBusiness`/`LocalBusiness`, `WebSite`, `Service`, `Person`, `ProfilePage`, `BlogPosting`, `Product`, `FAQPage`, `BreadcrumbList`, `VideoObject`.
- Blocos “Em resumo” (answer capsules) e FAQs visíveis nas páginas de serviço.
- `sitemap.xml` (com imagens), `robots.txt` (buscadores e bots de IA liberados), `llms.txt` e `llms-full.txt`.
- URLs antigas em PHP redirecionam com 301 para as novas.

## Performance
- Imagens AVIF + WebP responsivas com `width/height` (sem CLS); vídeo do hero 2,6 MB → 256–455 KB (WebM), carregado só depois da página, pausado fora da tela e desligado com *reduced motion* ou economia de dados.
- Fontes self-hosted (woff2) com preload e fallback métrico.
- CSS ~7 KB e JS ~3 KB (gzip). YouTube e Google Maps só carregam no clique.
- Speculation Rules (pré-renderização das páginas internas) + prefetch no hover como fallback.
- Cabeçalhos de cache e segurança (CSP, HSTS etc.) em `dist/_headers` (gerado no build).

## Deploy
`npm run deploy` publica em `zethavital.<subdomínio>.workers.dev`. Para usar o domínio próprio, descomente `routes` em `wrangler.jsonc` (isso substitui o site atual).

---
Desenvolvido por [P12 Digital](https://p12digital.com.br/).
