// Só das páginas dos projetos. O fundo, o menu, os títulos e o convite final ficam em ../base.js.
(() => {
  const { mov, $, $$, faixa, suave, mescla, aoRolar, quandoVer } = Ana;

  /* Antes e depois: arrastar com o mouse, com o dedo ou pelas setas do teclado */
  $$('.c-ad').forEach((c) => {
    const barra = $('input', c);
    let mexeu = false, toque = null;
    const poe = (v) => { const p = Math.min(96, Math.max(4, v)); c.style.setProperty('--p', p); barra.value = p; };
    const leva = (e) => { mexeu = true; const b = c.getBoundingClientRect(); poe((e.clientX - b.left) / b.width * 100); };
    // no toque, só anda quando o dedo vai para o lado; assim rolar a página por cima não mexe na divisória
    c.addEventListener('pointerdown', (e) => { c.setPointerCapture(e.pointerId); toque = e.pointerType === 'touch' ? e.clientX : null; if (toque === null) leva(e); });
    c.addEventListener('pointermove', (e) => {
      if (!c.hasPointerCapture(e.pointerId) || (toque !== null && Math.abs(e.clientX - toque) < 8)) return;
      toque = null;
      leva(e);
    });
    c.addEventListener('click', leva);
    barra.addEventListener('input', () => { mexeu = true; poe(+barra.value); });
    if (mov) aoRolar((vh) => {
      const b = c.getBoundingClientRect();
      if (!mexeu && b.top < vh && b.bottom > 0) poe(mescla(96, 50, suave(faixa(vh - b.top, vh * .2, vh * .6))));
    });
  });

  if (!mov) return;
  quandoVer('.c-img', .1);

  /* A marca abre conforme a rolagem */
  const capa = $('.c-capa');
  aoRolar((vh, y) => { const b = capa.getBoundingClientRect(); if (b.bottom > 0) capa.style.setProperty('--k', suave(faixa(y, 0, (capa.offsetTop - vh * .12) * .7))); });

  /* Posts em alturas diferentes */
  const posts = $('.c-posts');
  if (posts) aoRolar((vh) => {
    const b = posts.getBoundingClientRect();
    if (b.top < vh && b.bottom > 0) { const t = faixa(vh - b.top, 0, vh + b.height) - .5; $$('img', posts).forEach((i, n) => i.style.setProperty('--y', t * [-90, 60, -150][n])); }
  });

  /* O site do cliente passa dentro da tela */
  const site = $('.c-site');
  if (site) {
    const telas = $$('.c-nav>div,.c-fone>div', site).map((d) => [$('img', d), d]);
    const palco = $('.c-telas', site);
    aoRolar((vh) => {
      const b = site.getBoundingClientRect();
      if (b.top > vh || b.bottom < 0) return;
      const t = faixa(-b.top, vh * -.1, b.height - vh), fim = palco.getBoundingClientRect().bottom;
      telas.forEach(([img, d]) => { const v = Math.min(d.parentElement.offsetHeight, fim - d.getBoundingClientRect().top); img.style.transform = `translateY(${-Math.max(0, img.offsetHeight - v) * t}px)`; });
    });
  }
})();
