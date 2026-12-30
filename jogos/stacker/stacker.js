const $=id=>document.getElementById(id);
const W=7,H=12,board=$('board');
const tiles=Array.from({length:W*H},()=>{let e=document.createElement('div');e.className='cell';board.append(e);return e});
let rows,row,x,dir,width,score,state,last,acc,frame,moves;
let initialDirections=[];
function nextInitialDirection(){
 if(!initialDirections.length){
  const first=Math.random()<0.5?-1:1;
  initialDirections=[first,-first];
 }
 return initialDirections.pop();
}
function setup(){
 cancelAnimationFrame(frame);
 rows=[];row=0;x=0;dir=1;width=3;score=0;state='ready';last=0;acc=0;moves=0;
 x=Math.floor((W-width)/2);dir=0;
 $('action').textContent='COMEÇAR';$('status').textContent='Alinhe os blocos e suba até o topo!';draw();
}
function chooseSide(){
 dir=Math.random()<0.5?1:-1;
 x=dir===1?0:W-width;
}
function draw(){
 tiles.forEach((e,i)=>{
  let r=H-1-Math.floor(i/W),c=i%W;
  let fixed=rows[r]&&rows[r].includes(c);
  let moving=r===row&&state==='playing'&&c>=x&&c<x+width;
  e.className='cell'+(r===H-1?' target':'')+(fixed?' fixed':'')+(moving?' moving':'');
 });
 $('level').textContent='NIV '+String(Math.min(row+1,H)).padStart(2,'0');
 $('score').textContent='PTS '+String(score).padStart(3,'0');
}
function speed(){return Math.max(85,310-row*18)}
function loop(t){
 if(state!=='playing')return;
 if(!last)last=t;
 acc+=Math.min(t-last,100);last=t;
 while(acc>=speed()){
  acc-=speed();
  if(x+dir<0||x+dir>W-width)dir*=-1;
  x+=dir;moves++;
 }
 draw();frame=requestAnimationFrame(loop);
}
function play(){
 if(state==='won'||state==='lost'){setup();start();return}
 if(state==='ready'){start();return}
 if(state!=='playing')return;
 if(moves<1)return;
 let blocks=Array.from({length:width},(_,i)=>x+i);
 let kept=row===0?blocks:blocks.filter(c=>rows[row-1].includes(c));
 if(!kept.length){
  state='lost';cancelAnimationFrame(frame);$('status').textContent='Sem encaixe! Fim de jogo.';$('action').textContent='JOGAR NOVAMENTE';tone(130);draw();return;
 }
 rows.push(kept);score+=kept.length*10;row++;
 tone(420+row*35);
 if(row===H){
  state='won';cancelAnimationFrame(frame);$('status').textContent='Você venceu! Torre completa.';$('action').textContent='JOGAR NOVAMENTE';draw();return;
 }
 width=kept.length;
 if(row===5)width=Math.min(width,2);
 chooseSide();acc=0;last=0;moves=0;
 $('status').textContent=kept.length<blocks.length?'Blocos desalinhados removidos.':'Continue alinhando!';
 draw();
}
let audio;
function tone(f){try{
 const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
 audio=audio||new AC();if(audio.state==='suspended')audio.resume().catch(()=>{});
 let o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime;
 o.type='square';o.frequency.value=f;g.gain.setValueAtTime(.025,t);g.gain.exponentialRampToValueAtTime(.0001,t+.09);
 o.connect(g);g.connect(audio.destination);o.start(t);o.stop(t+.1);o.onended=()=>{o.disconnect();g.disconnect()};
}catch(e){}}
function start(){
 if(row===0){
  x=Math.floor((W-width)/2);
  dir=nextInitialDirection();
 }
 state='playing';$('action').textContent='FIXAR BLOCO';$('status').textContent='Pressione para fixar os blocos.';last=0;acc=0;frame=requestAnimationFrame(loop);draw();
}
$('action').onclick=play;$('reset').onclick=setup;
document.addEventListener('keydown',e=>{
 if(e.code==='Space'||e.key==='Enter'){
  if(e.target===$('reset')&&e.key==='Enter')return;
  e.preventDefault();if(!e.repeat)play();
 }
});
ArcadeAtalhos.instalar({reiniciar:setup,espaco(){play()}});
setup();
