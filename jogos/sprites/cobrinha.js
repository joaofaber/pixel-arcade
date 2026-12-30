// Coordenadas locais de 20 × 20, compartilhadas com a capa.
const snakePixels={
  head:[[1,2,16,16],[3,1,12,18],[17,5,2,10],[12,4,3,4,1],[12,12,3,4,1]],
  body:[[1,3,18,14],[3,1,14,18]],
  tail:[[1,8,4,4],[5,6,4,8],[9,4,5,12],[14,2,5,16]],
  apple:[[9,2,2,5],[11,1,5,2],[11,3,3,2],[5,6,10,12],[3,8,14,8],[6,8,3,2,1],[6,10,2,2,1]]
};

// As pedrinhas ficam no mesmo lugar durante toda a partida.
const snakeSoil=Array.from({length:135},()=>({
  x:Math.floor(Math.random()*195)*2,y:Math.floor(Math.random()*197)*2,
  width:2+2*Math.floor(Math.random()*3)
}));

function drawSnakeBoard(ctx,palette,snake,direction,food) {
  ctx.fillStyle=palette.light; ctx.fillRect(0,0,400,400);
  ctx.save();
  ctx.fillStyle=palette.dark;
  ctx.globalAlpha=.085;
  for(const {x,y,width} of snakeSoil){
    ctx.fillRect(x,y,width,2);
    if(width>2)ctx.fillRect(x+width+2,y+2,2,2);
    if(width===6)ctx.fillRect(x+2,y-2,2,2);
  }
  ctx.restore();
  function part(name,[x,y],angle=0){
    ctx.save();
    ctx.translate(x*20+10,y*20+10);
    ctx.rotate(angle);
    for(const [a,b,w,h,cut] of snakePixels[name]){
      ctx.fillStyle=cut?palette.light:palette.dark;
      ctx.fillRect(a-10,b-10,w,h);
    }
    ctx.restore();
  }
  const tail=snake.at(-1),nextPart=snake.at(-2);
  part('tail',tail,Math.atan2(nextPart[1]-tail[1],nextPart[0]-tail[0]));
  for(let i=1;i<snake.length-1;i++)part('body',snake[i]);
  part('head',snake[0],Math.atan2(direction[1],direction[0]));
  if(food)part('apple',food);
}
