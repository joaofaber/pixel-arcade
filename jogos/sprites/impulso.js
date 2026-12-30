function drawImpulsoSky(time){
 ctx.save();
 ctx.globalAlpha=.7;
 for(let i=0;i<35;i++){
  const x=(i*113+13)%320,y=(i*i*17+23)%213;
  rect(x,y,2,2,C.mid);
  if(i%9===0){rect(x-2,y,6,2,C.mid);rect(x,y-2,2,6,C.mid)}
 }
 // A metade de trás do anel passa por baixo do disco.
 function ring(side){
  for(let u=-26;u<=26;u++){
   const v=side*Math.round(6*Math.sqrt(1-(u/26)**2));
   const y=74+2*(v-Math.round(u*.36));
   rect(224+2*u,y-2,2,6,C.mid);
  }
 }
 ring(-1);
 for(let v=-15;v<=15;v++){
  const r=Math.round(Math.sqrt(240-v*v));
  const y=74+2*v;
  rect(224-2*r,y,4*r+2,2,C.mid);
  const shade=Math.min(2*r-1,Math.max(1,Math.round((v+16)*.32)));
  if(r>1)rect(226-2*r,y,2*(2*r-shade-1),2,C.light);
  if([-9,-8,-4,5,6,10].includes(v))rect(224-2*r,y,4*r,2,C.mid);
 }
 ring(1);
 // Horizonte e duas camadas de prédios.
 ctx.globalAlpha=.42;
 for(let x=0;x<320;x+=4){
  const y=244+4*Math.round(3*Math.sin(x/25)+2*Math.sin(x/11));
  rect(x,y,4,337-y,C.mid);
 }
 rect(0,261,320,2,C.light);
 for(const near of [false,true]){
  ctx.globalAlpha=near ? .94 : .58;
  const step=near?20:16,offset=Math.floor(time*(near?13:5))%640;
  for(let i=0;i<640/step;i++){
   const x=(i*step-offset+640+step)%640-step;
   if(x>320)continue;
   const h=(near?28:56)+((i*17+i*i*3)%13)*4;
   const y=337-h,w=step-2;
   rect(x,y,w,h,C.mid);
   if(i%3===0){
    rect(x+4,y-6,w-8,6,C.mid);
    rect(x+6,y-15,2,10,C.mid);
   }else if(i%3===1)rect(x+2,y-4,6,4,C.mid);
   if(near){
    for(let j=0;j<3;j++)for(let b=6;b<h-3;b+=8)
     if((i+j*3+b)%5<2)rect(x+3+j*5,y+b,2,3,C.light);
   }
  }
 }
 ctx.restore();
}

// Foguete de pixel art, compartilhado pelo jogo e pela capa.
const ImpulsoSprites=(()=>{
 const capsule=[
  '   XX           ',
  '    XX          ',
  '    XXXXXXXX    ',
  '   XXLLMMMMXX   ',
  '  XXMMXLLXMMXXX ',
  '  XXMMXDDXMMXXXX',
  '  XXMMXDDXMMXXXX',
  '  XXMMXXXXMMXXX ',
  '   XXMMMMMMXX   ',
  '    XXXXXXXX    ',
  '    XX          ',
  '   XX           '
 ];
 function pixels(x,y,size,colors,draw){
  capsule.forEach((row,j)=>[...row].forEach((pixel,i)=>{
   if(colors[pixel])draw(x+i*size,y+j*size,size,size,colors[pixel]);
  }));
 }
 function svg(x,y,size,colors){
  let markup='';
  pixels(x,y,size,colors,(a,b,w,h,c)=>{markup+='<rect x="'+a+'" y="'+b+'" width="'+w+'" height="'+h+'" fill="'+c+'"/>'});
  return markup;
 }
 return {pixels,svg};
})();

function drawImpulso(x,y,t){
 x=Math.round(x);y=Math.round(y);
 rect(x-9-Math.floor(t*12)%5,y+11,6,2,C.mid);
 rect(x-5,y+8,4,2,C.mid);rect(x-4,y+14,3,2,C.mid);
 ImpulsoSprites.pixels(x,y,2,{X:C.dark,M:C.mid,L:C.light,D:C.dark},rect);
}

// Sorteie uma vez por impulso para manter cada gota numa trajetória contínua.
function createImpulsoPulse(y){
 const drops=Array.from({length:15+Math.floor(Math.random()*7)},(_,i)=>{
  const side=i%2?1:-1;
  const spread=Math.random();
  return {
   x:72+side*(1+Math.random()*6),
   vx:side*(15+spread*95),
   vy:40-spread*115+Math.random()*45,
   size:2+Math.random()*2,
   life:.22+Math.random()*.24
  };
 });
 return {y,age:0,drops,duration:Math.max(...drops.map(d=>d.life))};
}
function drawImpulsoPulse(pulse){
 const t=pulse.age;
 for(const d of pulse.drops){
  if(t>=d.life)continue;
  const x=d.x+d.vx*t;
  const y=pulse.y+d.vy*t+210*t*t;
  const progress=t/d.life;
  const size=Math.ceil(d.size*(1-progress));
  const height=size+(d.vy+420*t>95?1:0);
  if(y+height<=337)rect(x-size/2,y,size,height,progress<.55?C.dark:C.mid);
 }
}

// Cada peça é um retângulo visível e também participa da colisão.
function impulsoGateParts(x,gap,type){
 const sections={
  portal:[[6,30,12,340]],
  coluna:[[4,34,12,340]],
  reator:[[10,22,12,340]],
  laboratorio:[[2,38,12,340]],
  antena:[[17,8,12,340]]
 };
 const parts=[];
 for(const side of [-1,1]){
  const edge=gap+side*55;
  const add=(left,width,start,end,role)=>{
   const a=side<0?edge-end:edge+start,b=side<0?edge-start:edge+end;
   const y=Math.max(0,a),bottom=Math.min(337,b);
   if(bottom>y)parts.push({x:x+left,y,w:width,h:bottom-y,role});
  };
  for(const [left,width,start,end] of sections[type])add(left,width,start,end,'body');
  if(type==='reator')for(let d=20;d<330;d+=46)add(4,34,d,d+18,'reactor');
  if(type==='antena')for(let d=19;d<330;d+=38){
   add(9,24,d,d+4,'dish');add(5,32,d+4,d+9,'dish');add(11,20,d+9,d+13,'dish');
  }
  add(0,42,0,12,'cap');
 }
 return parts;
}

function drawGate(x,gap,type,t){
 for(const p of impulsoGateParts(x,gap,type)){
  const {x:a,y,w,h,role}=p;
  rect(a,y,w,h,C.dark);
  if(w<=4||h<=4)continue;
  rect(a+2,y+2,w-4,h-4,C.mid);
  if(role==='cap'){
   for(let k=5;k<w-4;k+=9)rect(a+k,y+4,5,3,C.light);
  }else if(role==='reactor'){
   if(h>10){rect(a+3,y+3,w-6,h-6,C.dark);rect(a+8,y+5,w-16,h-10,C.light);}
  }else if(role==='dish'){
   rect(a+4,y+2,w-8,Math.min(2,h-2),C.light);
  }else if(type==='portal'){
   rect(a+5,y+2,3,h-4,C.dark);rect(a+w-8,y+2,3,h-4,C.dark);
   for(let yy=y+4;yy<y+h-5;yy+=12){
    const shift=(Math.floor(t*8)+Math.floor(yy/12))%3;
    rect(a+12+shift,yy,4,5,C.light);
   }
  }else if(type==='coluna'){
   for(let yy=y+3;yy<y+h-3;yy+=16){
    rect(a+2,yy,w-4,2,C.dark);
    if(yy+8<y+h){rect(a+5,yy+5,3,3,C.dark);rect(a+w-8,yy+5,3,3,C.dark);}
   }
  }else if(type==='reator'){
   rect(a+4,y+2,3,h-4,C.dark);rect(a+w-7,y+2,3,h-4,C.dark);
  }else if(type==='laboratorio'){
   rect(a+w/2-1,y+2,2,h-4,C.dark);
   for(let yy=y+5;yy<y+h-5;yy+=20){rect(a+5,yy,7,3,C.light);rect(a+w-12,yy,7,3,C.light);}
  }else if(type==='antena'){
   rect(a+3,y+2,2,h-4,C.light);
  }
 }
}
