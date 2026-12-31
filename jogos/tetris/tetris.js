if (game === 'tetris') {
  // Tetris
  function piece(){const shape=shapes[Math.floor(Math.random()*shapes.length)].map(r=>r.slice());return {shape,x:Math.floor((10-shape[0].length)/2),y:0}}
  // A posição é válida se os quadrados ocupados da peça estiverem dentro do tabuleiro e livres.
  function fits(p,grid){
   return p.shape.every((r,y)=>r.every((v,x)=>!v||(p.x+x>=0&&p.x+x<10&&p.y+y>=0&&p.y+y<20&&!grid[p.y+y][p.x+x])));
  }
  engines.tetris={
   init(){return {scene:sortearCenarioEncaixe(),grid:Array.from({length:20},()=>Array(10).fill(0)),p:piece(),next:piece(),timer:0,lines:0,dropping:false,dropProgress:0}},
   press(k){
    const m=model;if(m.dropping)return;
    // Testa a mudança numa cópia antes de aplicá-la à peça atual.
    const p=m.p;let q={...p,shape:p.shape.map(r=>r.slice())};
    if(k==='left')q.x--;else if(k==='right')q.x++;else if(k==='down')q.y++;
    else if(k==='up')q.shape=q.shape[0].map((_,x)=>q.shape.map(r=>r[x]).reverse());
    else if(k==='fire'){
     if(!fits({...q,y:q.y+1},m.grid)){this.lock();return}
     m.dropping=true;m.dropProgress=0;return;
    }
    else return;
    if(fits(q,m.grid)){m.p=q;beep(390);if(k==='down')score++}
   },
   // Fixa a peça, remove as linhas completas e traz a próxima peça para o topo.
   lock(){
    const m=model;for(let y=0;y<m.p.shape.length;y++)for(let x=0;x<m.p.shape[y].length;x++)
     if(m.p.shape[y][x])m.grid[m.p.y+y][m.p.x+x]=1;
    beep(230,.06);
    const remaining=m.grid.filter(r=>r.some(v=>!v)),cleared=20-remaining.length;
    // A pontuação cresce com o quadrado das linhas removidas de uma vez.
    if(cleared){
     m.lines+=cleared;score+=100*cleared*cleared;
     beep(620,.08,.06);beep(820,.12,.14);
    }
    while(remaining.length<20)remaining.unshift(Array(10).fill(0));m.grid=remaining;
    m.p=m.next;m.next=piece();m.timer=0;m.dropping=false;m.dropProgress=0;
    if(!fits(m.p,m.grid))finish(false,'O tabuleiro está cheio.');
   },
   update(dt){
    const m=model;
    // A queda rápida percorre uma linha por vez para que a peça pare no primeiro contato.
    if(m.dropping){
     m.dropProgress+=dt*75;
     while(m.dropProgress>=1){
      const q={...m.p,y:m.p.y+1};
      if(!fits(q,m.grid)){this.lock();return}
      m.p=q;m.dropProgress--;
      if(!fits({...m.p,y:m.p.y+1},m.grid)){this.lock();return}
     }
     return;
    }
    m.timer+=dt;const interval=keys.has('down') ? .045 : Math.max(.12,.65-m.lines*.018);
    if(m.timer>=interval){m.timer=0;const q={...m.p,y:m.p.y+1};if(fits(q,m.grid))m.p=q;else this.lock()}
   },
   draw(){
    const m=model,s=16,ox=80,oy=20;
    ctx.save();
    ctx.beginPath();
    ctx.rect(ox,oy,10*s,20*s);
    ctx.clip();
    m.scene();
    ctx.restore();
    rect(77,17,166,3);rect(77,340,166,3);
    rect(77,20,3,320);rect(240,20,3,320);
    const block=(x,y,active)=>drawTetrisBlock(ox+x*s,oy+y*s,s,active);
    m.grid.forEach((r,y)=>r.forEach((v,x)=>{if(v)block(x,y,false)}));
    if(state==='playing'){
     const visualY=m.p.y+(m.dropping?m.dropProgress:0);
     m.p.shape.forEach((r,y)=>r.forEach((v,x)=>{if(v)block(m.p.x+x,visualY+y,true)}));
     label('PRÓX.',40,40,10);
     m.next.shape.forEach((r,y)=>r.forEach((v,x)=>{if(v)rect(12+x*9,48+y*9,8,8,C.dark)}));
    }
   }
  };
}
