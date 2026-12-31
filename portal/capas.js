function makeBreakoutCover(){
 const polygon=(points,color)=>'<polygon fill="var(--cover-'+color+')" points="'+points.map(p=>p.join(',')).join(' ')+'"/>';
 const rectangle=(rect,color)=>'<rect fill="var(--cover-'+color+')" x="'+rect[0]+'" y="'+rect[1]+'" width="'+rect[2]+'" height="'+rect[3]+'"/>';
 const paddle=polygon(BreakoutSprites.paddleOutline(0,0),'ink')+
  polygon(BreakoutSprites.paddleInner(0,0),'bg')+
  rectangle(BreakoutSprites.paddleHighlight(0,0),'bg');
 const bricks=[22,52,82].map(x=>rectangle([x,10,25,10],'ink')+rectangle([x+3,12,15,2],'bg')).join('');
 const ball='<path fill="var(--cover-ink)" d="M73 30h6v2h2v6h-2v2h-6v-2h-2v-6h2z"/><path fill="var(--cover-bg)" d="M74 32h2v2h-2z"/>';
 return bricks+ball+'<g transform="translate(28 52) scale(1.2)">'+paddle+'</g>';
}

const invadersCover='<svg viewBox="0 0 52 43" shape-rendering="crispEdges" aria-hidden="true"><path fill="var(--cover-ink)" d="M15 7h4v4h-4zM37 7h4v4h-4zM19 11h4v4h-4zM33 11h4v4h-4zM15 15h26v3h-26zM12 18h7v4h-7zM23 18h10v4h-10zM37 18h7v4h-7zM8 22h40v3h-40zM8 25h4v8h-4zM15 25h26v4h-26zM44 25h4v8h-4zM15 29h4v4h-4zM37 29h4v4h-4zM19 33h7v3h-7zM30 33h7v3h-7z"/></svg>';
const covers={
 'rota-estelar': RotaEstelarSprites.svg('nave',10,24,3)+
  RotaEstelarSprites.svg('batedor',91,30,3)+
  '<path fill="var(--cover-ink)" d="M56 36h8v3h-8zM72 36h8v3h-8z"/>',
 'pouso': ArcadePixels.svg('lander',36,10,4)+
  '<path fill="var(--cover-ink)" d="M24 62h80v4H24z M21 52h4v10h-4z M103 52h4v10h-4z"/>',
 'breakout': makeBreakoutCover(),
 'cobrinha': ['tail','body','head','apple'].map((part,i)=>snakePixels[part].map(([x,y,w,h,cut])=>
  `<rect x="${20+i*20+x+(i===3?8:0)}" y="${28+y}" width="${w}" height="${h}" fill="var(--cover-${cut?'bg':'ink'})"/>`
 ).join('')).join(''),
 'frogger': '<g fill="var(--cover-ink)" transform="translate(12 20) scale(5)">'+
  frog.map((row,y)=>Array.from(row,(v,x)=>v==='X'?'<rect x="'+x+'" y="'+y+'" width="1" height="1"/>':'').join('')).join('')+
  '</g><path fill="var(--cover-ink)" d="M71 34h6v-5h5v-5h22v5h5v5h7v13H69V34z M75 47h8v6h-8z M102 47h8v6h-8z"/>'+
  '<path fill="var(--cover-bg)" d="M82 29h9v7H79v-3h3z M95 29h8v4h3v3H95z"/>',
 'invaders': invadersCover,
 'comando': ArcadePixels.svg('launcher',16,43,3)+
  '<path fill="var(--cover-ink)" d="M32 45l14-14 6 6-14 14z M54 29h4v4h-4z M64 22h4v4h-4z"/>'+
  ArcadePixels.svg('cross',78,7,3),
 'impulso': ImpulsoSprites.svg(39,8,5,{X:'var(--cover-ink)',M:'var(--cover-bg)',L:'var(--cover-bg)',D:'var(--cover-ink)'})+
  '<path fill="var(--cover-ink)" d="M9 36h35v5H9z M24 26h15v5H24z M24 46h15v5H24z"/>',
 'come-come': ArcadePixels.svg('eater',16,12,4)+
  '<path fill="var(--cover-ink)" d="M60 35h6v6h-6z M80 35h6v6h-6z M100 35h6v6h-6z"/>',
 'asteroides': '<path fill="var(--cover-ink)" fill-rule="evenodd" d="M56 31L23 48L34 51L38 63Z M47 40L33 47L37 48L39 53Z M22 57h5v5h-5z M60 25h4v4h-4z M70 19h4v4h-4z"/>'+
  ArcadePixels.svg('rock',81,9,2.5),
 'tetris': '<path fill="var(--cover-ink)" fill-rule="evenodd" d="M53 14h22v22H53z M56 17v16h16V17z M28 39h22v22H28z M31 42v16h16V42z M53 39h22v22H53z M56 42v16h16V42z M78 39h22v22H78z M81 42v16h16V42z"/>',
 'campo-minado': '<g fill="var(--cover-ink)" transform="translate(10 8) scale(2.5)">'+icons.flag+
  '<g transform="translate(23 0)">'+icons.bomb+'</g></g>',
 'stacker': '<path fill="var(--cover-ink)" d="M35 8h58v60H35z"/><path fill="var(--cover-bg)" d="M39 12h50v52H39z"/><path fill="var(--cover-ink)" d="M43 16h42v44H43z"/><path fill="var(--cover-bg)" d="M46 19h36v38H46z"/><path fill="var(--cover-ink)" d="M46 50l30-31h6v6L50 57h-4z"/>',
};
