# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Preferências do projeto

- Nunca usar travessões (— ou –) em nenhum texto. Preferir vírgula, dois pontos ou frases separadas.
- Copy em pt-BR, voz de "eu" para "você", tom confiante e quieto, sem hype e sem emoji.
- Não citar quantidade de projetos publicados. Falar apenas em "principais projetos".
- Direção visual: dark/violeta do design system anav.souzab v2 (noite, violeta, lavanda, névoa, bruma; amarelo só em detalhes). Cores vêm só dos tokens em _ds/*/tokens/colors.css; nunca colocar hex fixo no index.html, no 404.html ou em projetos/. Para trocar a paleta, editar apenas esse arquivo.
- Priorizar linguagem minimalista, objetiva e clara, compreensível por todos;

## Comandos

Não há package.json, build, lint nem testes. O site é estático e o deploy é pela Cloudflare (Workers com arquivos estáticos, config em `wrangler.jsonc`).

- Servir localmente: `npx wrangler dev` (roda o `worker/index.js` na frente dos arquivos da raiz). Abrir o `index.html` direto no navegador também funciona para ver o layout, mas sem os cabeçalhos do worker e sem abrir os links de pasta (`projetos/cetap/`). A home precisa de internet: o `support.js` carrega o React do unpkg.
- Publicar: `npx wrangler deploy`.

## Arquitetura

- Domínio `anavitoriaweb.com.br`. A raiz do repositório inteira é o diretório de assets. São dois tipos de página:
  - Home (`index.html`): usa o runtime de componentes descrito abaixo.
  - Cases (`projetos/<nome>/index.html`) e `404.html`: HTML puro, sem o runtime. Os cases dividem `projetos/case.css` e `projetos/case.js` (entrada animada dos frames), usam caminhos relativos `../../` e formam um ciclo pelo link "Próximo projeto": cetap, casa-pipo, coranel, espanica, cetap.
- `.assetsignore` define o que NÃO vai ao ar (uploads, capturas, zips, readme e manifest do `_ds`, worker, CLAUDE.md). Arquivo novo que não deve ser público precisa entrar ali; `.gitignore` é separado.
- `worker/index.js` roda antes dos assets (`run_worker_first`): redireciona `www.` para o domínio principal (301) e define os cabeçalhos de segurança em toda resposta. Mudanças de CSP, HSTS etc. são feitas lá, não em meta tags. Se a CSP passar a restringir scripts ou estilos, liberar unpkg (React) e Google Fonts.
- `index.html` usa um runtime de componentes próprio: o corpo fica em `<x-dc>` com `<helmet>` (estilos e `ds-base.js`), e a lógica em `<script type="text/x-dc">` como `class Component extends DCLogic` (constelação, hero, menu, filtro de projetos, movimento na rolagem, FAQ). Os `{{ nome }}` do HTML vêm do `renderVals()` dessa classe. `support.js` é esse runtime, GERADO ("do not edit", vem de `dc-runtime`, que não está neste repositório): não editar à mão.
- Cadeia de cores: `_ds/anav-souzab-design-system-*/tokens/colors.css` (hex base) → `site-colors.css` (papéis do site como `--brand`, `--lavender`, `--ink-0`, via `var()` e `color-mix`) → `index.html`, `404.html` e `projetos/case.css`. A única cor fixa permitida fora dos tokens é `--proj-cetap` em `site-colors.css`, identidade do cliente no portfólio. Exceção técnica: `<meta name="theme-color" content="#090315">` no `index.html`, no `404.html` e em cada case precisa de hex literal (meta não aceita `var()`); ao trocar a cor de fundo, atualizar todos à mão.
- Estilos de seção são majoritariamente inline no HTML. `style-hover="..."` é atributo do runtime (estado de hover), não CSS padrão. Atributos `data-*` (`data-filtro`, `data-cat`, `data-ver`, `data-rola`, `data-desliza`, `data-hero-projetos`, `data-carta-*` etc.) são ganchos da `class Component` e do CSS; ao renomear um, procurar o uso nos dois.
- Movimento: tom sério e fluido, sem quique nem giro, e sempre igual no toque e no mouse (nada essencial depende de hover). O motor é `setupMovimento()`: `data-ver` revela uma vez ao entrar na tela (recebe `data-visto`), `data-rola` rola a captura do site dentro da tela, `data-desliza="N"` desloca N px. A pilha de projetos (`.pilha`) é `position:sticky`, então as posições são medidas em `medir()`; mudou o layout por script, chamar `this._medir()`. Movimento reduzido mostra tudo no estado final.
- `ds-base.js` injeta no runtime os CSS de tokens do design system e `_ds_bundle.js`. O caminho `base` dentro dele aponta para a pasta `_ds/<nome>`; se a pasta for renomeada, editar essa linha e também os `<link>` do `404.html` e de cada case, que apontam direto para os tokens.
- SEO e IA precisam acompanhar mudanças de conteúdo ou URL: JSON-LD e `canonical` no `<head>` do `index.html` e de cada case, `sitemap.xml`, `robots.txt`, `llms.txt` e imagem de compartilhamento em `assets/og/` (os cases usam a própria capa). O FAQ existe em três lugares: HTML visível, JSON-LD do `index.html` e `llms.txt`.
- Imagens da marca em `assets/marca/` (SVG + PNGs gerados), fotos em `assets/photos/`, projetos do portfólio em `assets/projects/` no padrão `<projeto>-<tema>.webp` (1200px, usado nos cases) e `<projeto>-<tema>-800.webp` (800px, usado na home e no `srcset` dos cases). O tema `capa` é a imagem do hero e da abertura do case. `<projeto>-tela-desktop.webp` (1000px de largura) e `<projeto>-tela-celular.webp` (440px) são capturas longas do site do cliente, usadas nos painéis da home; `espanica-post-N.webp` são os posts avulsos. Os arquivos antigos `-desktop` e `-celular` não são usados por nenhuma página.
- `portfolio/` (raiz) guarda capturas brutas dos projetos e está no `.assetsignore`, então não vai ao ar. Ao aproveitar uma imagem, otimizar e salvar em `assets/projects/` no padrão acima.
- Ao adicionar ou alterar um projeto do portfólio:
  - Na home, um painel na `.pilha` (projetos com case) ou na lista `.mais` (só link externo), com `data-cat` combinando com os `data-filtro` das abas (`identidade`, `sites`, `redes`). O hero (`data-hero-projetos`) mostra só uma seleção das capas, com `data-nome` e `data-tipo`.
  - Se tiver case: a página em `projetos/<nome>/`, o ciclo "Próximo projeto" e o `sitemap.xml`. Sem case, o cartão abre o site do cliente em nova aba.
  - Sempre: `llms.txt`.
- Material de trabalho, fora do ar e sem relação com o site: `uploads/`, `Claude outputs/` e, quando existirem localmente, `atualização/` e arquivos `.zip`. Não editar nem publicar; já estão no `.assetsignore` (e `atualização/` e `*.zip` também no `.gitignore`).
