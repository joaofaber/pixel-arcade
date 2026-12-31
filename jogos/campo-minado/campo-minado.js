const $=id=>document.getElementById(id);
const board=$('board');
let audio;
function sound(kind){
 try{
  const AudioContextClass=window.AudioContext||window.webkitAudioContext;
  if(!AudioContextClass)return;
  if(!audio)audio=new AudioContextClass();
  if(audio.state==='suspended')audio.resume().catch(()=>{});
  const notes={
   safe:[[760,0,0.045]],
   flag:[[480,0,0.045],[680,0.045,0.055]],
   blast:[[160,0,0.12],[95,0.08,0.18],[55,0.20,0.18]]
  }[kind];
  const now=audio.currentTime;
  notes.forEach(([frequency,delay,duration])=>{
   const osc=audio.createOscillator(),gain=audio.createGain(),t=now+delay;
   osc.type=kind==='blast'?'sawtooth':'square';
   osc.frequency.setValueAtTime(frequency,t);
   if(kind==='blast')osc.frequency.exponentialRampToValueAtTime(frequency*0.6,t+duration);
   gain.gain.setValueAtTime(0.0001,t);
   gain.gain.exponentialRampToValueAtTime(kind==='blast'?0.07:0.035,t+0.008);
   gain.gain.exponentialRampToValueAtTime(0.0001,t+duration);
   osc.connect(gain);gain.connect(audio.destination);
   osc.start(t);osc.stop(t+duration+0.01);
   osc.onended=()=>{osc.disconnect();gain.disconnect()};
  });
 }catch(e){}
}
let C,N,M,cells,started,done,lost,flagMode,elapsed;
const motor=ArcadeMotor.criar({atualizar(dt){
 elapsed+=dt;
 const time=String(Math.min(999,Math.floor(elapsed))).padStart(3,'0');
 if($('timer').textContent!==time)$('timer').textContent=time;
}});
const presets=[{side:9,mines:[10,15,20]},{side:12,mines:[18,27,36]},{side:16,mines:[32,48,64]}];
// Ícones carregados de sprites/campo-minado.js.
// Converte o índice da casa em linha e coluna para localizar até oito vizinhas.
function neighbors(i){
 const out=[],x=i%C,y=Math.floor(i/C);
 for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
  let a=x+dx,b=y+dy;
  if((dx||dy)&&a>=0&&a<C&&b>=0&&b<C)out.push(b*C+a);
 }return out;
}
function lockSettings(locked){
 $('size').disabled=locked;$('difficulty').disabled=locked;
}
function reset(){
 motor.parar();
 elapsed=0;
 lockSettings(false);
 let p=presets[Number($('size').value)];
 C=p.side;N=C*C;M=p.mines[Number($('difficulty').value)];
 started=false;done=false;lost=false;flagMode=false;
 board.inert=false;$('dig').disabled=false;$('flag').disabled=false;
 cells=Array.from({length:N},()=>({mine:false,open:false,flag:false,n:0}));
 board.style.setProperty('--cols',C);board.replaceChildren();
 cells.forEach((c,i)=>{
  let b=document.createElement('button');b.className='cell';
  b.onclick=()=>act(i,flagMode);
  b.oncontextmenu=e=>{e.preventDefault();act(i,true)};
  board.append(b);
 });
 $('timer').textContent='000';$('status').textContent='Clique em uma casa para começar.';face('ready');render();
}
// As minas só aparecem na primeira abertura. A casa escolhida e suas vizinhas ficam livres.
function begin(i){
 started=true;motor.iniciar();
 let safe=new Set([i,...neighbors(i)]),pool=cells.map((_,j)=>j).filter(j=>!safe.has(j));
 for(let k=0;k<M;k++){let p=Math.floor(Math.random()*pool.length);cells[pool.splice(p,1)[0]].mine=true}
 cells.forEach((c,j)=>c.n=neighbors(j).filter(k=>cells[k].mine).length);
}
// Usa uma pilha de casas pendentes. Uma casa sem minas vizinhas permite abrir as casas ao redor.
function reveal(i){
 let stack=[i];while(stack.length){let j=stack.pop(),c=cells[j];
 if(c.open||c.flag||c.mine)continue;c.open=true;if(!c.n)stack.push(...neighbors(j));}
}
// Separa marcar e abrir. A vitória só vem após abrir todas as casas seguras.
function act(i,mark){
 if(motor.pausado||done||cells[i].open)return;
 if(mark){
  if(!cells[i].flag&&cells.filter(c=>c.flag).length>=M)return;
  lockSettings(true);cells[i].flag=!cells[i].flag;sound('flag');
 }
 else{
  if(cells[i].flag)return;lockSettings(true);if(!started)begin(i);
  if(cells[i].mine){cells[i].open=true;done=true;lost=true;motor.parar();sound('blast');$('status').textContent='BOOM! Fim de jogo.';face('lost')}
  else{reveal(i);sound('safe')}
  if(!done&&cells.filter(c=>c.open).length===N-M){
   done=true;motor.parar();cells.filter(c=>c.mine).forEach(c=>c.flag=true);
   $('status').textContent='Voce venceu!';face('won');
  }
  if(!done)$('status').textContent='Encontre as casas seguras.';
 }render();
 if(done)lockSettings(false);
}
function render(){
 $('mines').textContent='MIN '+String(M-cells.filter(c=>c.flag).length).padStart(2,'0');
 $('dig').classList.toggle('active',!flagMode);$('flag').classList.toggle('active',flagMode);
 cells.forEach((c,i)=>{
  let b=board.children[i];b.className='cell'+(c.open?' open':'')+(c.open&&c.mine?' hit':'');
  if(lost&&c.mine)b.innerHTML=icon(c.open?'blast':'bomb');
  else if(c.flag)b.innerHTML=icon('flag');
  else b.textContent=c.open&&c.n?c.n:'';
  b.setAttribute('aria-label','Linha '+(Math.floor(i/C)+1)+', coluna '+(i%C+1)+', '+(c.flag?'marcada':c.open?(c.mine?'mina':c.n+' minas proximas'):'fechada'));
 });
}
$('reset').onclick=reset;$('size').onchange=reset;$('difficulty').onchange=reset;
$('dig').onclick=()=>{flagMode=false;render()};
$('flag').onclick=()=>{flagMode=true;render()};
ArcadeAtalhos.instalar({
 aviso:'R reinicia · Espaço abre a casa selecionada',
 reiniciar(){reset()},
 pausar:motor.alternarPausa,
 espaco(e){if(e.target?.matches?.('.cell'))e.target.click()}
});
reset();
