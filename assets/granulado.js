/* Cartão "Sobre mim": só o BRILHO é granulado. O cartão em si continua liso.
   Os pontinhos ficam parados no lugar (textura fixa, bem fina e junta); o que se move é uma máscara em degradê,
   então ao inclinar o cartão os pontos acendem e apagam onde o brilho passa, sem deslizar. */
(function(){
  var brilho=document.querySelector('.cartao .cartao-brilho'); if(!brilho) return;
  var T=512, cv=document.createElement('canvas'); cv.width=cv.height=T;
  var cx=cv.getContext('2d'), im=cx.createImageData(T,T), d=im.data;
  for(var i=0;i<d.length;i+=4){
    if(Math.random()<.8){ d[i]=d[i+1]=d[i+2]=255; d[i+3]=Math.round(70+Math.random()*185); }
  }
  cx.putImageData(im,0,0);
  brilho.style.backgroundImage='url('+cv.toDataURL('image/png')+')';
  brilho.style.backgroundSize=(T/2)+'px '+(T/2)+'px';      /* cada ponto vira meio pixel: bem mais fino */
  brilho.style.backgroundRepeat='repeat';
})();

/* Faixa dos equipamentos (Vídeos): degradê granulado parado. O CSS (.equip-grao) desenha o degradê com uma máscara; aqui só nascem os pontinhos. */
(function(){
  var el=document.querySelector('[data-grao]'); if(!el) return;
  var T=512, cv=document.createElement('canvas'); cv.width=cv.height=T;
  var cx=cv.getContext('2d'), im=cx.createImageData(T,T), d=im.data;
  for(var i=0;i<d.length;i+=4){ d[i]=232; d[i+1]=230; d[i+2]=251; d[i+3]=Math.round(Math.pow(Math.random(),1.15)*255); }
  cx.putImageData(im,0,0);
  el.style.backgroundImage='url('+cv.toDataURL('image/png')+')';
  el.style.backgroundSize=(T*.75)+'px';
})();
