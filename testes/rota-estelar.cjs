const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const canvasContext={
  fillRect(...args){assert(args.every(Number.isFinite));},
  drawImage(canvas,...args){assert(canvas.width>0&&canvas.height>0&&args.every(Number.isFinite));}
};
const context=vm.createContext({extraGames:{},document:{createElement:()=>({getContext:()=>canvasContext})}});
const path=require('node:path');
const read=file=>fs.readFileSync(path.join(__dirname,'../jogos',file,'rota-estelar.js'),'utf8');
vm.runInContext(read('sprites'),context);
vm.runInContext(fs.readFileSync(path.join(__dirname,'../jogos/sprites/cenarios-rota-estelar.js'),'utf8'),context);
vm.runInContext(read('rota-estelar').replace('return {init,',
  'return {inspect:()=>({enemies,ship,index,shots,hostile,playerSize,rocks,fragments,phase,encounter,time}),spawn,startSector,init,'),context);
let pauses=0,won=false,damage=0,score=0,lifeRewards=0;
const visual={rect(...args){assert(args.slice(0,4).every(Number.isFinite));},text(){}};
// A simulação mira com as teclas normais e registra danos sem encerrar a campanha.
const game=context.extraGames['rota-estelar']({visual,ctx:canvasContext,beep(){},setLives(){},points(n){score+=n;},
  addLife(){lifeRewards++;},
  hurt(){damage++;return true;},pauseRound(){pauses++;},end(msg,win){won=win;}});
game.init();
const {playerSize}=game.inspect();
assert.equal(playerSize.width,13);
assert.equal(playerSize.height,9);
const seen=new Set(),stages=new Set();
let count=0,laser=false;
for(let frame=0;frame<1200*50&&!won;frame++){
  const {ship,enemies,index}=game.inspect();
  for(const e of enemies){
    seen.add(e.kind);
    if(!e.boss&&!e.parent)assert.equal(e.scale,1.5);
    if(e.boss){assert(game.inspect().time>=57);assert.equal(game.inspect().encounter,36);}
    if(e.kind==='mae'){stages.add(e.stage);if(e.laser>0&&e.laser<=.45)laser=true;}
    if(e.kind==='fortaleza'&&enemies.some(x=>x.parent))assert.equal(e.hp,50);
  }
  const target=enemies.find(e=>e.parent)||enemies.find(e=>e.boss)||enemies.find(e=>!e.hidden);
  const keys=new Set(['fire']);
  if(target&&Math.abs(target.y-ship.y)>1.2)keys.add(target.y>ship.y?'down':'up');
  game.step(.02,keys);
  if(frame%10===0)game.draw();
  if(pauses!==count){console.log('setor',index+1,'concluído',frame/50);count=pauses;}
}
assert(score>0&&damage>0);
for(const kind of 'kamikaze serpente bombardeiro torre mina escudo foguete colmeia fantasma aranha divisor cacador'.split(' '))assert(seen.has(kind),kind);
assert(won);assert.equal(pauses,8);assert.equal(stages.size,3);assert(laser);
assert.equal(lifeRewards,9);
game.init();assert.equal(game.inspect().index,0);assert.equal(game.inspect().enemies.length,0);
console.log('Campanha concluída e reinício verificado.');

const idle=new Set();
for(let n=0;n<9;n++){
  game.startSector(n);
  const state=game.inspect();
  assert.equal(state.index,n);
  assert.equal(state.phase,Math.floor(n/3)+1);
  assert.equal(state.rocks.length+state.fragments.length,0);
  game.draw();
  for(let i=0;i<75;i++)game.step(.02,idle);
  assert.equal(game.inspect().rocks.length,n>=6?1:0);
}

// Acerte uma pedra e verifique os estilhaços contra os dois lados.
game.startSector(6);
const initial=game.inspect();
const {ship}=initial;
initial.rocks.push({x:ship.x+14,y:ship.y,vx:0,vy:0,warning:0});
game.press('fire');
game.step(.02,idle);
const broken=game.inspect();
assert.equal(broken.rocks.length,0);
assert.equal(broken.fragments.length,6);
const target=game.spawn('batedor',ship.y,ship.x+60);
Object.assign(broken.fragments[0],{x:target.x,y:target.y});
Object.assign(broken.fragments[1],{x:ship.x,y:ship.y});
const before=damage;
game.step(.02,idle);
assert.equal(target.hp,0);
assert.equal(damage,before+1);
game.startSector(6);
const directions=new Set();
for(let i=0;i<500;i++){
  game.step(.02,idle);
  for(const rock of game.inspect().rocks)directions.add(Math.sign(rock.vy));
}
assert(directions.has(1)&&directions.has(-1));
console.log('Duração, chuva e fragmentos verificados.');
