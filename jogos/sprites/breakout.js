function drawBreakoutOrb(x,y){
 rect(x-4,y-2,8,4,C.dark);rect(x-2,y-4,4,8,C.dark);
 rect(x-3,y-3,6,6,C.dark);rect(x-2,y-2,4,4,C.mid);
 rect(x-2,y-2,2,2,C.light);
}
function drawBreakoutBurst({x,y,t,width}){
 const count=width?Math.ceil(width/3):8;
 for(let i=0;i<count;i++){
  const a=i*2.4,r=1+65*t;
  const dx=width?(i/(count-1)-.5)*width*(1+t):Math.cos(a)*r;
  const dy=width?Math.sin(a)*r-55*t+220*t*t:Math.sin(a)*r;
  const size=width?Math.max(1,4-Math.floor(t*6)):2;
  rect(x+dx,y+dy,size,size,i%3?C.dark:C.mid);
 }
}
function drawBreakoutBackground(){
 ctx.save();
 ctx.globalAlpha=.2;
 for(let y=0;y<H;y+=24){
  rect(0,y,W,2,C.mid);
  for(let x=(y/24%2)*28;x<W;x+=56)rect(x,y+2,2,22,C.mid);
 }
 ctx.restore();
}

function drawPaddle(x,width=60){
 const polygon=(points,color)=>{
  ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(...points[0]);
  for(const p of points.slice(1))ctx.lineTo(...p);
  ctx.closePath();ctx.fill();
 };
 polygon(BreakoutSprites.paddleOutline(x,314,width),C.dark);
 polygon(BreakoutSprites.paddleInner(x,314,width),C.mid);
 rect(...BreakoutSprites.paddleHighlight(x,314,width),C.light);
}
function drawBreakoutPower(x,y,type){
 rect(x-9,y-6,18,12,C.dark);rect(x-7,y-4,14,8,C.mid);
 if(type==='wide'){
  rect(x-1,y-3,2,6,C.light);rect(x-4,y-1,8,2,C.light);
 }else if(type==='multi'){
  rect(x-1,y-3,2,2,C.light);rect(x-5,y+1,2,2,C.light);rect(x+3,y+1,2,2,C.light);
 }else{
  rect(x-3,y-3,6,1,C.light);rect(x-3,y+2,6,1,C.light);
  rect(x-4,y-2,1,4,C.light);rect(x+3,y-2,1,4,C.light);
  rect(x-1,y-2,1,3,C.light);rect(x-1,y,3,1,C.light);
 }
}
