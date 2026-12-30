function sprite(pattern,x,y,s=2,color=C.dark){
 pattern.forEach((line,r)=>[...line].forEach((v,c)=>{if(v!==' ')rect(x+c*s,y+r*s,s,s,color)}));
}
function pixelShape(rows,x,y,w,h,color){
 const cols=Math.max(...rows.map(r=>r.length));
 rows.forEach((row,ry)=>[...row].forEach((v,rx)=>{
  if(v!=='X')return;
  const x1=Math.round(x+rx*w/cols),x2=Math.round(x+(rx+1)*w/cols);
  const y1=Math.round(y+ry*h/rows.length),y2=Math.round(y+(ry+1)*h/rows.length);
  rect(x1,y1,x2-x1,y2-y1,color);
 }));
}
