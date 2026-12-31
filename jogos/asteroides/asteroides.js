// Asteroides: movimento com inércia, rotação e fragmentação.
extraGames.asteroides = function(api) {
  const {rect,line,text,dark,mid,light} = api.visual;
  const W=320, H=360;
  const ACCELERATION=220, MAX_SPEED=250, DRAG_PER_FRAME=.9965;
  const sky=CampoEstelar.criar(W,H);
  let ship, rocks, shots, sparks, wave, cooldown, safe, wait;
  const wrap = (v,n) => (v%n+n)%n;
  // A menor distância pode passar pelas bordas, pois a tela se fecha sobre si mesma.
  function distance(a,b) {
    const dx=Math.abs(a.x-b.x), dy=Math.abs(a.y-b.y);
    return Math.hypot(Math.min(dx,W-dx),Math.min(dy,H-dy));
  }
  function makeRock(x,y,size) {
    const angle=Math.random()*Math.PI*2, speed=(size===3?24:size===2?37:52)+wave*2;
    const points=Array.from({length:12},(_,i)=>({
      angle:i*Math.PI*2/12, radius:(i%3===1?.55+Math.random()*.18:.83+Math.random()*.22)*[0,10,19,30][size]
    }));
    return {x,y,size,r:[0,10,19,30][size],vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed,
      angle:0,spin:(Math.random()-.5)*1.2,points};
  }
  // A nave volta ao centro protegida por alguns segundos e as rochas grandes nascem pelas bordas.
  function nextWave() {
    ship={x:W/2,y:H/2,vx:0,vy:0,angle:-Math.PI/2};
    shots=[]; sparks=[]; cooldown=0; safe=2; wait=0;
    rocks=Array.from({length:Math.min(10,3+wave)},(_,i)=>{
      const edge=i%4, t=.08+Math.random()*.84;
      return makeRock(edge===0?12:edge===1?W-12:t*W,edge===2?12:edge===3?H-12:t*H,3);
    });
  }
  function init() {
    wave=1;
    nextWave(); api.setLives(3,'ship');
  }
  function burst(x,y) { sparks.push({x,y,age:0}); }
  // Desenha a parte do objeto que atravessou uma borda também no lado oposto.
  function copies(x,y,r,draw) {
    const xs=[x],ys=[y];
    if(x<r)xs.push(x+W);if(x>W-r)xs.push(x-W);
    if(y<r)ys.push(y+H);if(y>H-r)ys.push(y-H);
    for(const xx of xs)for(const yy of ys)draw(xx,yy);
  }
  // O projétil herda a velocidade da nave, além do impulso na direção do bico.
  function fire() {
    if(cooldown>0||wait>0)return;
    const dx=Math.cos(ship.angle),dy=Math.sin(ship.angle);
    shots.push({x:wrap(ship.x+dx*7,W),y:wrap(ship.y+dy*7,H),vx:dx*220+ship.vx,vy:dy*220+ship.vy,life:1});
    cooldown=.22;api.beep(650);
  }
  function press(key){if(key==='fire')fire();}
  function step(dt,keys) {
    if (wait>0) { wait-=dt; if(wait<=0){nextWave();api.pauseRound('Onda '+wave+' · Espaço para continuar');} return; }
    safe=Math.max(0,safe-dt); cooldown=Math.max(0,cooldown-dt);
    ship.angle+=((keys.has('right')?1:0)-(keys.has('left')?1:0))*4.2*dt;
    if(keys.has('up')) {
      ship.vx+=Math.cos(ship.angle)*ACCELERATION*dt; ship.vy+=Math.sin(ship.angle)*ACCELERATION*dt;
      const speed=Math.hypot(ship.vx,ship.vy);
      if(speed>MAX_SPEED){ship.vx*=MAX_SPEED/speed;ship.vy*=MAX_SPEED/speed;}
    }
    // O atrito reduz a velocidade aos poucos, mesmo quando o propulsor é solto.
    ship.vx*=Math.pow(DRAG_PER_FRAME,dt*60); ship.vy*=Math.pow(DRAG_PER_FRAME,dt*60);
    ship.x=wrap(ship.x+ship.vx*dt,W); ship.y=wrap(ship.y+ship.vy*dt,H);
    if(keys.has('fire'))fire();
    for(const r of rocks){r.x=wrap(r.x+r.vx*dt,W);r.y=wrap(r.y+r.vy*dt,H);r.angle+=r.spin*dt;}
    // As rochas novas são adicionadas só depois de verificar todos os tiros.
    const fragments=[];
    for(const s of shots) {
      s.x=wrap(s.x+s.vx*dt,W);s.y=wrap(s.y+s.vy*dt,H);s.life-=dt;
      const r=rocks.find(r=>!r.dead&&distance(s,r)<r.r);
      if(r&&s.life>0) {
        r.dead=true;s.life=0;burst(r.x,r.y);api.points((4-r.size)*50);api.beep(380);
        if(r.size>1) for(let i=0;i<2;i++) fragments.push(makeRock(r.x,r.y,r.size-1));
      }
    }
    shots=shots.filter(s=>s.life>0); rocks=rocks.filter(r=>!r.dead).concat(fragments);
    if(safe<=0&&rocks.some(r=>distance(ship,r)<r.r+3.5)) {
      burst(ship.x,ship.y);api.beep(150);
      if(!api.hurt())return;
      ship={x:W/2,y:H/2,vx:0,vy:0,angle:-Math.PI/2};safe=3;
    }
    for(const s of sparks)s.age+=dt;
    sparks=sparks.filter(s=>s.age<.45);
    if(!rocks.length){wave++;wait=1.5;api.beep(760);}
  }
  function draw() {
    rect(0,0,W,H,dark);sky(rect,mid,performance.now()/1000);
    for(const r of rocks) {
      copies(r.x,r.y,r.r+2,(x,y)=>{
        const pts=r.points.map(p=>[x+Math.cos(p.angle+r.angle)*p.radius,y+Math.sin(p.angle+r.angle)*p.radius]);
        pts.forEach((p,i)=>line(...p,...pts[(i+1)%pts.length],light,2));
        if(r.size>1){line(x-5,y,x+2,y-5,mid,2);line(x+3,y+5,x+8,y+1,mid,2);}
      });
    }
    for(const s of shots)copies(s.x,s.y,3,(x,y)=>rect(x-2,y-2,4,4,light));
    for(const s of sparks)for(let i=0;i<8;i++){
      const a=i*Math.PI/4,r=4+s.age*35;rect(s.x+Math.cos(a)*r,s.y+Math.sin(a)*r,3,3,light);
    }
    if(safe<=0||Math.floor(safe*8)%2===0) {
      copies(ship.x,ship.y,10,(cx,cy)=>{
        const transform=([x,y])=>[cx+(x*Math.cos(ship.angle)-y*Math.sin(ship.angle))*.5,cy+(x*Math.sin(ship.angle)+y*Math.cos(ship.angle))*.5];
        const pts=[[15,0],[-11,-10],[-7,0],[-11,10]].map(transform);
        pts.forEach((p,i)=>line(...p,...pts[(i+1)%pts.length],light,1));
        if(api.keys.has('up'))line(...transform([-9,0]),...transform([-18,0]),mid,2);
      });
    }
    text('ONDA '+wave,160,15,11,light);
    if(wait>0)text('ONDA '+wave,160,180,15,light);
  }
  return {init,step,draw,press};
};

extraGames['asteroides'].config={
  name:"Asteroides",
  help:"← → ou A D giram · ↑ ou W acelera · Espaço dispara.",
  buttons:[["up","↑"],["left","←"],["right","→"]],
  action:"DISPARAR",
  intro:"Desvie dos asteroides"
};
