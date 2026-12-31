extraGames['rota-estelar']=function(api){
  const {rect,text,light,mid,dark}=api.visual;
  const W=320,H=192,TOP=25,BOTTOM=H-4;
  const sky=criarCenariosRota(api.ctx,api.visual);
  const phaseNames=['Júpiter','Nebulosa','Buraco negro'];
  const playerSize=RotaEstelarSprites.size('nave',1);
  const enemyScale=1.5;
  const bossHealthMultiplier=2.5;
  const types={
    batedor:{speed:100,hp:1}, dardo:{speed:100,hp:1},
    sentinela:{speed:55,hp:3,points:250},
    kamikaze:{speed:84,hp:1}, serpente:{speed:68,hp:5},
    bombardeiro:{speed:65,hp:4}, torre:{speed:28,hp:3},
    mina:{speed:38,hp:1}, escudo:{speed:36,hp:5},
    foguete:{speed:215,hp:1}, colmeia:{speed:32,hp:6},
    cria:{speed:91,hp:1,points:50}, fantasma:{speed:54,hp:2},
    aranha:{speed:48,hp:3}, divisor:{speed:65,hp:3}, cacador:{speed:42,hp:3},
    canhao:{hp:6*bossHealthMultiplier,scale:1.5,points:300}
  };
  // Cada linha define a formação e o confronto que encerra o setor.
  const sectors=[
    ['Nave de cerco','chefe',24,3,'batedor batedor dardo sentinela kamikaze dardo mina batedor sentinela kamikaze batedor dardo'],
    ['Bombardeiro pesado','pesado',26,3,'bombardeiro torre dardo mina bombardeiro batedor torre sentinela kamikaze bombardeiro mina dardo'],
    ['Fortaleza voadora','fortaleza',20,5,'escudo dardo torre foguete sentinela bombardeiro mina escudo kamikaze torre foguete dardo'],
    ['Aranha gigante','aranha',28,4,'aranha serpente dardo aranha mina kamikaze divisor serpente aranha torre dardo divisor'],
    ['Colmeia rainha','rainha',32,3,'colmeia aranha mina divisor serpente colmeia dardo kamikaze bombardeiro aranha divisor mina'],
    ['Serpente mecânica','serpente',36,3,'serpente divisor aranha foguete colmeia serpente mina escudo divisor kamikaze serpente foguete'],
    ['Cruzador blindado','cruzador',30,4,'fantasma cacador torre escudo foguete fantasma mina cacador divisor bombardeiro escudo dardo'],
    ['Naves gêmeas','gemea',20,3,'cacador fantasma kamikaze serpente cacador foguete aranha colmeia fantasma divisor cacador mina'],
    ['Nave-mãe','mae',54,5,'escudo fantasma torre cacador colmeia foguete serpente divisor bombardeiro aranha kamikaze cacador']
  ].map(([name,boss,hp,scale,wave])=>({name,boss,hp,scale,wave:wave.split(' ')}));
  const waveCount=3, waveDuration=19;
  const lanes=[64,90,128,54,115,75,138,102,48,122,70,100];
  const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
  let ship,enemies,shots,hostile,bursts,time,encounter,bossArrived,cooldown,index,sector,totalHp;
  let phase,rocks,fragments,rain,finish,intro;
  const powerLabels={double:'Tiro duplo', spread:'Tiro triplo', shield:'Escudo', bomb:'Bomba atômica'};
  const powerPixels={
    double:[[2,3,9,2],[2,8,9,2]],
    spread:[[2,2,3,3],[2,8,3,3],[9,5,3,3]],
    shield:[[2,2,10,2],[2,4,2,5],[10,4,2,5],[4,9,2,2],[8,9,2,2],[6,11,2,2]]
  };
  let pickups,weapon,shield,bombFlash,bombPaths;

  // Recria o cenário e os inimigos do setor. A arma equipada acompanha a nave até perder uma vida.
  function startSector(n){
    index=n;
    sector=sectors[n];
    phase=Math.floor(n/3)+1;
    rocks=[];
    fragments=[];
    pickups=[];
    bombFlash=0;
    rain={next:1.4,remaining:0,direction:n%2===0?1:-1};
    ship={x:45,y:96,safe:0};
    enemies=[];shots=[];hostile=[];bursts=[];
    time=0;encounter=0;bossArrived=false;cooldown=0;
    finish=null;
    intro=n%3===0;
  }

  function init(){
    api.setLives(3,'rota-estelar');
    weapon=null;
    shield=0;
    startSector(0);
  }

  function spawn(kind,y,x=W+12,options={}){
    const config={scale:enemyScale,...types[kind],...options};
    const spriteName=config.spriteName||kind;
    const size=RotaEstelarSprites.size(spriteName,config.scale);
    const enemy={...config,...size,kind,spriteName,x,y,baseY:y,age:0,fire:1.1,flash:0,tail:[]};
    enemies.push(enemy);
    return enemy;
  }

  // Cria o chefe do setor e, nos casos especiais, a segunda nave gêmea ou os três canhões da Fortaleza.
  function beginBoss(){
    bossArrived=true;
    const {boss,hp,scale}=sector;
    const variants={aranha:'aranhaGigante',serpente:'serpenteMecanica'};
    const config={boss:true,hp:hp*bossHealthMultiplier,scale:scale/2,spriteName:variants[boss]||boss,points:index%3===2?3000:1500};
    const leader=spawn(boss,boss==='gemea'?60:96,W+52,config);
    if(boss==='gemea')spawn(boss,132,W+52,{...config,fire:1.8});
    if(boss==='fortaleza'){
      for(const offset of [-20,0,20]){
        spawn('canhao',96+offset,leader.x-44,{parent:leader,offset,fire:2+offset/40});
      }
    }
    totalHp=bossHealth();
  }

  function bossHealth(){
    return enemies.reduce((sum,e)=>sum+(e.boss||e.parent?e.hp:0),0);
  }

  function shoot(){
    if(finish||cooldown>0)return;
    const x=ship.x+playerSize.width/2;
    if(weapon==='double'){
      for(const offset of [-3,3])shots.push({x,y:ship.y+offset,vy:0});
    }else{
      const slopes=weapon==='spread'?[-85,0,85]:[0];
      for(const vy of slopes)shots.push({x,y:ship.y,vy});
    }
    cooldown=.16;
    api.beep(630,.025);
  }

  function overlaps(a,b,halfWidth,halfHeight){
    return Math.abs(a.x-b.x)<halfWidth&&Math.abs(a.y-b.y)<halfHeight;
  }

  function impact(x,y,size){bursts.push({x,y,size,age:0});}

  function moveShip(dt,keys){
    ship.safe=Math.max(0,ship.safe-dt);
    const dx=Number(keys.has('right'))-Number(keys.has('left'));
    const dy=Number(keys.has('down'))-Number(keys.has('up'));
    const distance=116*dt/(dx&&dy?Math.SQRT2:1);
    const w=playerSize.width/2,h=playerSize.height/2;
    ship.x=clamp(ship.x+dx*distance,w,W-w);
    ship.y=clamp(ship.y+dy*distance,TOP+h,BOTTOM-h);
  }

  // Os elos percorrem a mesma trajetória da cabeça com atraso. A quantidade cai conforme o chefe perde vida.
  function moveSnake(e){
    const length=e.boss?Math.ceil(e.hp/(3*bossHealthMultiplier)):e.hp-1;
    e.tail=[];
    for(let i=0;i<=length;i++){
      const t=e.age-i*(e.boss ? .14 : .15);
      let x,y;
      if(e.boss){
        const angle=t*.78;
        x=t<0?351:183+168*Math.cos(angle);
        y=96+51*Math.sin(angle)+10*Math.sin(angle*2);
      }else{
        x=W+12-t*e.speed;
        y=e.baseY+24*Math.sin(t*3);
      }
      if(i===0){e.x=x;e.y=y;}
      else e.tail.push({x,y});
    }
  }

  function moveBoss(e,dt){
    if(e.kind==='serpente')return moveSnake(e);
    const target=e.kind==='pesado'?155+98*Math.cos(e.age*1.2):W-e.width/2-22;
    e.x+=clamp(target-e.x,-90*dt,90*dt);
    if(e.kind==='pesado')e.y=43;
    else if(e.kind==='aranha')e.y=96-54*Math.cos(e.age*1.7);
    else if(e.kind==='gemea')e.y=e.baseY+26*Math.sin(e.age*2.3);
    else if(e.kind==='mae'){
      const baseHp=e.hp/bossHealthMultiplier;
      e.stage=baseHp>36?1:baseHp>18?2:3;
      if(e.laser>0)e.laser=Math.max(0,e.laser-dt);
      else{
        e.y+=clamp(ship.y-e.y,-30*dt,30*dt);
        e.y=clamp(e.y,69,124);
        if(e.stage>=2&&(e.nextLaser||0)<=e.age){
          e.laser=1.55;
          e.nextLaser=e.age+(e.stage===3?3.6:5);
          api.beep(850,.15);
        }
      }
    }else e.y=96+Math.sin(e.age*1.55)*(e.kind==='fortaleza'?26:40);
  }

  function moveCommon(e,dt){
    if(e.parent){e.x=e.parent.x-44;e.y=e.parent.y+e.offset;return;}
    if(e.kind==='serpente')return moveSnake(e);
    if(e.kind==='foguete'&&e.age<1.2)return;
    e.x-=e.speed*dt;
    switch(e.kind){
      case 'torre':e.y=BOTTOM-e.height/2;break;
      case 'bombardeiro':e.y=40+6*Math.sin(e.age*2);break;
      case 'aranha':e.y=32+45*(1-Math.cos(e.age*1.8));break;
      case 'cacador':case 'kamikaze':case 'cria':{
        const speed=e.kind==='cacador'?45:32;
        e.y+=clamp(ship.y-e.y,-speed*dt,speed*dt);
        break;
      }
      case 'foguete':break;
      case 'mina':
        e.y=e.baseY+6*Math.sin(e.age*2);
        if(!e.fuse&&Math.hypot(e.x-ship.x,e.y-ship.y)<39)e.fuse=.45;
        if(e.fuse&&(e.fuse-=dt)<=0){
          e.hp=0;impact(e.x,e.y,32);
          for(let i=0;i<8;i++)bullet(e,74*Math.cos(i*Math.PI/4),74*Math.sin(i*Math.PI/4));
        }
        break;
      default:
        e.y=e.baseY+Math.sin(e.age*2.9)*12;
        if(e.kind==='fantasma')e.hidden=e.age%2.6>1.55;
    }
  }

  function bullet(e,vx,vy,bomb=false){
    hostile.push({x:e.x,y:e.y,vx,vy,bomb});
  }

  function attack(e){
    if(e.x>W-e.width/2||e.x<0||e.fire>0)return;
    const aim=clamp((ship.y-e.y)*.7,-65,65);
    e.fire=1.7;
    switch(e.kind){
      case 'torre':bullet(e,-88,-64);break;
      case 'pesado':case 'bombardeiro':
        bullet(e,0,96,true);
        if(e.boss)bullet(e,-115,44);
        e.fire=e.boss ? .75 : 1;
        break;
      case 'colmeia':case 'rainha':
        spawn('cria',e.y,e.x-e.width/2);
        if(e.boss)bullet(e,-120,aim);
        e.fire=e.boss?1.05:1.65;
        break;
      case 'escudo':case 'cruzador':
        for(const vy of e.boss?[-36,0,36]:[aim])bullet(e,-120,vy);
        e.fire=2.3;
        break;
      case 'cacador':
        bullet(e,-135,aim);
        e.volley=(e.volley||0)+1;
        e.fire=e.volley%3===0?1.8:.18;
        break;
      case 'chefe':case 'fortaleza':
        if(e.shield)return;
        for(const vy of [-42,0,42])bullet(e,-142,vy);
        e.fire=1.15;
        break;
      case 'mae':
        if(e.stage!==2)spawn('cria',e.y+(e.age%2<1?-30:30),e.x-40);
        for(const vy of e.stage===3?[-48,0,48]:[-30,30])bullet(e,-110,vy);
        e.fire=1.65;
        break;
      case 'aranha':case 'sentinela':case 'canhao':case 'gemea':
        bullet(e,-142,aim);
        if(e.boss&&e.kind==='aranha')bullet(e,-112,-aim);
        break;
      default:return;
    }
    api.beep(240,.045);
  }

  function moveEnemies(dt){
    for(const e of enemies){
      e.age+=dt;
      e.flash=Math.max(0,e.flash-dt);
      e.fire-=dt;
      if(e.boss)moveBoss(e,dt);
      else moveCommon(e,dt);
      if(e.kind==='fortaleza')e.shield=enemies.some(other=>other.parent===e&&other.hp>0);
      attack(e);
      if(e.kind==='escudo'||e.kind==='cruzador')e.shield=e.fire<=1.1;
    }
  }

  function touches(e,point,w,h){
    if(e.hp<=0||e.hidden)return false;
    const linkRadius=e.boss?9:4.5;
    return overlaps(point,e,w+e.width/2,h+e.height/2)||
      e.tail.some(part=>overlaps(point,part,w+linkRadius,h+linkRadius));
  }

  // Resolve o escudo e a vida do alvo antes de contabilizar pontos e sortear um item.
  function damageEnemy(e,x,y){
    impact(x,y,4);
    if(e.shield)return;
    e.hp--;
    e.flash=.09;
    if(e.hp>0)return;
    impact(e.x,e.y,e.width/2);
    api.points(e.points||100*types[e.kind].hp);
    api.beep(340,.09);
    if(!e.boss&&!e.parent&&e.kind!=='cria'&&e.x>=0&&e.x<W&&Math.random()<.22){
      const roll=Math.random();
      const type=roll<.06?'bomb':roll<.37?'shield':roll<.69?'double':'spread';
      pickups.push({type,x:e.x,y:clamp(e.y,TOP+7,BOTTOM-7)});
    }
    if(e.kind==='divisor'){
      for(const dy of [-12,12])spawn('cria',clamp(e.y+dy,32,160),e.x);
    }
  }

  // O escudo tem duração. A bomba limpa ameaças comuns e os dois poderes de tiro substituem a arma equipada.
  function collectPower(type){
    api.beep(920,.12);
    if(type==='shield'){
      shield=8;
    }else if(type==='bomb'){
      bombFlash=.48;
      for(const e of enemies){
        if(e.hp<=0||e.boss||e.parent||e.x<0||e.x>W)continue;
        impact(e.x,e.y,22);
        e.hp=0;
        api.points(e.points||100*types[e.kind].hp);
      }
      for(const rock of rocks)if(rock.warning<=0)impact(rock.x,rock.y,16);
      rocks=[];fragments=[];hostile=[];
      api.beep(95,.3);
    }else{
      weapon=type;
    }
  }

  function movePickups(dt){
    for(const item of pickups){
      item.x-=48*dt;
      if(overlaps(item,ship,12,10)){
        item.collected=true;
        collectPower(item.type);
      }
    }
    pickups=pickups.filter(item=>!item.collected&&item.x>-8);
  }

  // As chuvas alternam a borda de entrada. Os fragmentos também podem atingir inimigos.
  function moveAsteroids(dt){
    if(time>=rain.next){
      if(rain.remaining===0)rain.remaining=4;
      // A posição prevista aparece na borda antes de a pedra entrar.
      const direction=rain.direction;
      const speed=58+Math.random()*30;
      rocks.push({
        x:52+Math.random()*(W-82),y:direction>0?TOP-10:H+7,
        vx:-12-Math.random()*16,vy:direction*speed,warning:.65
      });
      rain.remaining--;
      if(rain.remaining===0){
        rain.direction*=-1;
        rain.next=time+4.4;
      }else rain.next=time+.64;
    }
    for(const rock of rocks){
      if(rock.warning>0){rock.warning-=dt;continue;}
      rock.x+=rock.vx*dt;
      rock.y+=rock.vy*dt;
    }
    rocks=rocks.filter(r=>r.x>-7&&r.y>=TOP-11&&r.y<=H+8);
    for(const part of fragments){
      part.x+=part.vx*dt;
      part.y+=part.vy*dt;
      part.life-=dt;
      if(part.life<=0||part.x<0||part.x>=W||part.y<TOP||part.y>H){
        part.life=0;
        continue;
      }
      const target=enemies.find(e=>touches(e,part,1.5,1.5));
      if(target){
        damageEnemy(target,part.x,part.y);
        part.life=0;
      }
    }
    fragments=fragments.filter(p=>p.life>0);
  }

  function shatter(rock){
    rock.broken=true;
    impact(rock.x,rock.y,10);
    api.beep(190,.08);
    const rotation=Math.random()*Math.PI/3;
    for(let i=0;i<6;i++){
      const angle=rotation+i*Math.PI/3;
      fragments.push({
        x:rock.x,y:rock.y,vx:72*Math.cos(angle),vy:72*Math.sin(angle),life:1.4
      });
    }
  }

  // Testa o trecho percorrido pelo tiro no quadro, incluindo o deslocamento diagonal.
  function hitEnemies(dt){
    for(const shot of shots){
      const travel=260*dt;
      const rise=(shot.vy||0)*dt;
      const path={x:shot.x+travel/2,y:shot.y+rise/2};
      shot.x+=travel;
      shot.y+=rise;
      const halfWidth=3.5+travel/2;
      const e=enemies.find(target=>touches(target,path,halfWidth,1+Math.abs(rise)/2));
      const rock=rocks.find(r=>!r.broken&&r.warning<=0&&overlaps(r,path,halfWidth+6,6));
      if(rock&&(!e||rock.x-6<e.x-e.width/2)){
        shatter(rock);
        shot.hit=true;
      }else if(e){
        damageEnemy(e,shot.x,shot.y);
        shot.hit=true;
      }
    }
    if(rocks.length)rocks=rocks.filter(r=>!r.broken);
  }

  function hitShip(){
    if(ship.safe>0||shield>0)return;
    const w=playerSize.width/2-1,h=playerSize.height/2-1;
    const projectile=hostile.some(s=>overlaps(s,ship,w+(s.bomb?3.5:2),h+2));
    const collision=enemies.some(e=>touches(e,ship,w,h)||
      (e.laser>0&&e.laser<=.45&&ship.x<e.x&&Math.abs(ship.y-e.y)<h+3));
    const asteroid=rocks.find(r=>r.warning<=0&&overlaps(r,ship,w+6,h+5));
    const fragment=fragments.find(p=>overlaps(p,ship,w+1.5,h+1.5));
    if(!projectile&&!collision&&!asteroid&&!fragment)return;
    if(asteroid){
      shatter(asteroid);
      rocks=rocks.filter(r=>r!==asteroid);
    }
    if(fragment)fragments=fragments.filter(p=>p!==fragment);
    impact(ship.x,ship.y,13);
    weapon=null;
    api.beep(145,.15);
    if(!api.hurt())return;
    hostile=[];
    ship={x:45,y:96,safe:2};
  }

  // A destruição e a decolagem usam o relógio da partida. Reiniciar ou trocar
  // de setor descarta a sequência junto com os demais elementos em cena.
  function beginFinish(leader){
    const phaseClear=index%3===2;
    const breakAt=phaseClear ? .88 : .32;
    const blasts=[];
    function blast(x,y,radius,delay){
      blasts.push({x,y,radius,delay});
    }
    for(const e of enemies){
      if(e!==leader)blast(e.x,e.y,14,.08);
      for(const part of e.tail)blast(part.x,part.y,12,.15);
    }
    for(const rock of rocks)if(rock.warning<=0)blast(rock.x,rock.y,12,.12);
    for(const shot of [...hostile,...fragments,...shots])blast(shot.x,shot.y,5,0);

    const count=phaseClear ? 12 : 5;
    for(let i=0;i<count;i++){
      const angle=i*2.4;
      const dx=Math.cos(angle)*leader.width*.42;
      const dy=Math.sin(angle)*leader.height*.42;
      blast(leader.x+dx,leader.y+dy,10+(i%4)*3,breakAt*i/count);
    }
    blast(leader.x,leader.y,phaseClear?44:24,breakAt);
    finish={age:0,phaseClear,breakAt,blasts,leader,startX:ship.x,startY:ship.y};
    leader.laser=0;
    leader.shield=false;
    ship.safe=0;
    enemies=[];hostile=[];shots=[];rocks=[];fragments=[];bursts=[];
    api.beep(165,.16);
  }

  const launchAt=1.45, flightDuration=1.05;
  function advanceFinish(dt){
    const previous=finish.age;
    finish.age+=dt;
    const {age,breakAt,phaseClear,startX,startY}=finish;
    if(previous<breakAt&&age>=breakAt)api.beep(82,.26);
    if(phaseClear){
      // A nave recua um pouco para ganhar espaço mesmo junto à borda direita.
      const align=clamp((age-.45)/(launchAt-.45),0,1);
      const ease=align*align*(3-2*align);
      const runway=Math.min(startX,72);
      ship.x=startX+(runway-startX)*ease;
      ship.y=startY+(106-startY)*ease;
      if(age<launchAt)return;
      if(previous<launchAt)api.beep(730,.16);
      const travel=(age-launchAt)/flightDuration;
      ship.x=runway+(W+55-runway)*travel*travel;
      if(travel<1)return;
    }else if(age<breakAt+.46)return;

    // A recompensa vem após a animação, antes de preparar o próximo setor ou mostrar a vitória.
    api.addLife();
    if(index===sectors.length-1){
      api.end('Nave-mãe destruída. Missão cumprida!',true);
      return;
    }
    startSector(index+1);
    api.pauseRound(phaseClear?'Fase concluída! +1 vida.':'Setor liberado! +1 vida.');
  }

  function step(dt,keys){
    time+=dt;
    intro=false;
    if(finish){
      advanceFinish(dt);
      return;
    }
    cooldown=Math.max(0,cooldown-dt);
    shield=Math.max(0,shield-dt);
    bombFlash=Math.max(0,bombFlash-dt);
    moveShip(dt,keys);
    movePickups(dt);
    if(keys.has('fire'))shoot();
    const waveSize=sector.wave.length;
    // O número de inimigos que já entraram indica a onda e o próximo inimigo da formação.
    const wave=Math.floor(encounter/waveSize);
    const position=encounter%waveSize;
    if(wave<waveCount&&time>=wave*waveDuration+1+position*1.35){
      spawn(sector.wave[position],lanes[(position+wave*4)%lanes.length]);
      encounter++;
    }
    if(time>=waveCount*waveDuration&&!bossArrived)beginBoss();
    moveEnemies(dt);
    if(phase===3)moveAsteroids(dt);
    for(const shot of hostile){shot.x+=shot.vx*dt;shot.y+=shot.vy*dt;}
    for(const burst of bursts)burst.age+=dt;
    bursts=bursts.filter(burst=>burst.age<.28);
    hitEnemies(dt);
    if(bossArrived&&!bossHealth()){
      beginFinish(enemies.find(e=>e.boss));
      return;
    }
    shots=shots.filter(shot=>!shot.hit&&shot.x<W+8&&shot.y>=TOP&&shot.y<=H);
    enemies=enemies.filter(e=>e.hp>0&&(e.boss||e.x>-55));
    hostile=hostile.filter(s=>s.x>-5&&s.x<W+5&&s.y>TOP&&s.y<BOTTOM);
    hitShip();
  }

  function drawAsteroids(){
    for(const rock of rocks){
      const direction=Math.sign(rock.vy);
      if(rock.warning>0){
        const edge=direction>0?22:H-2;
        const color=Math.floor(rock.warning*10)%2 ? light : mid;
        for(let i=0;i<4;i++)rect(rock.x-3+i,edge+i*direction,7-i*2,1,color);
        continue;
      }
      rect(rock.x+1,rock.y-11*direction,1,5*direction,mid);
      rect(rock.x+4,rock.y-9*direction,1,4*direction,mid);
      // Silhueta opaca para a rocha se destacar sobre o disco de luz.
      rect(rock.x-5,rock.y-3,11,7,dark);
      rect(rock.x-3,rock.y-4,7,9,dark);
      sprite('asteroide',rock,1,light);
    }
    for(const p of fragments){
      rect(p.x-p.vx*.04,p.y-p.vy*.04,2,2,mid);
      rect(p.x-1,p.y-1,3,3,light);
    }
  }

  // Arredonde as bordas de cada pixel para que a escala 1,5 não borre o desenho.
  function sprite(name,center,scale,color){
    const {width,height}=RotaEstelarSprites.size(name,scale);
    RotaEstelarSprites.pixels(name,Math.round(center.x-width/2),Math.round(center.y-height/2),scale,
      (x,y,w,h,pixel)=>{
        const shade=pixel==='x'?dark:pixel==='+'?mid:color;
        rect(x,y,Math.round(x+w)-Math.round(x),Math.round(y+h)-Math.round(y),shade);
      });
  }

  function drawEnemy(e){
    if(e.kind==='foguete'&&e.age<1.2){
      if(Math.floor(e.age*10)%2===0)text('!',310,e.y+4,13,light);
      return;
    }
    if(e.hidden&&e.age%2.6<2.2)return;
    if(e.kind==='aranha')rect(e.x,TOP,1,e.y-TOP,mid);
    if(e.laser>.45){
      for(let x=0;x<e.x;x+=7)rect(x,e.y,4,1,mid);
      rect(e.x-52,e.y-3,7,7,light);
    }else if(e.laser>0){
      rect(0,e.y-3,e.x,6,mid);
      rect(0,e.y-1,e.x,2,light);
    }
    let name=e.spriteName;
    if(name==='sentinela'&&Math.floor(e.age*4)%2)name='sentinelaAberta';
    if(name==='escudo'&&!e.shield)name='aberto';
    const color=e.flash>0||e.hidden||(e.fuse&&Math.floor(e.age*20)%2)?mid:light;
    for(const part of e.tail)sprite(e.boss?'eloMecanico':'elo',part,e.scale,color);
    sprite(name,e,e.scale,color);
    if(e.shield)rect(e.x-e.width/2-2,e.y-e.height/2,2,e.height,mid);
  }

  function drawBlast({x,y,radius,delay},age){
    const t=(age-delay)/(.27+radius*.008);
    if(t<0||t>=1)return;
    const spread=radius*(1-(1-t)**3);
    const core=radius*.54*Math.sin(Math.PI*Math.min(1,t*1.65));
    // Nuvem de fogo em degraus e estilhaços que se afastam em arcos.
    for(let row=-Math.floor(core);row<=core;row+=2){
      const half=Math.round(Math.sqrt(core*core-row*row));
      rect(x-half-2,y+row,half*2+4,2,mid);
      rect(x-half,y+row,half*2,2,light);
    }
    const pieces=radius>20 ? 24 : 10;
    for(let i=0;i<pieces;i++){
      const angle=i*2.4+delay*11;
      const distance=spread*(.67+(i%5)*.13);
      const px=x+Math.cos(angle)*distance;
      const py=y+Math.sin(angle)*distance+radius*t*t*.32;
      const size=Math.ceil((1-t)*Math.min(5,radius/4));
      rect(px,py,size,size,i%3===0||t>.7?mid:light);
    }
  }

  function drawFinish(){
    const {age,leader,blasts,breakAt}=finish;
    if(age<breakAt){
      leader.flash=Math.floor(age*10)%2;
      drawEnemy(leader);
    }
    for(const blast of blasts)drawBlast(blast,age);
    if(age<launchAt)return;
    const progress=(age-launchAt)/flightDuration;
    const tail=ship.x-playerSize.width/2;
    const length=8+progress*30;
    rect(tail-length,ship.y-1,length,3,mid);
    rect(tail-length*.72,ship.y,length*.72,1,light);
    for(let i=0;i<16;i++){
      const x=W-((i*79+progress*progress*500)%(W+40));
      rect(x,TOP+5+(i*53)%150,3+progress*19,1,mid);
    }
  }

  function draw(){
    sky.background(phase,time);
    if(bombFlash>0){
      const radius=(1-bombFlash/.48)*W;
      for(let i=0;i<32;i++){
        const angle=i*Math.PI/16;
        rect(ship.x+radius*Math.cos(angle),ship.y+radius*Math.sin(angle),3,3,light);
      }
    }
    for(const enemy of enemies)drawEnemy(enemy);
    for(const shot of shots)rect(shot.x-3,shot.y-1,7,2,light);
    for(const shot of hostile){
      if(shot.bomb)sprite('bomba',shot,1,light);
      else{
        rect(shot.x-2,shot.y-2,5,5,light);
        rect(shot.x,shot.y,1,1,dark);
      }
    }
    if(phase===3)drawAsteroids();
    if(phase===2&&!finish)sky.foreground(time);
    if(finish)drawFinish();
    if(!finish)for(const item of pickups){
      const x=Math.round(item.x),y=Math.round(item.y);
      // A mesma cápsula octogonal enquadra os quatro símbolos.
      rect(x-5,y-8,11,17,light);
      rect(x-8,y-5,17,11,light);
      rect(x-7,y-7,15,15,light);
      if(item.type==='spread'){
        for(const [dx,dy] of [[-5,-6],[-5,2],[1,-2]]){
          rect(x+dx,y+dy,5,5,mid);
          rect(x+dx+1,y+dy+1,3,3,dark);
        }
        continue;
      }
      if(item.type==='bomb'){
        if(typeof Path2D==='undefined')continue;
        bombPaths??=Array.from(icons.bomb.matchAll(/ d="([^"]+)"/g),match=>new Path2D(match[1]));
        const ctx=api.ctx;
        ctx.save();
        ctx.translate(x-6,y-6);
        ctx.scale(.55,.55);
        ctx.fillStyle=dark;
        for(const path of bombPaths)ctx.fill(path,'evenodd');
        ctx.restore();
      }else{
        for(const [dx,dy,w,h] of powerPixels[item.type]){
          rect(x-8+dx,y-8+dy,w+2,h+2,mid);
        }
        for(const [dx,dy,w,h] of powerPixels[item.type]){
          rect(x-7+dx,y-7+dy,w,h,dark);
        }
      }
    }
    if(ship.safe===0||Math.floor(ship.safe*12)%2===0){
      const flame=2+Math.floor(time*26)%3;
      rect(ship.x-playerSize.width/2-flame,ship.y,flame,1,mid);
      sprite('nave',ship,1,light);
      if(shield>0){
        for(let i=0;i<12;i++){
          const angle=i*Math.PI/6+time*2;
          rect(ship.x+11*Math.cos(angle),ship.y+9*Math.sin(angle),2,2,light);
        }
      }
    }
    for(const burst of bursts){
      const radius=3+burst.age*burst.size*3;
      for(let i=0;i<8;i++){
        const angle=i*Math.PI/4;
        rect(burst.x+Math.cos(angle)*radius,burst.y+Math.sin(angle)*radius,2,2,light);
      }
    }
    rect(0,0,W,21,light);
    rect(0,20,W,1,dark);
    if(finish){
      text(finish.phaseClear?'FASE '+phase+' CONCLUÍDA':'SETOR LIBERADO',160,14,11);
    }else if(bossArrived){
      const leader=enemies.find(e=>e.boss);
      const label=leader?.kind==='mae'?'Nave-mãe '+leader.stage+'/3':sector.name;
      text(label.toUpperCase(),84,14,11);
      rect(164,6,148,10,dark);
      rect(166,8,144,6,mid);
      rect(166,8,144*bossHealth()/totalHp,6,light);
    }else{
      text('FASE '+phase+' · '+phaseNames[phase-1].toUpperCase()+' · SETOR '+(index%3+1),160,14,11);
    }
  }

  function phaseTitle(){
    return intro ? 'Fase '+phase+' - '+phaseNames[phase-1] : '';
  }

  function powerIcons(){
    return [weapon,shield>0?'shield':null].filter(Boolean).map(type=>{
      const pixels=powerPixels[type].map(([x,y,w,h])=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'"/>').join('');
      return '<svg viewBox="0 0 14 14" role="img" aria-label="'+powerLabels[type]+'" fill="currentColor"><title>'+powerLabels[type]+'</title>'+pixels+'</svg>';
    }).join('');
  }

  return {init,step,draw,phaseTitle,powerIcons,press(key){if(key==='fire')shoot();}};
};

extraGames['rota-estelar'].config={
  name:"Rota Estelar",
  height:192,
  help:"Use as setas ou WASD para mover. Segure Espaço ou Disparar para atirar.",
  buttons:[["up","↑"],["left","←"],["down","↓"],["right","→"]],
  action:"DISPARAR"
};
