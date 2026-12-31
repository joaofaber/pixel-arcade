// Servidor de verificação local. Não altera os arquivos do portal.
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const types = {html:'text/html',js:'text/javascript',css:'text/css'};
const verification = `
window.addEventListener('load',()=>{
 const checks=[];
 const check=(name,ok)=>{checks.push({name,ok});if(!ok)throw Error(name)};
 const status=document.getElementById('status');
 const panel=document.querySelector('.phone');
 for(const width of [280,320,375,460]){
  panel.style.width=width+'px';
  const heights=[];
  for(const effects of [[10,8,3],[0,8,3],[0,0,3],[0,0,1]]){
   model.powerTime=effects[0];model.slowTime=effects[1];
   model.balls=Array.from({length:effects[2]},()=>({x:160,y:280,vx:100,vy:-155}));
   breakoutStatus(model);
   heights.push(panel.getBoundingClientRect().height);
   check('Texto cabe em '+width+'px',Array.from(status.children).every(el=>el.scrollWidth<=el.clientWidth));
  }
  check('Altura constante em '+width+'px',heights.every(h=>h===heights[0]));
 }
 panel.style.width='';
 reset();
 check('Sete colunas e distribuição original',model.bricks.length===35&&model.bricks[0].x===9&&model.bricks[6].x===273);
 check('Pedras alternadas nas duas primeiras linhas',model.bricks.filter(b=>b.maxHp===2).length===7);
 check('Botão iniciar oculto',getComputedStyle(document.getElementById('action')).display==='none');
 const stone=model.bricks[0];
 for(const hp of [1,0]){
  const ball={x:stone.x+20,y:stone.y+20,vx:0,vy:-100};
  advanceBreakoutBall(ball,model,.025);
  check('Resistência restante '+hp,stone.hp===hp&&stone.alive===(hp>0));
 }
 reset();start();
 check('Início já lança a bola',state==='playing'&&!model.attached);
 cancelAnimationFrame(raf);
 model.bricks.forEach(b=>b.alive=false);
 model.bricks[model.bricks.length-1].alive=true;
 model.balls=[{x:150,y:200,vx:100,vy:-100},{x:156,y:200,vx:-100,vy:-100}];
 engines.breakout.update(.01);
 check('Bolas sobrepostas mantêm velocidades',model.balls[0].vx===100&&model.balls[1].vx===-100);
 reset();
 const pre=document.createElement('pre');pre.id='test-results';pre.textContent=JSON.stringify(checks,null,2);document.body.append(pre);
});
`;
http.createServer((req,res)=>{
 const url=new URL(req.url,'http://localhost');
 const filename=path.resolve(root,'.'+decodeURIComponent(url.pathname==='/'?'/index.html':url.pathname));
 if(!filename.startsWith(root+path.sep))return res.writeHead(403).end();
 fs.readFile(filename,'utf8',(error,body)=>{
  if(error)return res.writeHead(404).end();
  res.setHeader('Content-Type',(types[path.extname(filename).slice(1)]||'text/plain')+'; charset=utf-8');
  if(url.searchParams.has('verify')&&url.pathname==='/jogos/breakout/index.html')body=body.replace('</body>','<script>'+verification+'</script></body>');
  res.end(body);
 });
}).listen(8196,'127.0.0.1',()=>console.log('http://127.0.0.1:8196/jogos/breakout/index.html?verify'));
