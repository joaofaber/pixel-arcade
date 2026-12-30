// Cenários turísticos desenhados em pixels, atrás dos elementos jogáveis.
const CenasCidades = (() => {
  const nomes=['São Paulo','Rio de Janeiro','Salvador'];
  function sortear(anterior) {
    const opcoes=nomes.filter(nome=>nome!==anterior);
    return opcoes[Math.floor(Math.random()*opcoes.length)];
  }
  function misturar(a,b,t) {
    const aRGB=parseInt(a.slice(1),16),bRGB=parseInt(b.slice(1),16);
    const canal=shift=>Math.round(((aRGB>>shift)&255)*(1-t)+((bRGB>>shift)&255)*t);
    return `rgb(${canal(16)},${canal(8)},${canal(0)})`;
  }
  function criar(nome,clara,media) {
    const longe=misturar(clara,media,.38),medio=misturar(clara,media,.68);
    const detalhe=misturar(clara,media,.94),recorte=misturar(clara,media,.08);
    const comandos=[];
    function r(x,y,w,h,cor){if(w>0&&h>0)comandos.push([x,y,w,h,cor]);}
    // Preenchimento em faixas de dois pixels para manter os contornos pixelados.
    function p(pontos,cor) {
      const ys=pontos.map(v=>v[1]),inicio=Math.floor(Math.min(...ys)/2)*2,fim=Math.max(...ys);
      for(let y=inicio;y<fim;y+=2) {
        const cruzamentos=[];
        for(let i=0,j=pontos.length-1;i<pontos.length;j=i++) {
          const [ax,ay]=pontos[j],[bx,by]=pontos[i],scan=y+1;
          if((ay<=scan&&by>scan)||(by<=scan&&ay>scan))cruzamentos.push(ax+(scan-ay)*(bx-ax)/(by-ay));
        }
        cruzamentos.sort((a,b)=>a-b);
        for(let i=0;i+1<cruzamentos.length;i+=2) {
          const x=Math.round(cruzamentos[i]/2)*2,x2=Math.round(cruzamentos[i+1]/2)*2;
          r(x,y,x2-x,2,cor);
        }
      }
    }
    function janelas(x,y,colunas,linhas,dx,dy,cor=recorte) {
      for(let i=0;i<colunas;i++)for(let j=0;j<linhas;j++)r(x+i*dx,y+j*dy,2,3,cor);
    }
    if(nome==='São Paulo') {
      // Avenida Paulista em dois planos, com antenas e terraços.
      for(let i=0;i<20;i++){
        const x=i*17-5,y=212+(i*31%53);
        r(x,y,15,314-y,longe);r(x+3,y-4,8,4,longe);
        if(i%4===2){r(x+6,y-22,2,19,longe);r(x+4,y-12,6,2,longe)}
        if(i%2)janelas(x+2,y+4,3,5,4,6);
        else for(let k=4;k<38;k+=7)r(x+2,y+k,11,2,recorte);
      }
      r(0,302,320,24,longe);
      // MASP em perspectiva, com os dois pórticos e o vão da praça.
      r(26,230,152,6,medio);
      for(const x of [26,170])r(x,235,8,61,medio);
      p([[14,243],[26,230],[178,230],[166,243]],longe);
      p([[166,243],[178,230],[178,294],[166,306]],medio);
      r(12,248,155,32,detalhe);r(12,251,155,24,medio);
      for(let x=15;x<164;x+=10){
        r(x,252,8,20,longe);
        r(x,253,8,2,recorte);
        if(x%30===5)r(x,263,8,9,medio);
      }
      r(12,259,155,2,medio);r(12,273,155,2,recorte);
      r(12,238,155,7,detalhe);
      for(const x of [12,159])r(x,244,8,62,detalhe);
      r(7,305,162,3,medio);
      for(let i=0;i<8;i++)r(59+i*3,301-i*3,6,3,medio);
      r(83,280,3,23,medio);r(83,290,9,3,medio);
      // Sé, com cúpula, rosácea e duas torres de agulha.
      p([[216,259],[220,236],[231,225],[242,222],[254,225],[264,236],[268,259]],medio);
      r(239,215,6,10,medio);r(241,207,2,9,detalhe);
      p([[193,309],[193,266],[242,231],[291,266],[291,309]],detalhe);
      p([[197,309],[197,269],[242,237],[287,269],[287,309]],medio);
      for(const x of [207,277]){
        r(x-11,238,22,70,detalhe);r(x-8,241,16,65,medio);
        p([[x-11,238],[x,191],[x+11,238]],detalhe);
        p([[x,199],[x,235],[x-7,235]],medio);
        for(const dx of [-10,8])r(x+dx,226,2,15,detalhe);
        for(const dx of [-5,2]){
          r(x+dx,247,4,17,recorte);r(x+dx+1,244,2,4,recorte);
          r(x+dx,275,4,22,longe);
        }
        r(x-12,267,24,4,detalhe);
      }
      for(const [s,c] of [[11,detalhe],[8,recorte],[4,medio]]){
        r(242-s,261-(s>>1),2*s,s,c);r(242-(s>>1),261-s,s,2*s,c);
      }
      for(const x of [228,242,256]){
        const y=x===242?277:284;
        p([[x-6,308],[x-6,y+8],[x,y],[x+6,y+8],[x+6,308]],detalhe);
        r(x-3,y+9,6,308-y-9,longe);
      }
    } else if(nome==='Rio de Janeiro') {
      // Corcovado com o Cristo Redentor e os morros do Pão de Açúcar.
      p([[0,326],[0,291],[18,282],[38,264],[56,256],[70,247],[86,236],[104,236],[123,249],[142,261],[163,275],[181,297],[195,326]],longe);
      p([[58,264],[79,243],[103,240],[122,252],[137,264]],medio);
      r(88,235,14,6,medio);
      p([[91,233],[89,213],[81,212],[69,209],[67,205],[83,206],[91,204],[93,201],[98,201],[100,204],[110,206],[121,205],[123,209],[110,212],[101,213],[99,233]],detalhe);
      r(92,197,6,6,detalhe);r(90,232,11,3,medio);
      r(94,195,3,4,detalhe);r(92,214,2,14,medio);r(97,214,2,14,medio);
      r(86,235,17,3,detalhe);
      p([[160,326],[170,302],[187,284],[197,266],[205,241],[214,229],[224,228],[235,238],[242,256],[246,273],[256,287],[274,293],[288,312],[320,319],[320,326]],medio);
      p([[248,287],[255,270],[263,260],[272,256],[281,260],[289,275],[299,294],[311,310]],longe);
      p([[208,244],[214,235],[220,234],[226,239],[233,252]],detalhe);
      // Cabo e bondinho entre os morros.
      p([[227,241],[279,262],[279,264],[227,243]],detalhe);
      r(251,252,2,7,detalhe);r(247,258,10,5,detalhe);r(249,259,6,2,recorte);
    } else if(nome==='Salvador') {
      // Baía, encosta e muralha da Cidade Alta.
      p([[0,276],[28,265],[54,266],[86,253],[139,245],[154,306],[0,306]],longe);
      r(0,280,320,46,longe);
      for(let i=0;i<22;i++)r(i*37%139,283+i*7%26,6+i%10,2,recorte);
      for(const [x,y] of [[15,284],[99,292]]){
        p([[x,y],[x+22,y],[x+18,y+4],[x+4,y+4]],medio);
        p([[x+10,y-17],[x+10,y-2],[x,y-2]],recorte);
        r(x+11,y-18,1,18,medio);
      }
      p([[116,303],[130,270],[143,261],[151,224],[320,224],[320,323],[116,323]],medio);
      for(let i=0;i<27;i++){
        const x=143+i*7,y=236+i*17%33;
        r(x,y,13,37,longe);r(x+3,y-4,7,5,longe);
      }
      // Igreja de duas torres e casario colonial.
      r(235,200,52,27,medio);
      for(const x of [233,275]){
        r(x,185,14,42,detalhe);r(x+2,187,10,38,longe);
        p([[x-1,185],[x+7,172],[x+15,185]],detalhe);
        r(x+6,168,2,7,detalhe);r(x+4,170,6,2,detalhe);
        r(x+5,190,4,8,detalhe);r(x,200,14,3,detalhe);
      }
      p([[246,202],[261,188],[276,202]],detalhe);
      r(259,195,4,4,recorte);r(257,211,8,16,detalhe);
      for(const x of [249,268])r(x,205,4,8,recorte);
      function sobrado(x,y,w,base){
        r(x,y,w,base-y,longe);
        p([[x-2,y],[x+5,y-6],[x+w-5,y-6],[x+w+2,y]],medio);
        r(x,y,w,2,detalhe);r(x,y+13,w,2,medio);
        for(let a=x+3;a<x+w-3;a+=7){
          r(a,y+5,3,6,detalhe);r(a,y+17,3,base-y-17,medio);
        }
      }
      for(const [x,y,w] of [[150,202,22],[173,195,27],[201,199,30],[290,201,29]])sobrado(x,y,w,227);
      r(144,227,176,5,detalhe);
      for(let i=0;i<7;i++)sobrado(134+i*27,270+i*11%13,26,307);
      // Passarela elevada, estação e fuste vertical do Lacerda.
      r(70,213,82,13,detalhe);r(73,215,76,7,longe);
      for(let x=79;x<149;x+=8)r(x,215,2,7,medio);
      p([[75,226],[111,226],[92,231],[75,249]],medio);
      r(51,217,27,84,detalhe);r(54,221,18,77,recorte);
      for(const x of [56,62,68])r(x,227,2,69,medio);
      r(44,198,42,24,detalhe);r(40,195,49,4,detalhe);
      r(46,200,38,7,recorte);r(46,210,38,7,longe);
      for(let x=50;x<84;x+=6)r(x,200,2,17,medio);
      r(41,207,46,3,detalhe);r(43,218,43,3,detalhe);
      r(52,191,25,4,medio);r(57,188,15,3,medio);
      r(45,296,40,12,detalhe);r(42,295,46,3,medio);
      for(let x=50;x<82;x+=8)r(x,300,4,8,longe);
    }
    return function desenhar(retangulo){for(const comando of comandos)retangulo(...comando);};
  }
  return {nomes,sortear,criar};
})();
