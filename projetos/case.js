// Cada frame do case entra vazio, como no Figma, e a imagem preenche quando chega na tela.
// A classe "anima" é colocada no <head> de cada página, só quando há movimento permitido.
(() => {
  if (!document.documentElement.classList.contains('anima')) return;
  const frames = document.querySelectorAll('.frame');
  const io = new IntersectionObserver((itens) => {
    itens.forEach((item) => {
      if (!item.isIntersecting) return;
      item.target.classList.add('entrou');
      io.unobserve(item.target);
    });
  }, { rootMargin: '0px 0px -15% 0px', threshold: 0.15 });
  frames.forEach((f) => io.observe(f));
})();
