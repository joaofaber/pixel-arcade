const home=document.getElementById('home');
const game=document.getElementById('game');
const player=document.getElementById('player');
let activeGame=null,libraryScroll=0;

function resizePlayer(){
 try{
  const doc=player.contentDocument;
  if(!doc||!doc.body)return;
  const phone=doc.querySelector('.phone');
  const height=phone?phone.getBoundingClientRect().height+24:doc.body.scrollHeight;
  player.style.height=Math.max(460,height+16)+'px';
 }catch(e){}
}
player.addEventListener('load',()=>{
 if(!player.getAttribute('src'))return;
 resizePlayer();
 try{player.contentWindow.focus()}catch(e){}
});
window.addEventListener('message',event=>{
 if(activeGame&&event.source===player.contentWindow&&event.data?.type==='pixel-library'){location.hash='';return}
 if(event.source!==player.contentWindow||event.data?.type!=='pixel-arcade-size')return;
 const height=event.data.height;
 if(Number.isFinite(height)&&height>=300&&height<=1800)player.style.height=Math.ceil(height)+'px';
});
window.addEventListener('keyup',event=>{
 if(activeGame==='invaders'&&(event.key===' '||event.code==='Space')){
  player.contentWindow?.postMessage({type:'pixel-arcade-fire-release'},'*');
 }
},true);
function route(){
 const id=location.hash.slice(1),g=games.find(item=>item.id===(id==='flappy'||id==='pulso'?'impulso':id));
 const previousGame=activeGame;
 if(!previousGame&&g)libraryScroll=window.scrollY;
 activeGame=g?g.id:null;
 home.hidden=!!g;game.hidden=!g;
 if(g){
  document.getElementById('game-title').textContent=g.name;
  player.title=g.name;player.style.height='1050px';player.src=g.page;
  document.title=g.name+' — Pixel Arcade';
 }else{
  player.removeAttribute('src');document.title='Pixel Arcade — Seus jogos';
 }
 if(g)window.scrollTo(0,0);
 else if(previousGame){
  requestAnimationFrame(()=>{
   window.scrollTo(0,libraryScroll);
   cards.querySelector('a[href="#'+previousGame+'"]')?.focus({preventScroll:true});
  });
 }
}
document.getElementById('back').onclick=()=>{location.hash=''};
window.addEventListener('hashchange',route);
window.addEventListener('resize',resizePlayer);
ArcadeAtalhos.encaminhar(()=>activeGame?player.contentWindow:null);
route();
