// Casas e prédios do Míssil Comando, compartilhados com a capa.
const ConstrucoesPixel = (() => {
  function desenhar(tipo,centro,base,escala,retangulo,cores) {
    function r(x,y,w,h,cor) {
      retangulo(centro+x*escala,base+y*escala,w*escala,h*escala,cores[cor]);
    }
    if(tipo==='predio') {
      r(-10,-30,20,30,'dark');r(-7,-34,14,5,'dark');
      r(-12,-30,24,3,'dark');r(-7,-27,14,2,'mid');
      for(let y=-23;y<-7;y+=5)for(let x=-6;x<=4;x+=5)r(x,y,3,3,'light');
      r(-3,-6,6,6,'mid');
    }else{
      r(-12,-12,24,12,'dark');
      for(let i=0;i<4;i++)r(-4-i*3,-20+i*2,8+i*6,2,'dark');
      r(6,-20,3,6,'dark');r(-10,-9,5,4,'light');
      r(5,-9,5,4,'light');r(-2,-8,4,8,'mid');
    }
  }
  function svg(tipo,centro,base,escala) {
    let formas='';
    const cores={dark:'var(--cover-ink)',mid:'var(--cover-bg)',light:'var(--cover-bg)'};
    desenhar(tipo,centro,base,escala,(x,y,w,h,cor)=>{
      formas+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${cor}"/>`;
    },cores);
    return formas;
  }
  return {desenhar,svg};
})();
