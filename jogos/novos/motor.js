// Controles e ciclo de vida dos jogos adicionais.
(() => {
  const definitions={
    pouso:{name:'Pouso Celeste',help:'← → ou A/D inclinam. Use a direção oposta para nivelar. Segure Espaço, ↑ ou W para frear. Limite vertical na Lua, Marte e Terra de 24, 27 e 30. Limite horizontal sem vento, leve ou forte de 12, 18 ou 24. Giro na Lua, Marte e Terra vale 50, 100 e 200 pontos ao pousar.',
      buttons:[['left','←'],['right','→']],action:'PROPULSOR',intro:'Pouse na plataforma'},
    comando:{name:'Míssil Comando',help:'Toque ou clique para mirar e lançar. Use setas ou WASD e Espaço no teclado.',
      buttons:[['up','↑'],['left','←'],['down','↓'],['right','→']],action:'LANÇAR',intro:'Proteja as cidades'},
    asteroides:{name:'Asteroides',help:'← → ou A D giram · ↑ ou W acelera · Espaço dispara.',
      buttons:[['up','↑'],['left','←'],['right','→']],action:'DISPARAR',intro:'Desvie dos asteroides'},
    'come-come':{name:'Come-come',help:'Use setas, WASD, os botões ou deslize no labirinto. Os pontos grandes permitem perseguir os fantasmas.',
      buttons:[['up','↑'],['left','←'],['down','↓'],['right','→']],intro:'Coma os pontos'}
  };
  const requested=new URLSearchParams(location.search).get('game');
  const id=Object.hasOwn(definitions,requested)?requested:'comando',def=definitions[id];
  const $=s=>document.getElementById(s),canvas=$('screen'),ctx=canvas.getContext('2d');
  ctx.imageSmoothingEnabled=false;
  const visual=makeArcadeVisual(ctx),keys=new Set(),sources=new Map();
  let state='ready',score=0,lives=3,lifeKind='ship',previous=0,frame=0,audio,engine;
  $('title').textContent=def.name.toUpperCase();document.title=def.name;$('help').textContent=def.help;
  function beep(freq=500,duration=.06) {
    try {
      const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
      audio=audio||new AC();if(audio.state==='suspended')audio.resume().catch(()=>{});
      const osc=audio.createOscillator(),gain=audio.createGain(),t=audio.currentTime;
      osc.type='square';osc.frequency.value=freq;gain.gain.setValueAtTime(.018,t);
      gain.gain.exponentialRampToValueAtTime(.0001,t+duration);
      osc.connect(gain);gain.connect(audio.destination);osc.start(t);osc.stop(t+duration+.01);
      osc.onended=()=>{osc.disconnect();gain.disconnect();};
    }catch(e){}
  }
  function hud() {
    $('score').textContent='PTS '+String(score).padStart(3,'0');
    const el=$('lives');
    if(el.dataset.key===lifeKind+':'+lives)return;
    el.dataset.key=lifeKind+':'+lives;
    el.setAttribute('role','img');el.setAttribute('aria-label',lives+(lifeKind==='city'?' cidades restantes':' vidas restantes'));
    const shape=lifeKind==='lander'?'lander':lifeKind==='city'?'city':lifeKind==='eater'?'eater':'ship';
    el.innerHTML=Array.from({length:lives},()=>'<svg width="13" height="13" viewBox="0 0 16 16" aria-hidden="true">'+ArcadePixels.svg(shape,1,1,1).replace('var(--cover-ink)','currentColor')+'</svg>').join('');
  }
  function clearInput(){keys.clear();sources.clear();previous=0;}
  function end(message) {
    $('world').disabled=$('wind').disabled=false;
    state='lost';clearInput();$('status').textContent=message;
    $('action').disabled=false;$('action').textContent='JOGAR NOVAMENTE';beep(160,.18);
  }
  const api={ctx,visual,keys,beep,end,
    pauseRound(message){
      state='paused';clearInput();$('action').disabled=false;$('action').textContent='CONTINUAR';
      $('status').textContent=message;
    },
    waitForRetry(waiting){
      $('action').textContent=waiting?'CONTINUAR':def.action;
      $('status').textContent=waiting?'Pressione Espaço ou toque em Continuar.':' ';
    },
    points(n){score+=n;},
    setLives(n,kind){lives=n;lifeKind=kind;},
    hurt(){lives=Math.max(0,lives-1);if(!lives){end('Fim de jogo.');return false;}return true;}
  };
  engine=extraGames[id](api);
  function draw() {
    visual.rect(0,0,320,360,visual.light);engine.draw();
    if(state==='lost'||state==='ready') {
      visual.rect(30,150,260,60,visual.dark);visual.rect(33,153,254,54,visual.mid);
      visual.text(state==='ready'?'PRONTO?':'FIM DE JOGO',160,176,17);
      visual.text(state==='ready'?def.intro:'Jogue novamente',160,195,11);
    }
    hud();
  }
  function reset() {
    cancelAnimationFrame(frame);clearInput();score=0;state='ready';
    $('world').disabled=$('wind').disabled=false;
    engine.init($('world').value,Number($('wind').value));$('status').textContent=' ';$('action').disabled=false;$('action').textContent='COMEÇAR';draw();
  }
  function start() {
    if(state==='lost')reset();
    if(state!=='ready'&&state!=='paused')return;
    if(id==='pouso')$('world').disabled=$('wind').disabled=true;
    state='playing';$('action').textContent=def.action||'EM JOGO';$('action').disabled=!def.action;
    $('action').blur();$('status').textContent=' ';previous=0;beep(480);
    frame=requestAnimationFrame(loop);
  }
  function loop(t) {
    if(state!=='playing')return;
    const dt=previous?Math.min(.035,(t-previous)/1000):0;previous=t;
    engine.step(dt,keys);draw();if(state==='playing')frame=requestAnimationFrame(loop);
  }
  function down(source,key) {
    if(state!=='playing'||sources.has(source))return;
    sources.set(source,key);
    if(!keys.has(key)){keys.add(key);engine.press?.(key);}
  }
  function up(source) {
    const key=sources.get(source);sources.delete(source);
    if(key&&![...sources.values()].includes(key))keys.delete(key);
  }
  const mapping={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down',a:'left',d:'right',w:'up',s:'down',' ':'fire'};
  document.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.metaKey||e.altKey||e.target.matches?.('input,select,textarea'))return;
    const key=e.code==='Space'?'fire':mapping[e.key]||mapping[e.key.toLowerCase()];
    if(!key||e.target.tagName==='BUTTON'&&(key==='fire'||e.key==='Enter'))return;
    e.preventDefault();
    if(state!=='playing'){if(key==='fire'&&!e.repeat)start();return;}
    if(!e.repeat)down('key:'+e.code,key);
  });
  window.addEventListener('keyup',e=>up('key:'+e.code),true);
  window.addEventListener('blur',clearInput);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)clearInput();});
  window.addEventListener('pagehide',clearInput);
  $('reset').onclick=reset;
  if(id==='pouso'){
    $('world').parentElement.hidden=false;
    const winds={lua:0,marte:19,terra:10};
    function updateWind(){
      const name=$('world').value;
      $('wind-option').hidden=name==='lua';
      $('wind').value=winds[name];
    }
    updateWind();
    $('world').onchange=()=>{updateWind();reset();$('world').blur()};
    $('wind').onchange=()=>{
      winds[$('world').value]=Number($('wind').value);
      reset();$('wind').blur();
    };
  }
  $('action').addEventListener('pointerdown',e=>{
    if(state!=='playing'||!def.action)return;
    e.preventDefault();$('action').setPointerCapture(e.pointerId);down('action:'+e.pointerId,'fire');
  });
  for(const type of ['pointerup','pointercancel','lostpointercapture'])
    $('action').addEventListener(type,e=>up('action:'+e.pointerId));
  $('action').onclick=e=>{
    if(state!=='playing')start();
    else if(def.action&&e.detail===0){down('action-key','fire');up('action-key');}
  };
  if(id!=='pouso')$('controls').classList.add('directions');
  for(const [key,label] of def.buttons) {
    const b=document.createElement('button');b.type='button';b.textContent=label;
    b.dataset.dir=key;
    const labels=id==='asteroides'?{left:'Girar à esquerda',right:'Girar à direita',up:'Acelerar'}:
      {left:'Esquerda',right:'Direita',up:'Cima',down:'Baixo'};
    b.setAttribute('aria-label',labels[key]);
    b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);down('ptr:'+e.pointerId,key);});
    for(const type of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(type,e=>up('ptr:'+e.pointerId));
    b.addEventListener('click',e=>{if(e.detail===0){down('button',key);up('button');}});
    $('controls').append(b);
  }
  function point(e) {
    const r=canvas.getBoundingClientRect();
    return [(e.clientX-r.left)*320/r.width,(e.clientY-r.top)*360/r.height];
  }
  let swipe=null;
  canvas.addEventListener('pointerdown',e=>{
    if(state!=='playing')return;
    if(id==='comando'){e.preventDefault();canvas.setPointerCapture(e.pointerId);engine.aim(...point(e),true);}
    if(id==='come-come'){swipe={id:e.pointerId,p:point(e)};canvas.setPointerCapture(e.pointerId);}
  });
  canvas.addEventListener('pointermove',e=>{
    if(state!=='playing')return;
    if(id==='comando')engine.aim(...point(e),false);
    if(id==='come-come'&&swipe?.id===e.pointerId) {
      const p=point(e),dx=p[0]-swipe.p[0],dy=p[1]-swipe.p[1];
      if(Math.max(Math.abs(dx),Math.abs(dy))>13){
        engine.press(Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up'));swipe.p=p;
      }
    }
  });
  for(const type of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(type,e=>{if(swipe?.id===e.pointerId)swipe=null;});
  ArcadeAtalhos.instalar({
    reiniciar:reset,
    espaco(){
      if(state!=='playing'){start();return;}
      if(def.action)down('key:Space','fire');
    }
  });
  reset();
})();
