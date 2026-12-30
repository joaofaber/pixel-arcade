// Os cenários usam uma grade de 160 × 180. O verde escuro fica reservado às peças.
const sortearCenarioEncaixe=(()=>{
 const r=(x,y,w,h,c=C.mid)=>rect(2*x,2*y,2*w,2*h,c);
 const vazio=(x,y,w,h)=>r(x,y,w,h,C.light);
 function arco(x,y,a,h){
  vazio(x-a,y+3,2*a+1,h-3);
  vazio(x-a+1,y+1,2*a-1,3);vazio(x-1,y,3,1);
 }
 function cupula(x,y,a,listras=false){
  r(x,y-a-6,1,7);
  for(let i=0;i<2*a;i++){
   const w=Math.round(a*Math.sin(i*Math.PI/(2.55*a))**1.6);
   r(x-w,y-a+i,2*w+1,1);
   if(listras){
    for(let k=-w+1;k<w;k++)if((k+i+20)%5===0)vazio(x+k,y-a+i,1,1);
   }else if(w>3)vazio(x-w+2,y-a+i,1,1);
  }
 }
 function moscou(){
  // Muralha e torre do relógio do Kremlin.
  r(0,131,160,12);
  for(let x=0;x<160;x+=4)r(x,128,2,4);
  r(12,103,17,35);r(10,101,21,3);r(15,91,11,10);
  for(let i=0;i<23;i++)r(20-Math.floor(i/4),69+i,1+2*Math.floor(i/4),1);
  r(20,63,1,7);r(18,65,5,1);
  vazio(16,108,9,9);r(20,109,1,5);r(20,113,4,1);arco(20,126,3,13);
  // Catedral de São Basílio.
  r(75,78,11,53);
  for(let i=0;i<35;i++){
   const w=Math.floor(i/4);
   r(80-w,53+i,w*2+1,1);
   if(i%5===4)vazio(80-w+1,53+i,w*2-1,1);
  }
  cupula(80,50,4);r(78,42,5,1);
  for(const [x,y,a] of [[64,84,8],[96,80,8],[54,103,6],[106,104,6],[80,99,10],[66,112,6],[94,111,6]]){
   r(x-a+1,y+a,2*a-1,141-y-a);
   r(x-a,y+a+2,2*a+1,2);
   cupula(x,y,a,x===64||x===106||x===80);
   r(x-2,y-a-4,5,1);
   for(let k=-3;k<=3;k+=3)vazio(x+k,y+a+5,1,6);
   vazio(x-a+2,y+a+13,2*a-3,1);
  }
  for(const x of [55,67,80,93,105])arco(x,129,3,12);
  r(46,140,69,3);
 }
 function agra(){
  // Taj Mahal, minaretes e espelho d'água.
  for(const x of [33,48,112,127]){
   const y=x===33||x===127?91:82;
   r(x-2,y,5,141-y);cupula(x,y-4,3);
   for(let k=y;k<140;k+=17){r(x-4,k,9,2);vazio(x-1,k+3,1,12)}
  }
  cupula(80,81,16);r(79,57,3,2);r(80,53,1,5);
  for(const x of [60,100]){
   cupula(x,90,6);r(x-5,96,11,10);
   for(let i=-3;i<=3;i+=3)vazio(x+i,97,1,5);
  }
  r(53,103,55,37);r(67,96,27,44);r(65,95,31,2);
  vazio(68,98,25,42);r(69,99,23,41);
  arco(80,105,9,35);r(73,112,15,28);arco(80,122,4,18);
  for(const x of [56,63,97,104])for(const y of [107,123])arco(x,y,2,12);
  r(24,140,113,4);
  for(let i=0;i<25;i++){
   const w=4+Math.floor(i*.6);
   r(80-w,145+i,w*2,1);
   if(i%4===1)vazio(79-w,145+i,w+3,1);
   for(const x of [66-w,94+w])if(i%6===0)r(x,138+i,3,9);
  }
 }
 function paris(){
  // Torre Eiffel, vigas e plataformas.
  r(80,39,1,12);r(78,49,5,5);
  for(let i=0;i<90;i++){
   const w=2+Math.round(31*(i/89)**2.45),b=2+Math.floor(i/16);
   for(const s of [-1,1]){
    const x=80+s*w;
    r(x-(s>0?b:0),53+i,b+1,1);
    if(i>43)r(x-s*(b+2),53+i,1,1);
    if(i>46&&i%6<4)vazio(x-s*(1+i%6),53+i,1,1);
   }
  }
  for(const [y,w] of [[53,4],[94,10],[119,22]]){
   r(80-w,y,2*w+1,4);vazio(81-w,y+1,2*w-1,1);
  }
  for(let i=0;i<15;i++){
   const w=Math.round(17*Math.sqrt(1-((15-i)/15)**2));
   r(63,123+i,17-w,1);r(81+w,123+i,17-w,1);
  }
  for(const x of [47,103])r(x,141,11,3);
  for(let x=0;x<160;x+=13){
   if(x>40&&x<117)continue;
   const y=113+x*7%17;
   r(x,y,12,143-y);r(x+2,y-4,8,5);r(x+8,y-7,2,4);
   for(let j=2;j<10;j+=4)for(let k=y+3;k<140;k+=6)vazio(x+j,k,2,3);
  }
 }
 const scenes=[moscou,agra,paris];
 let last=-1;
 return ()=>{
  const options=scenes.filter((_,i)=>i!==last);
  const scene=options[Math.floor(Math.random()*options.length)];
  last=scenes.indexOf(scene);
  return ()=>{
   ctx.save();ctx.globalAlpha=.55;
   for(const [x,y] of [[12,56],[55,33],[114,62],[132,43]]){
    r(x,y,16,1);r(x+4,y-2,8,2);r(x+6,y-3,4,1);
   }
   for(let x=0;x<160;x+=6){
    const y=134-(x*13%11);r(x,y,6,143-y);
   }
   ctx.restore();
   scene();
   r(0,143,160,1);
   for(let i=0;i<26;i++)r(i*47%160,147+i*13%21,3+i%6,1);
  };
 };
})();
