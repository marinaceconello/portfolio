/* barrinha do cabeçalho: do tamanho do texto, desliza (e muda de cor) de uma aba para a outra */
(function(){
  var nav=document.querySelector('.nav-paginas'); if(!nav) return;
  var atual=nav.querySelector('[aria-current="page"]'); if(!atual) return;
  var linha=document.createElement('span'); linha.className='nav-linha'; linha.setAttribute('aria-hidden','true');
  nav.appendChild(linha);
  function medir(){
    var r=document.createRange(); r.selectNodeContents(atual);
    var t=r.getBoundingClientRect(), n=nav.getBoundingClientRect();
    return { x:t.left-n.left+nav.scrollLeft, w:t.width, y:atual.offsetTop+atual.offsetHeight-2 };
  }
  function corAtual(){
    linha.style.backgroundColor=''; return getComputedStyle(linha).backgroundColor;
  }
  function pos(m,cor){ linha.style.transform='translateX('+m.x+'px)'; linha.style.width=m.w+'px'; linha.style.top=m.y+'px'; if(cor) linha.style.backgroundColor=cor; }
  var m=medir(), cor=corAtual(), ant=null;
  try{ ant=JSON.parse(sessionStorage.getItem('navLinha')||'null'); }catch(e){}
  linha.style.transition='none';
  if(ant){ pos({x:ant.x,w:ant.w,y:m.y},ant.cor); } else { pos(m,cor); }
  void linha.offsetWidth;
  if(ant){
    linha.style.transition='';
    requestAnimationFrame(function(){ requestAnimationFrame(function(){ pos(m,cor); }); });
  }
  function salvar(){ try{ sessionStorage.setItem('navLinha',JSON.stringify({x:m.x,w:m.w,cor:cor})); }catch(e){} }
  salvar();
  function remedir(){
    linha.style.transition='none'; m=medir(); cor=corAtual(); pos(m,cor); salvar(); void linha.offsetWidth; linha.style.transition='';
  }
  if(document.fonts&&document.fonts.ready) document.fonts.ready.then(function(){ setTimeout(remedir,60); });
  window.addEventListener('resize',remedir);
})();
