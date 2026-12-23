/* Animação do celular em <canvas>, com fundo transparente.
   data-celular="scroll": o scroll controla | data-celular="auto": toca uma vez ao aparecer */
(() => {
  const W = 1536, H = 1024;               // imagem final
  const DX = 570, DY = 675;               // de onde o celular vem, ao longo do próprio eixo
  const DURACAO = 1600;                   // ms, só no modo auto
  const NOMES = ['frente', 'sombra', 'costas', 'final'];
  const suave = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;

  function iniciar(canvas) {
    const pasta = canvas.dataset.imagens || 'celular/';
    const ctx = canvas.getContext('2d');
    canvas.width = W + DX; canvas.height = H + DY;   // espaço extra para o celular entrar
    const tmp = document.createElement('canvas');
    tmp.width = W; tmp.height = H;
    const tx = tmp.getContext('2d');
    const img = {};
    let alvo = 0, atual = 0, ok = false, rodando = false;

    let fim = false;
    function desenhar(p) {
      if (!ok) return;
      if ((p >= 1) !== fim) { fim = p >= 1; canvas.dispatchEvent(new CustomEvent(fim ? 'celular:fim' : 'celular:volta')); }
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (p >= 1) return ctx.drawImage(img.final, 0, 0);
      const k = 1 - suave(Math.min(1, p / .95)), x = DX * k, y = DY * k;
      tx.globalCompositeOperation = 'source-over';
      tx.clearRect(0, 0, W, H);
      tx.drawImage(img.frente, 0, 0);
      tx.globalCompositeOperation = 'source-atop';  // sombra só em cima do outro celular
      tx.drawImage(img.sombra, x, y);
      ctx.drawImage(tmp, 0, 0);
      ctx.drawImage(img.costas, x, y);
      if (p > .95) {                                // encaixa na imagem final exata
        ctx.globalAlpha = (p - .95) / .05;
        ctx.drawImage(img.final, 0, 0);
        ctx.globalAlpha = 1;
      }
    }
    const carregar = Promise.all(NOMES.map(n => new Promise((res, rej) => {
      const im = img[n] = new Image();
      im.onload = res; im.onerror = () => rej(new Error('Imagem não encontrada: ' + im.src));
      im.src = window.CELULAR_IMAGENS ? window.CELULAR_IMAGENS[n] : pasta + n + '.webp';
    }))).then(() => { ok = true; desenhar(atual); });
    carregar.catch(e => console.error(e));

    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { atual = 1; carregar.then(() => desenhar(1)); return; }

    if (canvas.dataset.celular === 'auto') {      // toca sempre que a seção entra na tela, e volta ao início ao sair
      let id = 0, tocando = false, tm = 0;
      const ver = new IntersectionObserver(e => e.forEach(x => {
        if (x.intersectionRatio >= .5 && !tocando) {
          tocando = true;
          carregar.then(() => {
            clearTimeout(tm);
            tm = setTimeout(() => {
              const meu = ++id, t0 = performance.now();
              const tick = t => {
                if (meu !== id) return;
                desenhar(atual = Math.min(1, (t - t0) / DURACAO));
                if (atual < 1) requestAnimationFrame(tick);
              };
              requestAnimationFrame(tick);
            }, 600 + (+canvas.dataset.atraso || 0));
          }, () => {});
        } else if (!x.isIntersecting && tocando) {
          tocando = false; id++; clearTimeout(tm); atual = 0; desenhar(0);
        }
      }), { threshold: [0, .5] });
      ver.observe(canvas.parentElement);
      return;
    }

    const trilho = canvas.parentElement;
    function passo() {
      atual += (alvo - atual) * .18;
      if (Math.abs(alvo - atual) < .0008) atual = alvo;
      desenhar(atual);
      if (atual !== alvo) requestAnimationFrame(passo); else rodando = false;
    }
    function medir() {
      const r = trilho.getBoundingClientRect();   // sem travar a tela: começa ao entrar, termina com a caixa quase centralizada
      const ini = innerHeight * .95, fimTop = (innerHeight - r.height) / 2 + r.height * .1;
      alvo = Math.min(1, Math.max(0, (ini - r.top) / Math.max(1, ini - fimTop)));
      if (!rodando) { rodando = true; requestAnimationFrame(passo); }
    }
    addEventListener('scroll', medir, { passive: true });
    addEventListener('resize', medir);
    medir();
  }
  const ligar = () => document.querySelectorAll('canvas[data-celular]').forEach(iniciar);
  document.readyState === 'loading' ? addEventListener('DOMContentLoaded', ligar) : ligar();
})();
