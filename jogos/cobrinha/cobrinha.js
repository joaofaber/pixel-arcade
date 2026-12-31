const ctx = document.querySelector('canvas').getContext('2d');
const paletteStyle=getComputedStyle(document.documentElement);
const palette={
 light:paletteStyle.getPropertyValue('--game-light').trim(),
 dark:paletteStyle.getPropertyValue('--game-dark').trim()
};
const dirs = {up:[0,-1], down:[0,1], left:[-1,0], right:[1,0]};
let snake, direction, next, food, points, over, started, remainingMs, boost;
const motor=ArcadeMotor.criar({atualizar:advance,limparEntrada:releaseBoost});
const actionButton=document.querySelector('#action');
let boostPointer=null, boostSpace=false;
let pressedDuringGame=false;
// Sorteia a comida entre as casas desocupadas. Sem casa livre, a partida foi vencida.
function placeFood() {
  const free = [];
  for (let y=0;y<20;y++) for (let x=0;x<20;x++)
    if (!snake.some(p=>p[0]===x && p[1]===y)) free.push([x,y]);
  return free.length ? free[Math.floor(Math.random()*free.length)] : null;
}
function draw(){drawSnakeBoard(ctx,palette,snake,direction,food)}
let audio;
function lockSpeed(locked){
  document.querySelector('#speed').disabled=locked;
  document.querySelector('.settings').classList.toggle('locked',locked);
}
function sound(kind){
  try{
    const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
    audio=audio||new AC();if(audio.state==='suspended')audio.resume().catch(()=>{});
    const notes={turn:[[380,0,.035]],eat:[[520,0,.07],[740,.07,.09]],lose:[[210,0,.12],[140,.11,.18]],start:[[440,0,.06],[600,.06,.07]]}[kind];
    const now=audio.currentTime;
    for(const [freq,delay,duration] of notes){
      const o=audio.createOscillator(),g=audio.createGain(),t=now+delay;
      o.type='square';o.frequency.value=freq;g.gain.setValueAtTime(.0001,t);
      g.gain.exponentialRampToValueAtTime(.025,t+.008);
      g.gain.exponentialRampToValueAtTime(.0001,t+duration);
      o.connect(g);g.connect(audio.destination);o.start(t);o.stop(t+duration+.01);
      o.onended=()=>{o.disconnect();g.disconnect()};
    }
  }catch(e){}
}
function reset() {
  motor.parar();
  lockSpeed(false);
  snake=[[5,10],[4,10],[3,10]]; direction=next=dirs.right;
  points=0; over=false; started=false; boost=false; food=[snake[0][0]+6,snake[0][1]-3];
  document.querySelector('#score').textContent=0;
  boostPointer=null;boostSpace=false;
  actionButton.textContent='INICIAR';
  document.querySelector('#status').textContent=' '; draw();
}
function movementDelay() {
  const normal=document.querySelector('#speed').value==='slow'?230:150;
  return boost?normal/2:normal;
}
// Acumula o tempo da partida. Cada intervalo completo movimenta a cobrinha uma casa.
function advance(dt) {
  remainingMs-=dt*1000;
  while(remainingMs<=0&&started&&!over){
    remainingMs+=movementDelay();
    step();
  }
}
// Preserva a fração do passo já percorrida quando a velocidade muda.
function setBoost(active) {
  if(!started||over||boost===active)return;
  const previousDelay=movementDelay();
  const remaining=Math.max(0,Math.min(1,remainingMs/previousDelay));
  boost=active;
  remainingMs=remaining*movementDelay();
  document.querySelector('#status').textContent=boost?'Velocidade 2×':' ';
}
function start() {
  if(over)reset();
  if(started)return;
  started=true;lockSpeed(true);sound('start');
  actionButton.textContent='ACELERAR';
  document.querySelector('#status').textContent=' ';
  remainingMs=movementDelay();
  motor.iniciar();
}
function end(message) {
  over=true;started=false;boost=false;motor.parar();lockSpeed(false);
  boostPointer=null;boostSpace=false;
  actionButton.textContent='INICIAR';
  document.querySelector('#status').textContent=message;
}
// A direção fica na fila até o próximo passo. Voltar diretamente sobre o corpo é bloqueado.
function turn(name) {
  const d=dirs[name];
  if (motor.pausado || over || (d[0]===-direction[0] && d[1]===-direction[1])) return;
  if(!started)start();
  else if(next!==d)sound('turn');
  next=d; started=true;
  document.querySelector('#status').textContent=boost?'Velocidade 2×':' ';
}
function step() {
  if (!started || over) return;
  direction=next;
  const head=[snake[0][0]+direction[0],snake[0][1]+direction[1]];
  const [x,y]=head, eating=food && x===food[0] && y===food[1];
  // Se não houver crescimento, a cauda sai neste passo e sua casa pode ser ocupada.
  const body=eating ? snake : snake.slice(0,-1);
  if (x<0 || x>=20 || y<0 || y>=20 || body.some(p=>p[0]===x && p[1]===y)) {
    end('Fim de jogo!');sound('lose');return;
  }
  snake.unshift(head);
  if (eating) {
    sound('eat');
    points++; document.querySelector('#score').textContent=points; food=placeFood();
    if (!food) end('Você ganhou!');
  } else snake.pop();
  draw();
}
document.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey||e.target.matches?.('input,select,textarea'))return;
  const name={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',
    w:'up',a:'left',s:'down',d:'right'}[e.key]||{w:'up',a:'left',s:'down',d:'right'}[e.key.toLowerCase()];
  if (name) { e.preventDefault(); if(!e.repeat)turn(name); }
});
document.querySelectorAll('[data-dir]').forEach(b=>b.onclick=()=>turn(b.dataset.dir));
actionButton.addEventListener('click',e=>{
  if(!started&&(e.detail===0||!pressedDuringGame))start();
});
actionButton.addEventListener('pointerdown',e=>{
  if(e.button!==0||motor.pausado)return;
  pressedDuringGame=started;
  if(!started||boostPointer!==null)return;
  actionButton.setPointerCapture(e.pointerId);
  boostPointer=e.pointerId;
  setBoost(true);
});
for(const type of ['pointerup','pointercancel','lostpointercapture']){
  actionButton.addEventListener(type,e=>{
    if(e.pointerId!==boostPointer)return;
    boostPointer=null;
    setBoost(boostSpace);
  });
}
document.querySelector('#reset').onclick=reset;
document.querySelector('#speed').onchange=reset;
ArcadeAtalhos.instalar({
 aviso:'R reinicia · Segure ACELERAR ou Espaço para acelerar 2×',
 reiniciar:reset,
 pausar:motor.alternarPausa,
 espaco(){if(motor.pausado)return;if(!started)start();boostSpace=true;setBoost(true)}
});
window.addEventListener('keyup',e=>{
  if(e.code!=='Space'&&e.key!==' ')return;
  boostSpace=false;
  setBoost(boostPointer!==null);
});
function releaseBoost(){
  boostSpace=false;boostPointer=null;
  setBoost(false);
}
window.addEventListener('blur',releaseBoost);
document.addEventListener('visibilitychange',()=>{if(document.hidden)releaseBoost()});
reset();
