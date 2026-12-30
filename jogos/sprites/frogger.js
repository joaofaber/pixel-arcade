const frog=[
 ' XXX XXX ',
 ' X X X X ',
 'XXXXXXXXX',
 ' XXXXXXX ',
 'X XXXXX X',
 ' XXXXXXX ',
 ' XX   XX ',
 'XX     XX'
];
function drawTurtle(x,y,direction,depth){
 const part=roadPart(x,y,16,direction);
 if(depth>=1){
  part(2,8,9,2,C.mid);part(6,12,8,2,C.mid);
  return;
 }
 for(const dy of [4,14]){
  part(1,dy,3,3,C.dark);part(10,dy,3,3,C.dark);
 }
 part(1,7,12,7,C.dark);part(4,5,6,11,C.dark);
 part(12,8,4,5,C.dark);part(14,9,1,1,C.light);
 part(4,8,6,5,C.mid);part(6,9,2,3,C.dark);
 const water=Math.floor(depth*7);
 if(water){
  part(0,4,16,water,C.light);part(0,17-water,16,water,C.light);
  part(2,16-water,11,1,C.mid);part(5,16,8,1,C.mid);
 }
}
function roadPart(x,y,width,direction){
 x=Math.round(x);
 return (dx,dy,w,h,color)=>rect(x+(direction>0?dx:width-dx-w),y+dy,w,h,color);
}
function drawBus(x,y,w,direction){
 const part=roadPart(x,y,w,direction);
 part(0,6,w,11,C.dark);part(3,3,w-9,4,C.dark);
 part(2,7,w-4,8,C.mid);
 for(let dx=5;dx<w-11;dx+=8)part(dx,5,6,6,C.light);
 part(w-8,7,5,5,C.light);part(w-9,12,5,4,C.dark);
 part(3,13,w-14,2,C.dark);
 for(const dx of [7,w-12]){
  part(dx,16,7,4,C.dark);part(dx+2,17,3,2,C.mid);
 }
}
function drawTruck(x,y,w,direction){
 const part=roadPart(x,y,w,direction),cab=w-13;
 part(0,3,cab,13,C.dark);part(2,5,cab-4,9,C.mid);
 part(3,5,cab-6,2,C.light);
 for(let dx=7;dx<cab-3;dx+=6)part(dx,8,2,5,C.dark);
 part(cab,8,13,9,C.dark);part(cab+2,5,7,5,C.dark);
 part(cab+2,10,9,5,C.mid);part(cab+3,7,5,4,C.light);
 part(w-3,12,2,2,C.light);
 for(const dx of [4,11,w-10]){
  part(dx,16,6,4,C.dark);part(dx+2,17,2,2,C.mid);
 }
}
function drawCar(x,y,w,direction,sports=false){
 const part=roadPart(x,y,w,direction);
 if(sports){
  // Frente em cunha, para-brisa inclinado e aerofólio traseiro.
  part(0,12,w,4,C.dark);part(2,10,w-5,4,C.dark);
  part(5,8,w-13,4,C.dark);part(8,6,9,4,C.dark);
  part(10,4,6,3,C.dark);part(16,5,3,3,C.dark);
  part(19,7,3,3,C.dark);part(22,9,4,2,C.dark);
  part(10,6,6,2,C.light);part(16,7,3,2,C.light);
  part(8,8,2,2,C.light);
  part(0,6,7,2,C.dark);part(3,8,2,3,C.dark);
  part(3,12,w-6,2,C.mid);part(18,12,4,2,C.dark);
  part(w-4,11,3,2,C.light);
 }else{
  // Carro quadrado, com cabine reta e duas janelas.
  part(0,9,w,7,C.dark);part(2,7,w-4,4,C.dark);
  part(8,4,w-19,5,C.dark);part(10,3,w-23,2,C.dark);
  part(10,5,w-24,3,C.light);
  part(10+Math.floor((w-24)/2),5,2,3,C.dark);
  part(2,11,w-5,3,C.mid);part(w-3,10,2,2,C.light);
 }
 for(const dx of sports?[5,w-12]:[5,w-11]){
  if(sports){
   part(dx,16,7,3,C.dark);part(dx+1,15,5,5,C.dark);part(dx+2,16,3,2,C.mid);
  }else{
   part(dx,16,6,4,C.dark);part(dx+1,15,4,5,C.dark);part(dx+2,17,2,2,C.mid);
  }
 }
}
function drawLog(x,y,w,direction){
 const part=roadPart(x,y,w,direction);
 part(2,7,w-4,9,C.dark);part(5,4,w-10,15,C.dark);
 part(3,7,w-6,8,C.mid);part(7,6,w-15,11,C.mid);
 part(9,7,w-21,2,C.light);
 part(10,10,13,2,C.dark);part(25,12,12,2,C.dark);
 part(17,15,10,2,C.dark);part(35,8,7,2,C.dark);
 part(4,9,3,5,C.dark);
 // A seção cortada tem anéis de madeira.
 part(w-10,5,7,13,C.dark);part(w-12,8,10,7,C.dark);
 part(w-9,7,5,9,C.light);part(w-10,9,7,5,C.light);
 part(w-8,9,3,5,C.dark);part(w-7,10,1,3,C.mid);
}
