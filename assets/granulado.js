/* Cartão "Sobre mim": o degradê e o brilho são feitos de pontinhos minúsculos (granulado), não de cor lisa.
   Cada ponto de 1px aparece ou não por sorteio; quanto mais forte a luz naquele ponto, maior a chance. */
(function(){
  var card=document.querySelector('.cartao'); if(!card) return;
  var brilho=card.querySelector('.cartao-brilho');
  var BASE=[111,157,238];            /* #6F9DEE: cor de fundo do cartão */
  var CLARO=[170,203,255];           /* pontos claros do degradê */

  function desenhar(w,h,prob,cor,alfa){
    var cv=document.createElement('canvas'); cv.width=w; cv.height=h;
    var cx=cv.getContext('2d'), im=cx.createImageData(w,h), d=im.data, i=0;
    for(var y=0;y<h;y++){ for(var x=0;x<w;x++,i+=4){
      if(Math.random()<prob(x,y)){ d[i]=cor[0]; d[i+1]=cor[1]; d[i+2]=cor[2]; d[i+3]=alfa; }
    } }
    cx.putImageData(im,0,0); return cv.toDataURL('image/png');
  }
  function montar(){
    var w=Math.round(card.offsetWidth), h=Math.round(card.offsetHeight); if(!w||!h) return;
    /* degradê do cartão: faixa clara na diagonal (135deg), escura nas pontas */
    var dx=Math.SQRT1_2, dy=Math.SQRT1_2, L=Math.abs(w*dx)+Math.abs(h*dy);
    var base=desenhar(w,h,function(x,y){
      var t=((x-w/2)*dx+(y-h/2)*dy)/L+.5, c=1-Math.abs(t-.5)*2;
      return .62*Math.pow(Math.max(c,0),1.15);
    },CLARO,255);
    card.style.backgroundImage='url('+base+')'; card.style.backgroundColor='rgb('+BASE+')';
    card.style.backgroundSize='100% 100%';
    /* brilho: faixa a 65deg, 250% da largura (mesma geometria do CSS), pontos brancos */
    if(brilho){
      var W2=w*2.5, a=65*Math.PI/180, bx=Math.sin(a), by=-Math.cos(a), L2=Math.abs(W2*bx)+Math.abs(h*by);
      var perfil=function(t){ /* 38%:0  46%:.14  50%:.34  54%:.14  62%:0 */
        if(t<=.38||t>=.62) return 0; if(t<.46) return .14*(t-.38)/.08; if(t<.5) return .14+.2*(t-.46)/.04;
        if(t<.54) return .34-.2*(t-.5)/.04; return .14*(.62-t)/.08; };
      var g=desenhar(Math.round(W2),h,function(x,y){
        var t=((x-W2/2)*bx+(y-h/2)*by)/L2+.5; return perfil(t)*2.6;
      },[255,255,255],235);
      brilho.style.backgroundImage='url('+g+')'; brilho.style.backgroundSize='250% 100%';
    }
  }
  var t; function agenda(){ clearTimeout(t); t=setTimeout(montar,200); }
  montar();
  if('ResizeObserver' in window) new ResizeObserver(agenda).observe(card); else addEventListener('resize',agenda);
  if(document.fonts&&document.fonts.ready) document.fonts.ready.then(agenda);
})();
