/* Animação do gimbal em <canvas>, com fundo transparente.
   <div class="gimbal-trilho"><canvas data-gimbal="scroll" data-frames="frames/"></canvas></div>
   data-gimbal="scroll": o scroll controla os frames (o trilho define a duração)
   data-gimbal="auto":   toca uma vez quando aparece na tela */
(() => {
  const TOTAL = 134, FPS = 25, W = 820, H = 1224;
  const semMovimento = matchMedia('(prefers-reduced-motion: reduce)').matches;

  function iniciar(canvas) {
    const pasta = canvas.dataset.frames || 'frames/';
    const url = i => window.GIMBAL_FRAMES ? window.GIMBAL_FRAMES[i] : pasta + String(i + 1).padStart(3, '0') + '.webp';
    const ctx = canvas.getContext('2d');
    canvas.width = W; canvas.height = H;
    const imgs = new Array(TOTAL);
    let alvo = 0, atual = 0, desenhado = -1, rodando = false;

    const pronto = i => imgs[i] && imgs[i].complete && imgs[i].naturalWidth;
    function desenhar(i) {
      while (i > 0 && !pronto(i)) i--;          // ainda carregando: usa o anterior mais próximo
      if (!pronto(i) || i === desenhado) return;
      ctx.clearRect(0, 0, W, H);
      ctx.drawImage(imgs[i], 0, 0, W, H);
      desenhado = i;
    }
    function carregar() {
      for (let i = 0; i < TOTAL; i++) {
        const im = imgs[i] = new Image();
        im.onload = () => desenhar(Math.round(atual));
        im.src = url(i);
      }
    }
    if (semMovimento) {                          // acessibilidade: só o frame final
      atual = TOTAL - 1;
      const im = imgs[atual] = new Image();
      im.onload = () => desenhar(atual);
      im.src = url(atual);
      return;
    }

    // começa a baixar um pouco antes de aparecer
    const pre = new IntersectionObserver(e => {
      if (e.some(x => x.isIntersecting)) { pre.disconnect(); carregar(); }
    }, { rootMargin: '1000px' });
    pre.observe(canvas);

    if (canvas.dataset.gimbal === 'auto') {       // toca sempre que a seção entra na tela, e volta ao início ao sair
      let id = 0, tocando = false, tm = 0;
      const ver = new IntersectionObserver(e => e.forEach(x => {
        if (x.intersectionRatio >= .5 && !tocando) {
          tocando = true;
          clearTimeout(tm);
          tm = setTimeout(() => {
            const meu = ++id; let ini = null;
            const tick = t => {
              if (meu !== id) return;
              if (!imgs.length || !imgs.every((_, i) => pronto(i))) return requestAnimationFrame(tick);
              ini ??= t;
              atual = Math.min(TOTAL - 1, (t - ini) / 1000 * FPS);
              desenhar(Math.floor(atual));
              if (atual < TOTAL - 1) requestAnimationFrame(tick);
            };
            requestAnimationFrame(tick);
          }, 600 + (+canvas.dataset.atraso || 0));
        } else if (!x.isIntersecting && tocando) {
          tocando = false; id++; clearTimeout(tm); atual = 0; desenhar(0);
        }
      }), { threshold: [0, .5] });
      ver.observe(canvas);
      return;
    }

    const trilho = canvas;
    function passo() {                           // suaviza o movimento da roda do mouse
      atual += (alvo - atual) * .22;
      if (Math.abs(alvo - atual) < .05) atual = alvo;
      desenhar(Math.round(atual));
      if (atual !== alvo) requestAnimationFrame(passo); else rodando = false;
    }
    function medir() {
      const r = trilho.getBoundingClientRect();
      const ini = innerHeight * .95, fimTop = (innerHeight - r.height) / 2 + r.height * .1;   // sem travar a tela
      const p = Math.min(1, Math.max(0, (ini - r.top) / Math.max(1, ini - fimTop)));
      alvo = p * (TOTAL - 1);
      if (!rodando) { rodando = true; requestAnimationFrame(passo); }
    }
    addEventListener('scroll', medir, { passive: true });
    addEventListener('resize', medir);
    medir();
  }
  const ligar = () => document.querySelectorAll('canvas[data-gimbal]').forEach(iniciar);
  document.readyState === 'loading' ? addEventListener('DOMContentLoaded', ligar) : ligar();
})();
