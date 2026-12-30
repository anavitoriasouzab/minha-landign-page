// Comum a todas as páginas: fundo de pontos, menu, títulos e o convite final.
// O CSS define o estado final; a classe "mov" no <html> (só quando há movimento permitido) liga o resto.
const Ana = (() => {
  const mov = document.documentElement.classList.contains('mov');
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const faixa = (p, a, b) => Math.min(1, Math.max(0, (p - a) / (b - a)));
  const suave = (t) => 1 - (1 - t) ** 3;
  const mescla = (a, b, t) => a + (b - a) * t;
  const cel = innerWidth < 760;

  /* Um relógio só para tudo o que acompanha a rolagem. "mede" roda de novo quando a tela muda de tamanho */
  const tarefas = [], medidas = [];
  let pedido = false;
  const quadro = () => { pedido = false; tarefas.forEach((f) => f(innerHeight, scrollY)); };
  const pede = () => { if (!pedido) { pedido = true; requestAnimationFrame(quadro); } };
  const aoRolar = (f, mede) => { tarefas.push(f); if (mede) { medidas.push(mede); mede(); } pede(); };
  const refaz = () => { medidas.forEach((f) => f()); pede(); };
  addEventListener('scroll', pede, { passive: true });
  ['resize', 'load'].forEach((e) => addEventListener(e, refaz));
  document.fonts?.ready.then(refaz);

  /* Quem usa letra maior no aparelho vê o texto maior. Os títulos gigantes já ocupam a tela inteira: a régua mede quanto a letra
     cresceu e o CSS desconta isso só neles (--letra), senão a frase quebra. Vale também enquanto a fonte ainda não chegou */
  const regua = document.createElement('i');
  regua.className = 'regua'; regua.setAttribute('aria-hidden', 'true'); regua.innerHTML = '<span>Me conta a sua ideia</span>';
  document.body.append(regua);
  const medeLetra = () => document.documentElement.style.setProperty('--letra', (regua.firstChild.getBoundingClientRect().width / 988).toFixed(4));
  medeLetra();
  new ResizeObserver(() => { medeLetra(); refaz(); }).observe(regua.firstChild);

  /* "on" entra quando a peça aparece e toca a animação do CSS uma vez */
  const olhos = {};
  const quandoVer = (s, parte = .2) => {
    if (!mov) return;
    olhos[parte] ??= new IntersectionObserver((v, o) => v.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('on'); o.unobserve(e.target); } }), { threshold: parte });
    $$(s).forEach((e) => olhos[parte].observe(e));
  };
  quandoVer('.tit');

  /* Fundo: um mar de pontos (o ponto da logo) que ondula devagar atrás das partes escuras */
  const fundo = $('.mar'), gl = fundo.getContext('webgl', { antialias: false, powerPreference: 'low-power' });
  const mar = gl && (() => {
    const VS = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
    const FS = `precision highp float;uniform vec2 T,M;uniform float t,d,y,f,m;uniform vec3 B,C;
float onda(vec2 p){p*=.0021;p.x+=.55*sin(p.y*1.7+t*.21)+.25*sin(p.y*3.1-t*.13);p.y+=.5*sin(p.x*1.4-t*.17)+.2*sin(p.x*3.3+t*.12);return .5+.5*sin(p.x*1.5+p.y*2.4+t*.1);}
void main(){vec2 p=vec2(gl_FragCoord.x,T.y-gl_FragCoord.y)/d;float g=13.;vec2 q=vec2(p.x,p.y+y);vec2 c=(floor(q/g)+.5)*g;
float s=pow(onda(c),3.);vec2 e=vec2(c.x,c.y-y);vec2 z=e*d/T;s*=T.x>T.y?mix(.1,1.,smoothstep(.35,1.,z.x)):mix(.12,1.,smoothstep(.3,1.,z.y));s=s*f+m*.3*exp(-dot(e-M,e-M)/22000.);
float r=g*(.05+.40*clamp(s,0.,1.));float k=smoothstep(r+.7/d,r-.7/d,length(q-c));
float o=k*clamp(.2+s*.85,0.,1.);gl_FragColor=vec4(mix(B,C,clamp(s*.38,0.,1.))*o,o);}`;
    const faz1 = (tipo, txt) => { const s = gl.createShader(tipo); gl.shaderSource(s, txt); gl.compileShader(s); return s; };
    const pr = gl.createProgram();
    gl.attachShader(pr, faz1(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, faz1(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null;
    gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'a'); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const u = Object.fromEntries(['T', 'M', 't', 'd', 'y', 'f', 'm', 'B', 'C'].map((n) => [n, gl.getUniformLocation(pr, n)]));
    const tinta = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
    [['B', '--brand'], ['C', '--lavender']].forEach(([n, v]) => {
      fundo.style.color = `var(${v})`; tinta.fillStyle = getComputedStyle(fundo).color; tinta.fillRect(0, 0, 1, 1);
      gl.uniform3fv(u[n], [...tinta.getImageData(0, 0, 1, 1).data].slice(0, 3).map((x) => x / 255));
    });
    const rato = { x: -999, y: -999, m: 0, q: 0 }, claros = $$('.claro,.fim'), forca = +(fundo.dataset.forca ?? .82);
    let W = 0, H = 0, D = 1, f = 1, fim1 = 0, folego = 1, lentos = 0, rolou = 0;
    const mede1 = () => { D = Math.min(innerWidth < 760 ? 1.25 : 1.5, devicePixelRatio || 1) * folego; W = fundo.clientWidth; H = fundo.clientHeight; fundo.width = W * D; fundo.height = H * D; gl.viewport(0, 0, fundo.width, fundo.height); };
    const pinta = (n) => {
      const quer = cel || scrollY < innerHeight * .7 ? forca : .3;
      f = mov ? f + (quer - f) * .05 : quer; rato.m += (rato.q - rato.m) * .06;
      gl.uniform2f(u.T, fundo.width, fundo.height); gl.uniform2f(u.M, rato.x, rato.y);
      gl.uniform1f(u.t, n / 1000 + 6); gl.uniform1f(u.d, D); gl.uniform1f(u.y, mov && !cel ? scrollY * .3 : 0); gl.uniform1f(u.f, f); gl.uniform1f(u.m, rato.m);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const roda1 = (n) => {
      requestAnimationFrame(roda1);
      const passo = n - fim1;
      if (passo < (cel ? 38 : 30)) return;
      fim1 = n;
      if (cel && (n - rolou < 200 || scrollY > innerHeight)) return;
      if (passo > 90 && passo < 900 && ++lentos > 24) { if (folego < .7) return; folego *= .7; lentos = 0; mede1(); }
      if (!claros.some((c) => { const b = c.getBoundingClientRect(); return b.top <= 0 && b.bottom >= innerHeight; })) pinta(n);
    };
    mede1(); addEventListener('resize', () => { if (fundo.clientWidth !== W || Math.abs(fundo.clientHeight - H) > 120) { mede1(); pinta(performance.now()); } });
    // no celular, os pontos ficam parados enquanto a pessoa rola e depois da abertura: a rolagem fica leve
    if (cel) {
      addEventListener('scroll', () => { rolou = performance.now(); }, { passive: true });
      aoRolar((vh, y) => fundo.classList.toggle('longe', y > vh * .7));
    }
    if (mov) {
      addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') { rato.x = e.clientX; rato.y = e.clientY; rato.q = 1; } }, { passive: true });
      document.documentElement.addEventListener('pointerleave', () => { rato.q = 0; });
      requestAnimationFrame(roda1);
    } else pinta(0);
    return true;
  })();
  if (!mar) fundo.remove();

  /* Menu: marca onde a pessoa está; no celular, a gaveta fecha sozinha e o topo sai da frente ao descer */
  const topo = $('.topo'), ab = $('.ab'), gaveta = $('.gaveta'), itens = $$('a', ab), daGaveta = $$('.gaveta>div>a');
  const partes = [['#projetos', 0], ['#mais', 0], ['#servicos', 1], ['.ferr', 1], ['#duvidas', 2], ['#fora', 3]].map(([s, i]) => [$(s), i]).filter(([e]) => e);
  const luz = $$('.claro'), roxo = $('.fim');
  const casa = +(ab.dataset.aqui ?? -1);
  let aqui = -2, ultimo = scrollY, abriu = 0;
  const desliza = (a) => { ab.style.setProperty('--v', a ? 1 : 0); if (a) { ab.style.setProperty('--x', a.offsetLeft + 'px'); ab.style.setProperty('--w', a.offsetWidth + 'px'); } };
  const onde = () => {
    const m = innerHeight * .45, y = scrollY, p = partes.find(([e]) => { const b = e.getBoundingClientRect(); return b.top <= m && b.bottom > m; }), k = p ? p[1] : casa;
    if (k !== aqui) { aqui = k; [itens, daGaveta].forEach((l) => l.forEach((a, i) => { if (i === k) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); })); desliza(itens[k]); }
    topo.classList.toggle('dia', luz.some((e) => { const b = e.getBoundingClientRect(); return b.top <= 42 && b.bottom > 42; }));
    if (roxo) { const b = roxo.getBoundingClientRect(); topo.classList.toggle('roxo', b.top <= 42 && b.bottom > 42); }
    if (gaveta.open && Math.abs(y - abriu) > 90) gaveta.open = false;
    if (Math.abs(y - ultimo) > 7) { topo.classList.toggle('some', y > ultimo && y > innerHeight * .6 && !gaveta.open); ultimo = y; }
  };
  itens.forEach((a) => ['pointerenter', 'focus'].forEach((v) => a.addEventListener(v, () => desliza(a))));
  ['pointerleave', 'focusout'].forEach((v) => ab.addEventListener(v, () => desliza(itens[aqui])));
  topo.addEventListener('focusin', () => topo.classList.remove('some'));
  gaveta.addEventListener('toggle', () => { abriu = scrollY; });
  gaveta.addEventListener('click', (e) => { if (e.target.closest('a')) gaveta.open = false; });
  addEventListener('pointerdown', (e) => { if (gaveta.open && !gaveta.contains(e.target)) gaveta.open = false; });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && gaveta.open) { gaveta.open = false; $('summary', gaveta).focus(); } });
  aoRolar(onde, () => desliza(itens[aqui]));

  /* Contato: a pessoa escreve a ideia (ou escolhe) e a mensagem do WhatsApp já sai pronta */
  const recado = $('.recado');
  if (recado) {
    const campo = $('textarea', recado), opcoes = $$('.opc', recado), zap = $('.btn', recado), livre = campo.placeholder;
    const [antes, texto] = zap.getAttribute('href').split('text='), inicio = decodeURIComponent(texto);
    let relogio = 0, i = 0, letras = 0, apaga = false, vezes = 0;
    campo.hidden = $('.opcs', recado).hidden = false;
    const monta = () => {
      const quer = opcoes.filter((b) => b.getAttribute('aria-pressed') === 'true').map((b) => b.dataset.m), ideia = campo.value.trim();
      const troca = (fim) => inicio.replace(/ e quero conversar.*/, fim);
      let frase = quer.length ? troca(` e preciso de ${new Intl.ListFormat('pt-BR').format(quer)}.`) : ideia ? troca('.') : inicio;
      if (ideia) frase += ` Minha ideia: ${ideia}`; else if (quer.length) frase += ' Podemos conversar?';
      zap.href = `${antes}text=${encodeURIComponent(frase)}`;
      zap.textContent = `${ideia || quer.length ? 'Mandar' : 'Chamar'} no WhatsApp`;
      zap.setAttribute('aria-label', `${zap.textContent}, abre em nova aba`);
    };
    // enquanto ninguém mexe, três exemplos se escrevem sozinhos, um de cada serviço
    const digita = () => {
      const ex = opcoes[i].dataset.ex;
      opcoes.forEach((b, k) => b.classList.toggle('vez', k === i));
      letras = Math.max(0, letras + (apaga ? -3 : 1));
      campo.placeholder = ex.slice(0, letras);
      let espera = apaga ? 14 : 30;
      if (!apaga && letras === ex.length) { if (++vezes === 6) { campo.placeholder = ex; return; } apaga = true; espera = 1500; }
      else if (apaga && !letras) { apaga = false; i = (i + 1) % 3; espera = 180; }
      relogio = setTimeout(digita, espera);
    };
    const para = () => { clearTimeout(relogio); relogio = -1; opcoes.forEach((b) => b.classList.remove('vez')); campo.placeholder = livre; };
    campo.addEventListener('focus', para, { once: true });
    campo.addEventListener('input', () => { campo.style.height = 'auto'; campo.style.height = `${campo.scrollHeight}px`; monta(); });
    opcoes.forEach((b) => b.addEventListener('click', () => { if (relogio !== -1) para(); b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'); monta(); }));
    quandoVer('.recado', .3);
    if (mov) new IntersectionObserver(([e]) => { if (relogio === -1 || vezes === 6) return; clearTimeout(relogio); if (e.isIntersecting) digita(); }, { threshold: .4 }).observe(recado);
  }

  return { mov, cel, $, $$, faixa, suave, mescla, aoRolar, pede, quandoVer };
})();
