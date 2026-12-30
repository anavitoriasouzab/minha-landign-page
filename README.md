<p align="center">
  <a href="https://anavitoriaweb.com.br"><img src="assets/og/compartilhar-v4.jpg" width="100%" alt="Marcas, sites e artes, por Ana Vitória, web designer em Manaus"></a>
</p>

# anavitoriaweb.com.br

Meu site de portfólio, onde apresento os principais projetos e como eu trabalho.

**[Ver no ar](https://anavitoriaweb.com.br)**

`HTML` `CSS` `JavaScript` `Cloudflare Workers`

## Destaques

- **Estudos de caso** de [CETAP](https://anavitoriaweb.com.br/projetos/cetap/), [Casa Pipo](https://anavitoriaweb.com.br/projetos/casa-pipo/), [Lívia Coranel](https://anavitoriaweb.com.br/projetos/coranel/) e [Espanica](https://anavitoriaweb.com.br/projetos/espanica/).
- **Design system próprio.** Cores, letras e espaçamentos vêm de tokens. Trocar a paleta é editar um arquivo.
- **Movimento igual no toque e no mouse.** Nada essencial depende de passar o cursor.
- **SEO e IA:** dados estruturados, sitemap e `llms.txt`.
- **Segurança:** um Worker aplica os cabeçalhos em todas as respostas e redireciona o `www`.

## Como rodar

```sh
npx wrangler dev
```

## Estrutura

```text
index.html         página inicial (home.css e home.js)
base.css, base.js  o que é comum a todas as páginas
projetos/          estudos de caso (case.css e case.js)
assets/            marca, fotos e imagens dos projetos
_ds/               tokens do design system
site-colors.css    papéis de cor do site
worker/index.js    cabeçalhos de segurança e redirecionamento
```

---

Feito por [Ana Vitória](https://anavitoriaweb.com.br) · [LinkedIn](https://linkedin.com/in/anavitoriadesouza) · [Instagram](https://instagram.com/anav_web)
