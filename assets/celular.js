/* Animação do celular em <canvas>, com fundo transparente.
   data-celular="scroll": o scroll controla | data-celular="auto": toca uma vez ao aparecer */
(() => {
  const W = 1536, H = 1024;               // imagem final
  const DX = 285, DY = 340;               // de onde o celular vem, ao longo do próprio eixo
  const S = .6;                           // resolução interna do canvas (mais leve, ainda nítido no tamanho da tela)
  const DURACAO = 1600;                   // ms, só no modo auto
  const NOMES = ['frente', 'sombra', 'costas', 'final'];
  const suave = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;

  function quandoEntrar(canvas, fn) {              // espera a seção ganhar a classe "entrou" (início do fade in)
    const sec = canvas.closest('.captacao');
    if (!sec || sec.classList.contains('entrou')) return fn();
    const mo = new MutationObserver(() => { if (sec.classList.contains('entrou')) { mo.disconnect(); fn(); } });
    mo.observe(sec, { attributes: true, attributeFilter: ['class'] });
  }
  function iniciar(canvas) {
    const pasta = canvas.dataset.imagens || 'celular/';
    const ctx = canvas.getContext('2d');
    canvas.width = Math.round((W + DX) * S); canvas.height = Math.round((H + DY) * S);   // espaço extra para o celular entrar
    const tmp = document.createElement('canvas');
    tmp.width = Math.round(W * S); tmp.height = Math.round(H * S);
    const tx = tmp.getContext('2d');
    const img = {};
    let alvo = 0, atual = 0, ok = false, rodando = false;

    let fim = false;
    const sc = {};                                    // cópias já reduzidas, para desenhar leve a cada quadro
    function desenhar(p) {
      if (!ok) return;
      if ((p >= 1) !== fim) { fim = p >= 1; canvas.dispatchEvent(new CustomEvent(fim ? 'celular:fim' : 'celular:volta')); }
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (p >= 1) return ctx.drawImage(sc.final, 0, 0);
      const k = 1 - suave(Math.min(1, p / .95)), x = DX * k * S, y = DY * k * S;
      tx.globalCompositeOperation = 'source-over';
      tx.clearRect(0, 0, tmp.width, tmp.height);
      tx.drawImage(sc.frente, 0, 0);
      tx.globalCompositeOperation = 'source-atop';  // sombra só em cima do outro celular
      tx.drawImage(sc.sombra, x, y);
      ctx.drawImage(tmp, 0, 0);
      ctx.drawImage(sc.costas, x, y);
      if (p > .95) {                                // encaixa na imagem final exata
        ctx.globalAlpha = (p - .95) / .05;
        ctx.drawImage(sc.final, 0, 0);
        ctx.globalAlpha = 1;
      }
    }
    const carregar = Promise.all(NOMES.map(n => new Promise((res, rej) => {
      const im = img[n] = new Image();
      im.onload = res; im.onerror = () => rej(new Error('Imagem não encontrada: ' + im.src));
      im.src = window.CELULAR_IMAGENS ? window.CELULAR_IMAGENS[n] : pasta + n + '.webp';
    }))).then(() => {
      NOMES.forEach(n => {
        const c = document.createElement('canvas');
        c.width = Math.round(W * S); c.height = Math.round(H * S);
        c.getContext('2d').drawImage(img[n], 0, 0, c.width, c.height);
        sc[n] = c;
      });
      ok = true; desenhar(atual);
    });
    carregar.catch(e => console.error(e));
    canvas.pronto = carregar;


    if (canvas.dataset.celular === 'auto') {      // toca uma vez, junto com o fade in da seção
      const comecar = () => carregar.then(() => setTimeout(() => {
        const t0 = performance.now();
        const tick = t => {
          desenhar(atual = Math.min(1, (t - t0) / DURACAO));
          if (atual < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      }, +canvas.dataset.atraso || 0), () => {});
      quandoEntrar(canvas, comecar);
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
