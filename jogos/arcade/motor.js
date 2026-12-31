const engines={};
const $=id=>document.getElementById(id);
const canvas=$('screen'),ctx=canvas.getContext('2d');
ctx.imageSmoothingEnabled=false;
const paletteStyle=getComputedStyle(document.documentElement);
const C={
 bg:paletteStyle.getPropertyValue('--game-light').trim(),
 light:paletteStyle.getPropertyValue('--game-light').trim(),
 mid:paletteStyle.getPropertyValue('--game-mid').trim(),
 dark:paletteStyle.getPropertyValue('--game-dark').trim(),
 deep:paletteStyle.getPropertyValue('--game-dark').trim(),
 soft:paletteStyle.getPropertyValue('--game-light').trim()
};
const names={breakout:'Quebra-Blocos',invaders:'Invasores Espaciais',frogger:'Travessia do Sapo',impulso:'Impulso',tetris:'Encaixe'};
const requested=new URLSearchParams(location.search).get('game');
const id=['flappy','pulso'].includes(requested)?'impulso':requested;
const game=Object.hasOwn(names,id)?id:'breakout';
const W=320,H=game==='invaders'?320:game==='frogger'?316:360;
canvas.height=H;
document.body.classList.toggle('breakout',game==='breakout');
const help={
 breakout:'Toque na área ou pressione espaço para lançar. Use ← → ou arraste para mover a raquete. Blocos de pedra precisam de dois impactos.',
 invaders:'Setas ← → para mover. Espaço para disparar.',
 frogger:'Use as setas para levar o sapo até o alto.',
 impulso:'Espaço, seta ↑ ou toque dão impulso ao foguete. Desvie dos obstáculos.',
 tetris:'← → movem · ↑ gira · ↓ desce · Espaço solta.'
};
$('title').textContent=names[game].toUpperCase();$('help').textContent=help[game];
if(game==='impulso')$('lives').hidden=true;
document.title=names[game];
let state='ready',score=0,lives=3,elapsed=0,previous=0,raf=0,model,keys=new Set(),repeatTimers=new Map(),audio;
function beep(freq=500,duration=.06,delay=0){
 try{
  const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
  audio=audio||new AC();if(audio.state==='suspended')audio.resume().catch(()=>{});
  const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime+delay;
  o.type='square';o.frequency.value=freq;g.gain.setValueAtTime(.025,t);
  g.gain.exponentialRampToValueAtTime(.0001,t+duration);
  o.connect(g);g.connect(audio.destination);o.start(t);o.stop(t+duration+.01);
  o.onended=()=>{o.disconnect();g.disconnect()};
 }catch(e){}
}
function rect(x,y,w,h,color=C.dark){ctx.fillStyle=color;ctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
function label(text,x,y,size=12,color=C.dark){
 ctx.fillStyle=color;ctx.font='bold '+size+'px Consolas, monospace';ctx.textAlign='center';ctx.fillText(text,x,y);
}
function lifeIcon(){
 const shape=game==='frogger'?frog:ship;
 const width=Math.max(...shape.map(row=>row.length));
 return '<svg viewBox="0 0 '+width+' '+shape.length+'" aria-hidden="true" fill="currentColor">'+shape.map((row,y)=>[...row].map((v,x)=>v==='X'?'<rect x="'+x+'" y="'+y+'" width="1" height="1"/>':'').join('')).join('')+'</svg>';
}
function hud(){
 $('score').textContent='PTS '+String(score).padStart(3,'0');
 if(game==='impulso')return;
 if(game==='invaders'||game==='frogger'){
  const el=$('lives');
  if(el.dataset.count!==String(lives)){
   el.dataset.count=String(lives);el.className='life-ships';
   el.setAttribute('role','img');el.setAttribute('aria-label',lives+' vidas restantes');
   el.innerHTML=Array.from({length:lives},()=>lifeIcon()).join('');
  }
 }else $('lives').textContent=game==='tetris'?'LIN '+String(model.lines).padStart(2,'0'):'VID '+String(lives).padStart(2,'0');
}
function lockBreakoutSettings(locked){
 if(game!=='breakout')return;
 $('brick-amount').disabled=locked;$('ball-speed').disabled=locked;
}
function finish(won,message){
 state=won?'won':'lost';keys.clear();repeatTimers.clear();clearFire();$('status').textContent=message;
 lockBreakoutSettings(false);
 $('action').disabled=false;$('action').textContent='JOGAR NOVAMENTE';beep(won?760:180,.18);hud();
}
function reset(){
 cancelAnimationFrame(raf);keys.clear();repeatTimers.clear();clearFire();score=0;lives=3;elapsed=0;previous=0;state='ready';
 lockBreakoutSettings(false);
 model=engines[game].init();$('status').textContent=' ';delete $('status').dataset.effects;$('action').hidden=game==='breakout';$('action').disabled=false;$('action').textContent='COMEÇAR';hud();draw();
}
function pauseRound(){
 state='paused';clearInput();$('action').disabled=false;$('action').textContent='CONTINUAR';
 $('status').textContent='Espaço para continuar';
}
function start(){
 if(state==='won'||state==='lost')reset();
 if(state!=='ready'&&state!=='paused')return;
 state='playing';$('action').textContent=game==='impulso'?'IMPULSO':'EM JOGO';$('action').disabled=game!=='impulso';$('status').textContent=' ';
 if(game==='breakout')engines.breakout.press('fire');
 lockBreakoutSettings(true);
 if(game!=='impulso')$('action').blur();
 else engines.impulso.press('fire');
 beep(480);previous=0;raf=requestAnimationFrame(loop);
}
function loop(t){
 if(state!=='playing')return;
 const dt=previous?Math.min((t-previous)/1000,.04):0;previous=t;elapsed+=dt;
 for(const [key,timer] of repeatTimers){
  const remaining=timer-dt;
  if(remaining<=0){
   engines[game].press?.(key);
   if(state!=='playing'){draw();hud();return}
   repeatTimers.set(key,game==='frogger' ? .16 : .10);
  }
  else repeatTimers.set(key,remaining);
 }
 engines[game].update(dt);draw();hud();
 if(state==='playing')raf=requestAnimationFrame(loop);
}
function draw(){
 rect(0,0,W,H,C.bg);engines[game].draw();
 if(state==='ready'||state==='lost'||state==='won'){
  rect(27,H/2-29,266,58,C.dark);rect(30,H/2-26,260,52,C.mid);
  label(state==='ready'?'PRONTO?':state==='won'?'VOCÊ VENCEU!':'FIM DE JOGO',160,H/2-4,17);
  label(state==='ready'?(game==='breakout'?'Toque ou pressione espaço':'Pressione começar'):'Reinicie para jogar',160,H/2+15,11);
 }
}
