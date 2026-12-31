if (game === 'breakout') {
  // Breakout
  function paddleOutline(x,width=60){
   return BreakoutSprites.paddleOutline(x,314,width);
  }
  // Encontra o ponto da raquete mais próximo da bola. A normal é a direção perpendicular à borda que foi atingida.
  function bounceOffPaddle(ball,paddleX,width){
   const points=paddleOutline(paddleX,width),radius=4;
   let inside=true,best=Infinity,contact=null,normal=null;
   for(let i=0;i<points.length;i++){
    const [ax,ay]=points[i],[bx,by]=points[(i+1)%points.length];
    const dx=bx-ax,dy=by-ay,len2=dx*dx+dy*dy;
    if(dx*(ball.y-ay)-dy*(ball.x-ax)<0)inside=false;
    const t=Math.max(0,Math.min(1,((ball.x-ax)*dx+(ball.y-ay)*dy)/len2));
    const px=ax+t*dx,py=ay+t*dy,dist=Math.hypot(ball.x-px,ball.y-py);
    if(dist<best){
     best=dist;contact=[px,py];
     const len=Math.sqrt(len2);normal=[dy/len,-dx/len];
    }
   }
   if(!inside&&best>=radius)return;
   if(!inside&&best>0){
    const nx=(ball.x-contact[0])/best,ny=(ball.y-contact[1])/best;
    normal=[nx,ny];
   }
   const [nx,ny]=normal;
   ball.x=contact[0]+nx*(radius+.1);ball.y=contact[1]+ny*(radius+.1);
   const speedInto=ball.vx*nx+ball.vy*ny;
   if(speedInto>=0)return;
   // No topo, o ponto de impacto controla o ângulo de saída. Nas laterais, a bola reflete pela normal.
   if(ny<-.7&&ball.vy>0){
    const speed=Math.hypot(ball.vx,ball.vy);
    const angle=Math.max(-1.1,Math.min(1.1,(ball.x-paddleX-width/2)/(width/2)*1.1));
    ball.vx=speed*Math.sin(angle);ball.vy=-speed*Math.cos(angle);
   }else{
    ball.vx-=2*speedInto*nx;ball.vy-=2*speedInto*ny;
   }
   beep(480);
  }
  const brickPaint=[
   {fill:C.dark,shine:C.mid},
   {fill:C.mid,shine:C.light},
   {fill:C.light,shine:C.mid},
   {fill:C.mid,shine:C.dark},
   {fill:C.dark,shine:C.light}
  ];
  function makeBreakoutBall(x,y){
   const speed={slow:.75,normal:1,fast:1.3}[$('ball-speed').value]||1;
   return {x,y,vx:100*speed,vy:-155*speed};
  }
  function setPaddleWidth(m,width){
   const center=m.p+m.pWidth/2;
   m.pWidth=width;m.p=Math.max(0,Math.min(W-width,center-width/2));
  }
  // Raquete larga e câmera lenta têm seus próprios temporizadores. A multibola cria trajetórias novas até o limite de três.
  function applyBreakoutPower(m,type){
   if(type==='multi'&&m.balls.length>=3)type=m.powerTime>0?'slow':'wide';
   if(type==='wide'){
    setPaddleWidth(m,90);m.powerTime=10;
   }else if(type==='slow'){
    m.slowTime=8;
   }else if(type==='multi'&&m.balls.length&&m.balls.length<3){
    const source=m.balls[0],speed=Math.hypot(source.vx,source.vy);
    const angle=Math.atan2(source.vy,source.vx);
    for(const offset of [-.5,.5]){
     if(m.balls.length>=3)break;
     m.balls.push({x:source.x,y:source.y,vx:speed*Math.cos(angle+offset),vy:speed*Math.sin(angle+offset)});
    }
   }
   beep(760,.12);
  }
  function advanceBreakoutBall(b,m,dt){
   const motion=dt*(m.slowTime>0 ? .6 : 1);
   // Divide o movimento em passos de até dois pixels para a bola não saltar por cima dos blocos.
   const steps=Math.max(1,Math.ceil(Math.hypot(b.vx,b.vy)*motion/2));
   for(let i=0;i<steps;i++){
    const ox=b.x,oy=b.y;
    b.x+=b.vx*motion/steps;b.y+=b.vy*motion/steps;
    if(b.x<4||b.x>W-4){b.x=Math.max(4,Math.min(W-4,b.x));b.vx=b.x<=4?Math.abs(b.vx):-Math.abs(b.vx);beep(370)}
    if(b.y<4){b.y=4;b.vy=Math.abs(b.vy);beep(370)}
    if(b.y>308&&b.y<330&&b.x>m.p-5&&b.x<m.p+m.pWidth+5)bounceOffPaddle(b,m.p,m.pWidth);
    for(const brick of m.bricks){
     if(!brick.alive||b.x+4<=brick.x||b.x-4>=brick.x+40||b.y+4<=brick.y||b.y-4>=brick.y+15)continue;
     brick.hp--;beep(brick.hp?500:650);
     if(brick.hp){
      b.x=ox;b.y=oy;
      if(ox+4<=brick.x||ox-4>=brick.x+40)b.vx*=-1;else b.vy*=-1;
      break;
     }
     m.fx.push({x:brick.x+20,y:brick.y+7,t:0,width:40});brick.alive=false;score+=10;
     // A cada três blocos destruídos, sorteia um poder entre os que ainda restam no conjunto.
     if(--m.untilPower===0&&m.bricks.some(other=>other.alive)){
      m.untilPower=3;
      if(!m.powerBag.length)m.powerBag=['wide','multi','slow'];
      const [type]=m.powerBag.splice(Math.floor(Math.random()*m.powerBag.length),1);
      m.powerups.push({x:brick.x+20,y:brick.y+7,type});
     }
     if(ox+4<=brick.x||ox-4>=brick.x+40)b.vx*=-1;else b.vy*=-1;
     b.x=ox;b.y=oy;break;
    }
   }
  }
  function breakoutStatus(m){
   const effects=[];
   if(m.powerTime>0)effects.push('Raquete ampliada '+Math.ceil(m.powerTime)+'s');
   if(m.slowTime>0)effects.push('Câmera lenta '+Math.ceil(m.slowTime)+'s');
   if(m.balls.length>1)effects.push('Multibola · '+m.balls.length+' bolas');
   const status=$('status'),text=effects.join('|');
   if(status.dataset.effects!==text){
    status.dataset.effects=text;
    status.replaceChildren(...effects.map(effect=>{
     const item=document.createElement('span');item.textContent=effect;return item;
    }));
   }
  }
  engines.breakout={
   init(){
    const rows={low:3,medium:5,high:7}[$('brick-amount').value]||5;
    return {fx:[],delay:0,p:130,pWidth:60,powerTime:0,slowTime:0,untilPower:2,powerBag:[],powerups:[],balls:[makeBreakoutBall(160,283)],
     bricks:Array.from({length:rows*7},(_,i)=>{
      const row=Math.floor(i/7),col=i%7,hp=row<2&&(row+col)%2===0?2:1;
      return {x:9+col*44,y:24+row*19,alive:true,hp,maxHp:hp};
     }),attached:true};
   },
   press(k){if(k==='fire'&&model.attached){model.attached=false;beep()}},
   update(dt){
    const m=model;
    for(const f of m.fx)f.t+=dt;
    m.fx=m.fx.filter(f=>f.t<(f.width>40 ? .65:.34));
    if(m.delay>0){
     m.delay=Math.max(0,m.delay-dt);
     if(m.delay)return;
     if(m.cleared){finish(true,'Todos os blocos foram quebrados!');return}
     if(!lives){finish(false,'As bolas acabaram.');return}
     m.balls=[makeBreakoutBall(m.p+m.pWidth/2,306)];m.attached=true;
    }
    let axis=Number(keys.has('right'))-Number(keys.has('left'));
    m.p=Math.max(0,Math.min(W-m.pWidth,m.p+axis*210*dt));
    if(m.powerTime>0){
     m.powerTime=Math.max(0,m.powerTime-dt);
     if(!m.powerTime)setPaddleWidth(m,60);
    }
    m.slowTime=Math.max(0,m.slowTime-dt);
    if(m.attached){
     const b=m.balls[0];b.x=m.p+m.pWidth/2;b.y=306;
     // Uma nova bola aguarda outro comando de lançamento.
     return;
    }
    const ticks=Math.max(1,...m.balls.map(b=>Math.ceil(Math.hypot(b.vx,b.vy)*dt/2)));
    for(let i=0;i<ticks;i++){
     for(const ball of m.balls)advanceBreakoutBall(ball,m,dt/ticks);
    }
    m.balls=m.balls.filter(b=>b.y<=H+4);
    for(const power of m.powerups){
     power.y+=80*dt;
     if(power.y+6>=314&&power.y-6<=324&&power.x+9>=m.p&&power.x-9<=m.p+m.pWidth){
      applyBreakoutPower(m,power.type);power.collected=true;
     }
    }
    m.powerups=m.powerups.filter(p=>!p.collected&&p.y<H+8);
    if(!m.bricks.some(v=>v.alive)){m.cleared=true;m.delay=.35;return}
    if(!m.balls.length){
     lives--;beep(180);m.delay=.7;
     m.fx.push({x:m.p+m.pWidth/2,y:318,width:m.pWidth,t:0});
     setPaddleWidth(m,60);m.powerTime=0;m.slowTime=0;m.powerups=[];
    }
    breakoutStatus(m);
   },
   draw(){
    drawBreakoutBackground();
    const m=model;for(const b of m.bricks)if(b.alive){
     const paint=brickPaint[Math.round((b.y-24)/19)%brickPaint.length];
     rect(b.x+2,b.y,36,15,C.dark);rect(b.x,b.y+2,40,11,C.dark);
     rect(b.x+2,b.y+2,36,10,paint.fill);
     rect(b.x+3,b.y+3,31,2,paint.shine);
     rect(b.x+3,b.y+5,2,5,paint.shine);
     rect(b.x+35,b.y+7,3,5,C.dark);
     rect(b.x+6,b.y+3,5,2,C.light);
     if(b.maxHp===2){
      // A pedra mantém o preenchimento da fileira e ganha juntas sutis.
      const seam=paint.fill===C.dark?C.mid:C.dark;
      rect(b.x+5,b.y+7,29,1,seam);
      rect(b.x+15,b.y+4,1,3,seam);
      rect(b.x+27,b.y+4,1,3,seam);
      rect(b.x+10,b.y+8,1,3,seam);
      rect(b.x+24,b.y+8,1,3,seam);
      rect(b.x+6,b.y+10,2,1,paint.shine);
      rect(b.x+31,b.y+5,2,1,paint.shine);
      if(b.hp===1){
       rect(b.x+20,b.y+2,2,4,seam);
       rect(b.x+18,b.y+5,3,3,seam);
       rect(b.x+20,b.y+7,3,2,seam);
       rect(b.x+18,b.y+9,3,3,seam);
      }
     }
    }
    for(const power of m.powerups)drawBreakoutPower(power.x,power.y,power.type);
    if(m.balls.length)drawPaddle(m.p,m.pWidth);
    for(const f of m.fx)drawBreakoutBurst(f);
    for(const ball of m.balls)drawBreakoutOrb(ball.x,ball.y);
    if(m.attached)label('TOQUE OU ESPAÇO PARA LANÇAR',160,343,10);
   }
  };
}
