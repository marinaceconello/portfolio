/* Cartão "Sobre mim": só o BRILHO é granulado. O cartão em si continua liso.
   Os pontinhos brancos ficam parados no lugar (uma textura fixa); o que se move é uma máscara em degradê,
   então ao inclinar o cartão os pontos vão acendendo e apagando onde o brilho passa, sem deslizar. */
(function(){
  var card=document.querySelector('.cartao'); if(!card) return;
  var brilho=card.querySelector('.cartao-brilho'); if(!brilho) return;

  function montar(){
    var k=Math.min(window.devicePixelRatio||1,2);
    var w=Math.round(card.offsetWidth*k), h=Math.round(card.offsetHeight*k); if(!w||!h) return;
    var cv=document.createElement('canvas'); cv.width=w; cv.height=h;
    var cx=cv.getContext('2d'), im=cx.createImageData(w,h), d=im.data;
    for(var i=0;i<d.length;i+=4){
      if(Math.random()<.5){ d[i]=d[i+1]=d[i+2]=255; d[i+3]=Math.round(110+Math.random()*145); }  /* ponto branco, brilho variado */
    }
    cx.putImageData(im,0,0);
    brilho.style.backgroundImage='url('+cv.toDataURL('image/png')+')';
  }
  var t; function agenda(){ clearTimeout(t); t=setTimeout(montar,200); }
  montar();
  if('ResizeObserver' in window) new ResizeObserver(agenda).observe(card); else addEventListener('resize',agenda);
  if(document.fonts&&document.fonts.ready) document.fonts.ready.then(agenda);
})();
