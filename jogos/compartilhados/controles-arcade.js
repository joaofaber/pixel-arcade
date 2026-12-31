function down(key){
 if(state!=='playing'||motor.pausado)return;
 if(keys.has(key))return;
 keys.add(key);engines[game].press?.(key);
 if((game==='frogger'&&['left','right','up','down'].includes(key))||
    (game==='tetris'&&['left','right'].includes(key)))repeatTimers.set(key,.24);
}
function up(key){keys.delete(key);repeatTimers.delete(key)}
// Track each input independently so a released key cannot leave fire latched.
const fireSources=new Set();
function setFireSource(source,pressed){
 if(pressed){
  if(fireSources.has(source))return;
  fireSources.add(source);down('fire');
 }else{
  fireSources.delete(source);
  if(!fireSources.size)up('fire');
 }
}
function clearFire(){fireSources.clear();up('fire')}
const keyMap={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down',' ':'fire',a:'left',d:'right',w:'up',s:'down'};
document.addEventListener('keydown',e=>{
 if(motor.pausado)return;
 if(e.ctrlKey||e.metaKey||e.altKey||e.target.matches?.('input,select,textarea'))return;
 const key=e.code==='Space'?'fire':keyMap[e.key]||keyMap[e.key.toLowerCase()];if(!key)return;
 if(game==='invaders'&&key==='fire'&&state==='playing'){
  if(e.target===$('reset'))return;
  e.preventDefault();setFireSource('keyboard',true);return;
 }
 if(e.target.tagName==='BUTTON'&&(e.key===' '||e.key==='Enter'))return;
 e.preventDefault();if(e.repeat)return;
 if(state!=='playing'){
  if(key==='fire'||key==='up')start();
  return;
 }
 down(key);
});
window.addEventListener('keyup',e=>{
 const key=e.code==='Space'?'fire':keyMap[e.key]||keyMap[e.key.toLowerCase()];
 if(game==='invaders'&&key==='fire'){setFireSource('keyboard',false);return}
 if(key)up(key);
},true);
window.addEventListener('message',e=>{
 if(e.source===window.parent&&e.data?.type==='pixel-arcade-fire-release')setFireSource('keyboard',false);
});
window.addEventListener('pointerup',e=>setFireSource('pointer:'+e.pointerId,false),true);
window.addEventListener('pointercancel',e=>setFireSource('pointer:'+e.pointerId,false),true);
function clearInput(){keys.clear();repeatTimers.clear();clearFire();motor.zerarQuadro()}
window.addEventListener('blur',clearInput);
document.addEventListener('visibilitychange',()=>{if(document.hidden)clearInput()});
window.addEventListener('pagehide',clearInput);
$('action').onclick=()=>{
 if(motor.pausado)return;
 if(game==='impulso'){
  if(state!=='playing')start();
  else engines.impulso.press('fire');return;
 }
 if(state!=='playing')start();
};
$('reset').onclick=reset;
if(game==='breakout'){
 $('breakout-settings').hidden=false;
 for(const id of ['brick-amount','ball-speed'])$(id).onchange=()=>{if(state!=='playing')reset()};
}
const controlSets={
 breakout:[['left','←'],['right','→']],
 invaders:[['left','←'],['fire','TIRO'],['right','→']],
 frogger:[['up','↑'],['left','←'],['down','↓'],['right','→']],
 impulso:[],
 tetris:[['left','←'],['up','GIRAR'],['right','→'],['fire','SOLTAR']]
};
if(game==='impulso'){
 $('controls').hidden=true;
}
if(game==='frogger')$('controls').classList.add('frogger-controls','directions');
if(game==='tetris')$('controls').classList.add('tetris-controls');
for(const [key,text] of controlSets[game]){
 const b=document.createElement('button');b.textContent=text;b.type='button';b.setAttribute('aria-label',key);
 if(game==='frogger')b.dataset.dir=key;
 b.addEventListener('pointerdown',e=>{
  e.preventDefault();b.setPointerCapture(e.pointerId);
  if(game==='invaders'&&key==='fire')setFireSource('pointer:'+e.pointerId,true);else down(key);
 });
 for(const type of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(type,e=>{
  if(game==='invaders'&&key==='fire')setFireSource('pointer:'+e.pointerId,false);else up(key);
 });
 b.addEventListener('click',e=>{if(e.detail===0&&!(game==='invaders'&&key==='fire')){down(key);up(key)}});
 $('controls').append(b);
}
function pointerPosition(e){return (e.clientX-canvas.getBoundingClientRect().left)*W/canvas.getBoundingClientRect().width}
canvas.addEventListener('pointerdown',e=>{
 if(motor.pausado)return;
 if(game==='impulso'){e.preventDefault();if(state!=='playing')start();else engines.impulso.press('fire');return}
 if(game==='breakout'){
  e.preventDefault();
  if(state!=='playing')start();
  engines.breakout.press('fire');
  canvas.setPointerCapture(e.pointerId);
  model.p=Math.max(0,Math.min(W-model.pWidth,pointerPosition(e)-model.pWidth/2));
  return;
 }
 if(state!=='playing')return;
 if(game==='breakout'){canvas.setPointerCapture(e.pointerId);model.p=Math.max(0,Math.min(W-model.pWidth,pointerPosition(e)-model.pWidth/2))}
});
canvas.addEventListener('pointermove',e=>{
 if(game==='breakout'&&state==='playing'&&!motor.pausado&&canvas.hasPointerCapture(e.pointerId))
  model.p=Math.max(0,Math.min(W-model.pWidth,pointerPosition(e)-model.pWidth/2));
});
