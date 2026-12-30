// Só da página inicial. O fundo, o menu, os títulos e o convite final ficam em base.js.
// O CSS define o estado final; o que está depois de "if (!mov) return" só roda quando há movimento permitido.
(() => {
  const { mov, cel, $, $$, faixa, suave, mescla, aoRolar, pede, quandoVer } = Ana;

  /* Ferramentas: um fio do centro até cada nome */
  const anel = $('.anel'), fios = $('.fios');
  const ligaFios = () => {
    const b = anel.getBoundingClientRect();
    fios.setAttribute('viewBox', `0 0 ${b.width} ${b.height}`);
    fios.innerHTML = $$('li', anel).map((li, i) => {
      const x = li.offsetLeft, y = li.offsetTop + ($('i', li).offsetHeight - li.offsetHeight) / 2, d = `M${b.width / 2} ${b.height / 2}L${x} ${y}`;
      return `<path pathLength="1" style="--i:${i}" d="${d}"/><path class="pulso" pathLength="1" style="--i:${i}" d="${d}"/>`;
    }).join('');
  };
  aoRolar(() => {}, ligaFios);

  /* Dúvidas: a pessoa toca na pergunta e a resposta chega como numa conversa */
  const duv = $('.duv'), conversa = $('.conversa'), pares = $$('.par'), botoes = $$('.perg button'), dig = document.createElement('p');
  dig.className = 'r dig'; dig.setAttribute('aria-hidden', 'true'); dig.innerHTML = '<i></i><i style="--i:1"></i><i style="--i:2"></i>';
  duv.classList.add('vivo');
  let espera = 0;
  const desce = () => conversa.scrollTo({ top: conversa.scrollHeight, behavior: mov ? 'smooth' : 'auto' });
  const pergunta = (i) => {
    const p = pares[i];
    clearTimeout(espera); dig.remove(); $$('.pensa', conversa).forEach((x) => x.classList.remove('pensa'));
    conversa.append(p); p.classList.add('foi');
    botoes.forEach((b, k) => { b.classList.toggle('agora', k === i); if (k === i) b.classList.add('ja'); });
    if (mov) { p.classList.add('pensa'); p.append(dig); espera = setTimeout(() => { dig.remove(); p.classList.remove('pensa'); desce(); }, 600); }
    desce();
  };
  botoes.forEach((b, i) => b.addEventListener('click', () => { conversa.setAttribute('aria-live', 'polite'); pergunta(i); }));
  new IntersectionObserver(([e], o) => { if (e.isIntersecting) { o.disconnect(); if (!$('.foi', conversa)) pergunta(0); } }, { threshold: .5 }).observe($('.chat'));

  if (!mov) return;
  quandoVer('.cart', .3); quandoVer('.anel,.gosto');

  /* O ponto da logo: abre a página com a foto e encolhe até virar o ponto final do título */
  const bola = $('.bola'), alvo = $('.frase .pt');
  let P = null;
  const medeBola = () => {
    const pag = (e) => { let x = 0, y = 0, n = e; while (n) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; } return [x + e.offsetWidth / 2, y + e.offsetHeight / 2]; };
    const a = pag(bola), b = pag(alvo);
    P = { dx: b[0] - a[0], dy: b[1] - a[1], k: alvo.offsetWidth / bola.offsetWidth, s: b[1] - innerHeight * .5 };
  };

  /* Abertura: marcas, sites e artes se revezam (três voltas) e o trabalho em volta troca junto */
  const capa = $('.capa'), linhas = $$('.lin', capa);
  let vez = 0, relogio = 0;
  const mostra = (k) => { capa.dataset.k = k; };
  const anda = () => { if (scrollY < innerHeight * .5 && !document.hidden) mostra(++vez % 3); if (vez < 9) relogio = setTimeout(anda, 2400); };
  relogio = setTimeout(anda, 2600);
  linhas.forEach((l, k) => ['pointerenter', 'click'].forEach((ev) => l.addEventListener(ev, () => { clearTimeout(relogio); vez = k; mostra(k); relogio = setTimeout(anda, 4000); })));
  capa.addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse') return; capa.style.setProperty('--mx', (e.clientX / innerWidth * 2 - 1).toFixed(3)); capa.style.setProperty('--my', (e.clientY / innerHeight * 2 - 1).toFixed(3)); }, { passive: true });

  /* Palavras que acendem */
  const texto = $('.frase p'), palavras = texto.textContent.split(' ').map((x) => { const s = document.createElement('span'); s.textContent = x; return s; });
  texto.replaceChildren(...palavras.flatMap((s) => [s, ' ']));

  const cartoes = $$('.cart'), roda = $('.roda'), aro = $('.aro'), faz = $$('.faz li');
  const insta = $('.insta'), trilho = $('.trilho');
  const sombras = cartoes.map((c) => { const i = document.createElement('i'); i.className = 'som'; c.append(i); return i; });
  let giro = -1;
  aoRolar((vh, y) => {
    if (y < P.s + vh) {
      const t = faixa(y, 0, P.s), k = t * t * (3 - 2 * t);
      bola.style.transform = t ? `translate(${P.dx * k}px,${P.dy * t}px) scale(${mescla(1, P.k, suave(faixa(t, 0, .92)))})` : '';
      bola.style.setProperty('--v', 1 - faixa(t, .3, .62));
    }
    const r = texto.getBoundingClientRect();
    if (r.top < vh && r.bottom > -vh) { const t = faixa(vh * .9 - r.top, 0, vh * .4) * (palavras.length + 3); palavras.forEach((s, i) => { s.style.opacity = .16 + .84 * faixa(t, i, i + 3); }); }
    cartoes.forEach((c, i) => {
      const n = cartoes[i + 1];
      if (!n) return;
      const t = faixa(1 - (n.offsetTop - c.offsetTop - 0) / c.offsetHeight, 0, 1);
      c.style.transform = t ? `scale(${1 - .055 * t})` : '';
      sombras[i].style.opacity = .55 * t;
    });
    const g = roda.getBoundingClientRect();
    if (g.top < vh && g.bottom > 0) {
      const t = faixa(-g.top, -vh * .4, g.height - vh);
      giro = giro < 0 || cel ? t : giro + (t - giro) * .26;
      if (Math.abs(giro - t) > .0005) pede(); else giro = t;
      aro.style.setProperty('--a', `calc(var(--p)*${mescla(.55, -3.1, giro)})`);
    }
    const w = insta.getBoundingClientRect();
    if (w.top < vh && w.bottom > 0) trilho.style.transform = `translateX(${-(trilho.offsetWidth - innerWidth) * faixa(vh - w.top, vh * .25, vh + w.height * .85)}px)`;
    const z = faz[0].parentElement.getBoundingClientRect();
    if (z.top < vh * 1.2 && z.bottom > -vh * .2) faz.forEach((li) => { const q = li.getBoundingClientRect(); li.style.opacity = 1 - .88 * suave(faixa(Math.abs(q.top + q.height / 2 - vh / 2), q.height * .4, q.height * 1.3)); });
  }, medeBola);
})();
