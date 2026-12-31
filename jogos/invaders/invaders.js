if (game === 'invaders') {
  // Space Invaders

  // As três camadas são compartilhadas com Asteroides.
  const invaderSky=CampoEstelar.criar(W,H);
  function drawInvaderSky(){
   rect(0,0,W,H,C.deep);
   invaderSky(rect,C.mid,performance.now()/1000);
  }
  // Gera cinco fileiras de nove inimigos. A posição na formação define o tipo e a coluna.
  function newFleet(){
   return Array.from({length:45},(_,i)=>({
    x:39+i%9*27,y:48+Math.floor(i/9)*21,alive:true,
    type:Math.floor(i/9)===0?0:Math.floor(i/9)<3?1:2,
    column:i%9
   }));
  }
  function bunker(x){
   const mask=['  XXXXX  ',' XXXXXXX ','XXXXXXXXX','XXXXXXXXX','XXX   XXX','XX     XX'];
   return {x,y:229,blocks:mask.map(r=>[...r].map(c=>c==='X'?2:0))};
  }
  // O impacto remove apenas os quadrados do abrigo dentro do raio do projétil.
  function damageBunker(b,shot,radius){
   let hit=false;
   for(let r=0;r<b.blocks.length;r++)for(let c=0;c<b.blocks[r].length;c++){
    if(!b.blocks[r][c])continue;
    const x=b.x+c*4+2,y=b.y+r*4+2;
    if(Math.hypot(x-shot.x,y-shot.y)<=radius){b.blocks[r][c]=0;hit=true}
   }
   return hit;
  }
  function shieldHit(shot,radius){
   return model.bunkers.some(b=>damageBunker(b,shot,radius));
  }
  engines.invaders={
   init(){return {
    p:149,aliens:newFleet(),bunkers:[25,103,181,259].map(bunker),
    dir:1,shots:[],enemy:[],fire:1.8,wave:1,march:0,frame:0,
    ufo:null,ufoTimer:25,shotCount:0,respawn:0,bursts:[],
    wavePause:0,extraLife:false
   }},
   press(k){if(k==='fire')this.shoot()},
   // Apenas um tiro do jogador pode estar em voo. Segurar o comando dispara de novo quando ele some.
   shoot(){
    const m=model;
    if(!m.shots.length&&!m.respawn){
     m.shots.push({x:m.p+11,y:282});m.shotCount++;beep(570);
    }
   },
   // A nova formação começa mais abaixo que a anterior, até o limite de deslocamento.
   nextWave(){
    const m=model;m.wave++;m.aliens=newFleet();m.dir=1;m.march=0;
    const offset=Math.min(70,(m.wave-1)*10);
    m.aliens.forEach(a=>a.y+=offset);
    m.enemy=[];m.shots=[];m.fire=1.2;m.ufo=null;m.ufoTimer=25;
    m.wavePause=2;beep(740,.12);
   },
   update(dt){
    const m=model;
    m.bursts.forEach(b=>b.life-=dt);
    m.bursts=m.bursts.filter(b=>b.life>0);
    if(m.wavePause>0){m.wavePause=Math.max(0,m.wavePause-dt);if(!m.wavePause)pauseRound();return}
    if(score>=1500&&!m.extraLife){lives++;m.extraLife=true;beep(760,.14)}
    m.p=Math.max(0,Math.min(W-22,m.p+(Number(keys.has('right'))-Number(keys.has('left')))*180*dt));
    m.respawn=Math.max(0,m.respawn-dt);
    if(keys.has('fire'))this.shoot();
    const alive=m.aliens.filter(a=>a.alive);
    if(!alive.length){this.nextWave();return}
    // March intervals shorten as the formation empties.
    const n=alive.length;
    const interval=n<=1?.016:n<=2?.033:n<=5?.066:n<=10?.1:
     n<=20?.15:n<=30?.25:n<=40?.35:.5;
    m.march+=dt;
    while(m.march>=interval){
     m.march-=interval;
     const dx=m.dir*3;
     // Quando um sobrevivente chega à borda, a formação inteira troca de sentido e desce.
     if(alive.some(a=>a.x+dx<4||a.x+dx+24>316)){
      m.dir*=-1;alive.forEach(a=>a.y+=11);
     }else alive.forEach(a=>a.x+=dx);
     m.frame^=1;
    }
    if(m.ufo){
     m.ufo.x+=m.ufo.dir*56*dt;
     if(m.ufo.x < -24 || m.ufo.x > W+24){m.ufo=null;m.ufoTimer=22}
    }else{
     m.ufoTimer-=dt;
     if(m.ufoTimer<=0){
      const dir=m.wave%2?1:-1;m.ufo={x:dir>0?-22:W,dir};
     }
    }
    // Descending aliens also destroy the parts of a shelter they touch.
    for(const a of alive)if(a.y+14>=229&&a.y<=253){
     for(const b of m.bunkers)for(let r=0;r<b.blocks.length;r++)for(let c=0;c<b.blocks[r].length;c++){
      const x=b.x+c*4,y=b.y+r*4;
      if(x+4>a.x&&x<a.x+24&&y+4>a.y&&y<a.y+16)b.blocks[r][c]=0;
     }
    }
    m.fire-=dt;
    if(m.fire<=0&&m.enemy.length<2){
     // Only the lowest surviving alien in each column can shoot.
     const bottom=alive.filter(a=>!alive.some(v=>Math.abs(v.x-a.x)<2&&v.y>a.y));
     const a=bottom[Math.floor(Math.random()*bottom.length)];
     m.enemy.push({x:a.x+12,y:a.y+16,phase:0,type:Math.floor(Math.random()*3)});
     m.fire=.65+1.05*(alive.length/45);
    }
    for(const b of m.shots){
     // Passos curtos evitam atravessar alvos com o disparo mais rápido.
     const travel=480*dt,steps=Math.max(1,Math.ceil(travel/4));
     for(let step=0;step<steps;step++){
      b.y-=travel/steps;
      if(b.y < -10||shieldHit(b,5)){b.y=-30;break}
      if(m.ufo&&b.x>=m.ufo.x&&b.x<=m.ufo.x+32&&b.y<=24&&b.y+8>=10){
       const bonus=[100,50,50,100,150,100,100,50,300,100,100,100,50,150,100,50];
       score+=bonus[(m.shotCount-1)%bonus.length];
       m.bursts.push({x:m.ufo.x+11,y:17,life:.35});m.ufo=null;m.ufoTimer=22;
       b.y=-30;beep(780,.16);break;
      }
      const intercepted=m.enemy.find(e=>Math.abs(e.x-b.x)<5&&Math.abs(e.y-b.y)<9);
      if(intercepted){
       m.bursts.push({x:b.x,y:b.y,life:.18});
       intercepted.y=H+30;b.y=-30;break;
      }
      for(const a of alive)if(a.alive&&b.x>=a.x&&b.x<=a.x+24&&b.y<=a.y+16&&b.y+7>=a.y){
       a.alive=false;b.y=-30;score+=[30,20,10][a.type];
       m.bursts.push({x:a.x+11,y:a.y+7,life:.2});beep(690);break;
      }
      if(b.y===-30)break;
     }
    }
    for(const b of m.enemy){
     b.phase+=dt*18;
     b.y+=78*dt;
     if(shieldHit(b,6)){b.y=H+30;continue}
     if(!m.respawn&&b.x>=m.p&&b.x<=m.p+22&&b.y+7>=286&&b.y<=298){
      b.y=H+30;lives--;beep(170);
      m.bursts.push({x:m.p+11,y:292,life:.65});
      if(lives<=0){finish(false,'Sua nave foi destruída.');return}
      m.respawn=1.4;m.p=149;pauseRound();return;
     }
    }
    m.shots=m.shots.filter(b=>b.y>=-10);m.enemy=m.enemy.filter(b=>b.y<H);
    if(alive.some(a=>a.y>265))finish(false,'Os invasores chegaram à base.');
   },
   draw(){
    const m=model;
    drawInvaderSky();
    m.aliens.forEach(a=>{
     if(!a.alive)return;
     const pattern=(m.frame?alienAlternate:aliens)[a.type];
     const width=pattern[0].length*2;
     sprite(pattern,Math.round(a.x+(24-width)/2),Math.round(a.y),2,C.light);
    });
    for(const b of m.bunkers)for(let r=0;r<b.blocks.length;r++)for(let c=0;c<b.blocks[r].length;c++)
     if(b.blocks[r][c])rect(b.x+c*4,b.y+r*4,4,4,C.mid);
    if(!m.respawn||Math.floor(m.respawn*10)%2===0)sprite(ship,Math.round(m.p+2),280,2,C.light);
    if(m.ufo)sprite(bonusSprite,Math.round(m.ufo.x),10,2,C.light);
    m.shots.forEach(b=>rect(b.x,b.y,3,8,C.light));
    m.enemy.forEach(b=>{
     const x=b.x+Math.round(Math.sin(b.phase)*1);
     rect(x,b.y-5,2,11,C.light);
     rect(x-2,b.y,6,2,C.light);
    });
    for(const b of m.bursts){
     const d=4+Math.round((.65-b.life)*9);
     rect(b.x-d,b.y-2,4,4,C.soft);rect(b.x+d,b.y-2,4,4,C.soft);
     rect(b.x-2,b.y-d,4,4,C.light);rect(b.x-2,b.y+d,4,4,C.light);
    }
    rect(0,308,W,3,C.mid);label('ONDA '+m.wave,280,12,9,C.light);
    if(m.wavePause>0)label('ONDA '+m.wave,160,170,16,C.light);
   }
  };
}
