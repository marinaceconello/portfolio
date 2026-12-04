// entrada de imagens e vídeos: fade in up simples; os que aparecem juntos sobem um de cada vez
const observador = new IntersectionObserver((entradas) => {
  const visiveis = entradas.filter(e => e.isIntersecting).map(e => e.target);
  visiveis.sort((a, b) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING) ? -1 : 1);
  visiveis.forEach((el, i) => {
    const passo = el.matches('.reel-card, .video-card') ? 0.2 : 0.06;
    const atraso = i * passo;
    el.style.animationDelay = atraso + 's';
    el.classList.add('visivel');
    observador.unobserve(el);
    setTimeout(() => {
      el.classList.remove('surge', 'visivel');
      el.style.animationDelay = '';
    }, atraso * 1000 + 700);
  });
}, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
document.querySelectorAll('.surge').forEach((el) => observador.observe(el));

/* nomes dos arquivos: prefixo + número (com zeros à esquerda se precisar) + extensão */
const EXTS = ['jpg', 'jpeg', 'png', 'webp'];
function caminho(prefixo, n, pad, ext){ return encodeURI(prefixo + String(n).padStart(pad, '0') + '.' + ext); }

/* capas: usam o slide 1 de cada manual */
document.querySelectorAll('img[data-capa-prefixo]').forEach((img) => {
  const pre = img.dataset.capaPrefixo, pad = parseInt(img.dataset.capaPad || '1', 10);
  let t = 0;
  img.onerror = () => { t++; if (t < EXTS.length) img.src = caminho(pre, 1, pad, EXTS[t]); };
  img.src = caminho(pre, 1, pad, EXTS[0]);
});

/* Carrossel dos manuais (Behance): lê slides de media/behance/, clique na imagem abre o Behance */
document.querySelectorAll('.behance-modal').forEach((modal) => {
  const slidesEl = modal.querySelector('.slides');
  const contador = modal.querySelector('.contador');
  const prefixo = modal.dataset.prefixo, pad = parseInt(modal.dataset.pad || '1', 10), max = parseInt(modal.dataset.max, 10), link = modal.dataset.link;
  let slides = [], atual = 0, carregado = false;

  function mostrar(i){
    if (!slides.length) return;
    atual = (i + slides.length) % slides.length;
    slides.forEach((s, k) => s.classList.toggle('ativo', k === atual));
    contador.textContent = (atual + 1) + ' / ' + slides.length;
  }
  function carregar(){
    if (carregado) return; carregado = true;
    let pendentes = max;
    for (let n = 1; n <= max; n++){
      const img = new Image();
      img.alt = 'Slide ' + n;
      img.onload = () => {
        const d = document.createElement('div'); d.className = 'slide'; d.dataset.ordem = n;
        const a = document.createElement('a'); a.href = link; a.target = '_blank'; a.rel = 'noopener';
        a.appendChild(img); d.appendChild(a); slides.push(d);
        fim();
      };
      let t = 0;
      img.onerror = () => { t++; if (t < EXTS.length) img.src = caminho(prefixo, n, pad, EXTS[t]); else fim(); };
      img.src = caminho(prefixo, n, pad, EXTS[0]);
    }
    function fim(){
      if (--pendentes) return;
      slides.sort((x, y) => x.dataset.ordem - y.dataset.ordem);
      if (!slides.length){
        slidesEl.innerHTML = '<p class="slide-aviso">Slides ainda não adicionados. <a href="' + link + '" target="_blank" rel="noopener">Ver no Behance</a></p>';
        modal.querySelectorAll('.seta').forEach(b => b.style.display = 'none');
        return;
      }
      slides.forEach(s => slidesEl.appendChild(s));
      mostrar(0);
    }
  }
  new MutationObserver(() => { if (modal.classList.contains('aberto')) carregar(); })
    .observe(modal, { attributes: true, attributeFilter: ['class'] });
  modal.querySelector('.ant').onclick = () => mostrar(atual - 1);
  modal.querySelector('.prox').onclick = () => mostrar(atual + 1);
  document.addEventListener('keydown', (e) => {
    if (!modal.classList.contains('aberto')) return;
    if (e.key === 'ArrowLeft') mostrar(atual - 1);
    if (e.key === 'ArrowRight') mostrar(atual + 1);
    if (e.key === 'Escape') modal.classList.remove('aberto');
  });
  let x0 = null;
  slidesEl.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; }, { passive: true });
  slidesEl.addEventListener('touchend', (e) => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0;
    if (Math.abs(dx) > 40) mostrar(atual + (dx < 0 ? 1 : -1));
    x0 = null;
  });
});
