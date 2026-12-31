// Come-come: labirinto em grade, pontos especiais e perseguidores.
extraGames['come-come'] = function(api) {
  const {rect,sprite,text,dark,mid,light}=api.visual;
  const cols=19, rows=23, tile=14, ox=27, oy=19;
  const dirs={up:[0,-1],left:[-1,0],down:[0,1],right:[1,0]};
  const opposite={up:'down',down:'up',left:'right',right:'left'};
  let grid, pellets, player, ghosts, wanted, power, safe, level, wait, time;
  // As duas pontas abertas da linha central formam o túnel.
  const layout=[
    '###################',
    '#........#........#',
    '#.##.###.#.###.##.#',
    '#.##.###.#.###.##.#',
    '#.................#',
    '#.##.#.#####.#.##.#',
    '#....#...#...#....#',
    '####.###.#.###.####',
    '####.#.......#.####',
    '####.#.##.##.#.####',
    '####.#.#...#.#.####',
    '.......#...#.......',
    '####.#.#####.#.####',
    '####.#.......#.####',
    '####.#.#####.#.####',
    '#........#........#',
    '#.##.###.#.###.##.#',
    '#..#...........#..#',
    '##.#.#.#####.#.#.##',
    '#....#.......#....#',
    '#.######.#.######.#',
    '#.................#',
    '###################'
  ];
  // Converte o mapa de texto numa grade de paredes e corredores e posiciona os pontos.
  function makeMaze() {
    grid=layout.map(row=>Array.from(row,c=>c==='#'?1:0));
    pellets=new Map();
    for(let y=1;y<rows-1;y++)for(let x=1;x<cols-1;x++) {
      if(!grid[y][x]&&!(x>=6&&x<=12&&y>=8&&y<=13)&&!(x===9&&y===19)) {
        const big=(x===1||x===17)&&(y===1||y===21);
        pellets.set(x+','+y,big?2:1);
      }
    }
  }
  function actor(x,y,dir){return {x,y,dir,next:null,progress:0};}
  function resetActors() {
    player=actor(9,19,'left');wanted='left';
    ghosts=[0,1,2].map((i)=>({...actor(8+i,11,'up'),delay:i*1.8,index:i}));
    power=0;safe=2.5;
  }
  function init(){level=1;wait=0;time=0;makeMaze();resetActors();api.setLives(3,'eater');}
  function neighbor(x,y,dir) {
    const d=dirs[dir];if(!d)return null;
    let nx=x+d[0],ny=y+d[1];
    if(ny===11){if(nx<0)nx=cols-1;if(nx>=cols)nx=0;}
    if(nx<0||nx>=cols||ny<0||ny>=rows||grid[ny][nx])return null;
    return [nx,ny];
  }
  function choices(a){return Object.keys(dirs).filter(d=>neighbor(a.x,a.y,d));}
  // Parte do alvo e percorre os corredores em camadas para medir a distância em casas.
  function distances(tx,ty) {
    const map=Array.from({length:rows},()=>Array(cols).fill(Infinity)),q=[[tx,ty]];
    map[ty][tx]=0;
    for(let i=0;i<q.length;i++)for(const d of Object.keys(dirs)) {
      const [x,y]=q[i],n=neighbor(x,y,d);
      if(n&&map[n[1]][n[0]]===Infinity){map[n[1]][n[0]]=map[y][x]+1;q.push(n);}
    }
    return map;
  }
  function ghostDir(g) {
    let options=choices(g),forward=options.filter(d=>d!==opposite[g.dir]);
    if(forward.length)options=forward;
    if(!options.length)return null;
    if(power>0)return options[Math.floor(Math.random()*options.length)];
    // Os fantasmas alternam entre dispersar pelos cantos e perseguir o jogador.
    const corners=[[1,1],[17,1],[17,21]],scatter=time%24<5;
    const target=scatter?corners[g.index]:[player.x,player.y];
    const map=distances(...target);
    return options.sort((a,b)=>{
      const na=neighbor(g.x,g.y,a),nb=neighbor(g.x,g.y,b);
      return map[na[1]][na[0]]-map[nb[1]][nb[0]];
    })[0];
  }
  function eat(x,y) {
    const key=x+','+y,p=pellets.get(key);
    if(!p)return;
    pellets.delete(key);api.points(p===2?50:10);
    if(p===2){power=7;api.beep(740);}else api.beep(430,.025);
  }
  // Cada mudança de direção ocorre ao sair de uma casa. O progresso dá a posição entre duas casas.
  function move(a,amount,choose,arrive) {
    while(amount>0) {
      if(!a.next) {
        const d=choose(a);if(!d)return;
        const n=neighbor(a.x,a.y,d);if(!n)return;
        a.dir=d;a.next=n;a.progress=0;
      }
      const part=Math.min(amount,1-a.progress);a.progress+=part;amount-=part;
      if(a.progress>=1-1e-8){a.x=a.next[0];a.y=a.next[1];a.next=null;a.progress=0;arrive?.(a.x,a.y);}
    }
  }
  function position(a) {
    const d=dirs[a.dir];
    return a.next?[((a.x+d[0]*a.progress)%cols+cols)%cols,a.y+d[1]*a.progress]:[a.x,a.y];
  }
  function press(key){if(dirs[key])wanted=key;}
  function step(dt) {
    if(wait>0){wait-=dt;if(wait<=0){level++;makeMaze();resetActors();api.pauseRound('Nível '+level+' · Espaço para começar');}return;}
    time+=dt;power=Math.max(0,power-dt);safe=Math.max(0,safe-dt);
    move(player,dt*5.1,a=>neighbor(a.x,a.y,wanted)?wanted:neighbor(a.x,a.y,a.dir)?a.dir:null,eat);
    for(const g of ghosts) {
      if(g.delay>0){g.delay-=dt;continue;}
      move(g,dt*(power>0?2.7:3.45+Math.min(1.2,(level-1)*.15)),ghostDir);
    }
    // A colisão considera as duas pontas do túnel como vizinhas.
    const [px,py]=position(player);
    for(const g of ghosts) {
      if(g.delay>0)continue;
      const [gx,gy]=position(g),dx=Math.abs(px-gx);
      if(Math.hypot(Math.min(dx,cols-dx),py-gy)<.72) {
        if(power>0){api.points(200);api.beep(800);Object.assign(g,actor(9,11,'up'),{delay:2});}
        else if(safe<=0){api.beep(160);if(api.hurt()){resetActors();api.pauseRound('Espaço para continuar');}return;}
      }
    }
    if(!pellets.size){wait=1.7;api.beep(760);}
  }
  function frightened(){return power>2||(power>0&&Math.floor(power*7)%2===0)}
  function drawActor(a,shape,color) {
    const [x,y]=position(a),cx=ox+(x+.5)*tile,cy=oy+(y+.5)*tile;
    if(shape==='player') {
      const angle={right:0,down:Math.PI/2,left:Math.PI,up:-Math.PI/2}[a.dir];
      api.ctx.save();api.ctx.translate(Math.round(cx),Math.round(cy));api.ctx.rotate(angle);
      sprite(Math.floor(time*9)%2?'eater':'eaterClosed',-6,-6,1,color);api.ctx.restore();
    }else{
      const x=Math.round(cx)-6,y=Math.round(cy)-6;
      sprite(Math.floor(time*6+a.index)%2?'spiritA':'spiritB',x,y,1,color);
      if(frightened()){
        rect(x+3,y+4,2,2,dark);rect(x+7,y+4,2,2,dark);
        for(let i=0;i<8;i++)rect(x+2+i,y+8+(i%4<2?0:1),1,1,dark);
      }else{
        const [dx,dy]=dirs[a.dir];
        for(const eye of [1,7]){
          rect(x+eye,y+3,4,5,light);
          rect(x+eye+1+dx,y+4+dy,2,2,dark);
        }
      }
    }
  }
  function draw() {
    for(let y=0;y<rows;y++)for(let x=0;x<cols;x++)if(grid[y][x]) {
      const px=ox+x*tile,py=oy+y*tile;
      rect(px,py,tile,tile,dark);rect(px+2,py+2,tile-4,tile-4,mid);
      if(x>0&&grid[y][x-1])rect(px,py+2,3,tile-4,mid);
      if(x<cols-1&&grid[y][x+1])rect(px+tile-3,py+2,3,tile-4,mid);
      if(y>0&&grid[y-1][x])rect(px+2,py,tile-4,3,mid);
      if(x&&y&&grid[y-1][x]&&grid[y][x-1]&&grid[y-1][x-1])rect(px-2,py-2,4,4,mid);
      if(y<rows-1&&grid[y+1][x])rect(px+2,py+tile-3,tile-4,3,mid);
    }
    for(const [key,p] of pellets) {
      const [x,y]=key.split(',').map(Number),cx=ox+x*tile+tile/2,cy=oy+y*tile+tile/2;
      const s=p===2?6:2;rect(cx-s/2,cy-s/2,s,s,dark);
    }
    if(safe<=0||Math.floor(safe*6)%2===0)drawActor(player,'player',dark);
    for(const g of ghosts)drawActor(g,'ghost',frightened()?mid:dark);
    text('NÍVEL '+level,160,13,11);
    if(wait>0)text('PRÓXIMO NÍVEL',160,180,15);
  }
  return {init,step,draw,press};
};

extraGames['come-come'].config={
  name:"Come-come",
  help:"Use setas, WASD, os botões ou deslize no labirinto. Os pontos grandes permitem perseguir os fantasmas.",
  buttons:[["up","↑"],["left","←"],["down","↓"],["right","→"]],
  intro:"Coma os pontos"
};
