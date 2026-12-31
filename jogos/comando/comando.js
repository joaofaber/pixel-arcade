// Míssil Comando: defesa das cidades em ondas.
extraGames.comando = function(api) {
  const {rect, line, sprite, text, dark, mid, light} = api.visual;
  const citiesX = [54, 90, 126, 194, 230, 266];
  const basesX = [14, 160, 306];
  const MAX_AMMO=30;
  let cities, ammo, incoming, shots, blasts, cursor, wave, pending, spawn, rest, scene, backdrop;
  function selectScene(previous) {
    scene=CenasCidades.sortear(previous);
    backdrop=CenasCidades.criar(scene,light,mid);
  }
  function init() {
    cities = citiesX.map((x,i) => ({x,alive:true,tower:i%2===1,top:i%2===1?304:318}));
    ammo = MAX_AMMO; incoming = []; shots = []; blasts = [];
    cursor = {x:160,y:150}; wave = 1; rest = 0; selectScene(); beginWave();
    api.setLives(6, 'city');
  }
  // Cada onda define quantos mísseis inimigos ainda precisam aparecer, até o limite de 30.
  function beginWave() { pending = Math.min(30, 6 + wave * 2); spawn = .7; }
  function muzzle(base){
    const dx=cursor.x-base,dy=cursor.y-326;
    const scale=14/Math.hypot(dx,dy);
    return {x:Math.round(base+dx*scale),y:Math.round(326+dy*scale)};
  }
  // A base mais próxima da mira dispara. As três bases usam a mesma munição.
  function launch() {
    if (rest > 0) return;
    if (!ammo) { api.beep(180); return; }
    const base=basesX.reduce((a,b)=>Math.abs(a-cursor.x)<Math.abs(b-cursor.x)?a:b);
    ammo--;
    const tip=Math.hypot(cursor.x-base,cursor.y-326)<14?cursor:muzzle(base);
    shots.push({...tip,sx:tip.x,sy:tip.y,tx:cursor.x,ty:cursor.y});
    api.beep(550);
  }
  function aim(x,y,fire) {
    cursor.x = Math.max(2, Math.min(318,x));
    cursor.y = Math.max(12, Math.min(321,y));
    if (fire) launch();
  }
  function press(key) { if (key === 'fire') launch(); }
  // Cada míssil escolhe como destino uma cidade que ainda está de pé.
  function spawnEnemy() {
    const targets = cities.filter(c => c.alive);
    if (!targets.length) return;
    const target = targets[Math.floor(Math.random()*targets.length)];
    const x = 12 + Math.random()*296;
    incoming.push({x,y:8,sx:x,sy:8,tx:target.x,ty:target.top,speed:23+Math.min(24,wave*2)});
  }
  function step(dt, keys) {
    if (rest > 0) {
      rest -= dt;
      if (rest <= 0) { wave++; ammo = MAX_AMMO; selectScene(scene); beginWave(); api.pauseRound('Onda '+wave+' · Espaço para continuar'); }
      return;
    }
    const dx = (keys.has('right')?1:0)-(keys.has('left')?1:0);
    const dy = (keys.has('down')?1:0)-(keys.has('up')?1:0);
    aim(cursor.x+dx*130*dt,cursor.y+dy*130*dt,false);
    spawn -= dt;
    if (pending > 0 && spawn <= 0) { spawnEnemy(); pending--; spawn = Math.max(.38,1.2-wave*.07); }
    // O míssil de defesa viaja até a mira, onde inicia uma explosão temporária.
    for (const s of shots) {
      const distance = Math.hypot(s.tx-s.x,s.ty-s.y), travel = 220*dt;
      if (distance <= travel) { s.done = true; blasts.push({x:s.tx,y:s.ty,age:0}); }
      else { s.x += (s.tx-s.x)*travel/distance; s.y += (s.ty-s.y)*travel/distance; }
    }
    shots = shots.filter(s => !s.done);
    for (const b of blasts) b.age += dt;
    blasts = blasts.filter(b => b.age < 1.25);
    for (const m of incoming) {
      const distance = Math.hypot(m.tx-m.x,m.ty-m.y), travel = m.speed*dt;
      if (distance <= travel) {
        m.done = true; const city = cities.find(c => c.x === m.tx);
        if (city?.alive) { city.alive = false; api.setLives(cities.filter(c=>c.alive).length,'city'); }
        blasts.push({x:m.tx,y:m.ty,age:0}); api.beep(160);
      } else {
        m.x += (m.tx-m.x)*travel/distance; m.y += (m.ty-m.y)*travel/distance;
        // Um míssil interceptado também explode e pode causar uma reação em cadeia.
        if (blasts.some(b => Math.hypot(b.x-m.x,b.y-m.y) < radius(b))) {
          m.done = true; blasts.push({x:m.x,y:m.y,age:0}); api.points(25); api.beep(700);
        }
      }
    }
    incoming = incoming.filter(m => !m.done);
    if (!cities.some(c => c.alive)) { api.end('Todas as cidades foram perdidas.'); return; }
    // Quando sobram apenas as cidades e a munição, ambas dão pontos antes da próxima onda.
    if (!pending && !incoming.length && !shots.length && !blasts.length) {
      api.points(cities.filter(c=>c.alive).length*100 + ammo*5);
      rest = 2; api.beep(760);
    }
  }
  function radius(b) { return 31*Math.sin(Math.PI*Math.min(1,b.age/1.25)); }
  function drawBuilding(c) {
    ConstrucoesPixel.desenhar(c.tower?'predio':'casa',c.x,338,1,rect,{dark,mid,light});
  }
  function draw() {
    backdrop(rect);
    // Estrelas fixas e discretas deixam os rastros legíveis.
    for (let i=0;i<35;i++) rect((i*79+17)%316,(i*43+11)%290,2,2,mid);
    rect(0,338,320,22,dark); rect(0,338,320,3,mid);
    for (const c of cities) {
      if (c.alive) drawBuilding(c);
      else { rect(c.x-12,335,24,3,dark); rect(c.x-6,332,5,3,mid); }
    }
    basesX.forEach(x => {
      const tip=muzzle(x);
      for(let i=0;i<=7;i++){
        const size=i>=6?6:4;
        rect(x+(tip.x-x)*i/7-size/2,326+(tip.y-326)*i/7-size/2,size,size,dark);
      }
      sprite('launcher',x-14,320,2,dark);
      rect(x-2,324,4,4,mid);
    });
    // Um único indicador mostra a munição compartilhada pelas bases.
    text('MUNIÇÃO '+ammo,54,354,10,light);
    rect(112,344,188,12,mid);rect(114,346,184,8,dark);
    for(let i=0;i<MAX_AMMO;i++)rect(118+i*6,348,4,4,i<ammo?light:mid);
    for (const m of incoming) {
      line(m.sx,m.sy,m.x,m.y,mid,2); rect(m.x-2,m.y-2,5,5,dark);
    }
    for (const s of shots) { line(s.sx,s.sy,s.x,s.y,dark,2); rect(s.x-2,s.y-2,4,4,dark); }
    for (const b of blasts) {
      const r = radius(b);
      for (let y=-r;y<=r;y+=3) for (let x=-r;x<=r;x+=3) {
        const d=Math.hypot(x,y);
        if (d<r && (d>r-4 || (Math.round(x+y)%4===0))) rect(b.x+x,b.y+y,3,3,dark);
      }
    }
    line(cursor.x-8,cursor.y,cursor.x+8,cursor.y,dark,2);
    line(cursor.x,cursor.y-8,cursor.x,cursor.y+8,dark,2);
    text('ONDA '+wave,160,15,11);
    if (rest > 0) text('PRÓXIMA ONDA',160,172,15);
  }
  return {init,step,draw,press,aim};
};

extraGames['comando'].config={
  name:"Míssil Comando",
  help:"Toque ou clique para mirar e lançar. Use setas ou WASD e Espaço no teclado.",
  buttons:[["up","↑"],["left","←"],["down","↓"],["right","→"]],
  action:"LANÇAR",
  intro:"Proteja as cidades"
};
