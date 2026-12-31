if (game === 'frogger') {
  // Frogger
  const goalCenters=[39,105,171,237,303];
  const laneY=r=>4+r*22;
  // Gera faixas de veículos e de plataformas do rio com sentidos alternados.
  function makeLanes(){
   return Array.from({length:11},(_,i)=>{
    const water=i<5, row=water?i+1:i+2;
    const width=water?[66,48,72,48,66][i]:[36,50,32,52,34,46][i-5];
    const heavy=!water&&width>=40;
    const speed=(i%2?1:-1)*(water?30+i*5:(43+(i-5)*7)*(heavy ? .85 : 1));
    const count=water?3:4,period=400;
    const types=heavy?['bus','truck']:['car','sports'];
    return {row,water,width,speed,period,turtle:water&&(i===1||i===3),
     objects:Array.from({length:count},(_,j)=>({
      x:(j*period/count+i*37)%period-65,
      vehicle:water?null:types[(j+Math.floor((i-5)/2))%2]
     }))};
   });
  }
  function resetFrog(){
   model.x=171;model.row=13;model.riding=null;
  }
  function loseFrog(){
   if(model.safe>0)return;
   lives--;beep(160);model.safe=.65;
   if(!lives){finish(false,'O sapo perdeu todas as vidas.');return}
   resetFrog();pauseRound();
  }
  // Verifica as cópias da faixa para detectar objetos que cruzam as bordas.
  function objectAt(lane,x){
   const center=x;
   for(const obj of lane.objects)for(const shift of [-lane.period,0,lane.period]){
    const left=obj.x+shift;
    if(center>=left+3&&center<=left+lane.width-3)return obj;
   }
   return null;
  }
  engines.frogger={
   init(){return {x:171,row:13,goals:new Set(),lanes:makeLanes(),time:0,safe:0,riding:null}},
   press(k){
    const m=model,d={left:[-1,0],right:[1,0],up:[0,-1],down:[0,1]}[k];if(!d||m.safe>0)return;
    m.x=Math.max(12,Math.min(308,m.x+d[0]*22));m.row=Math.max(0,Math.min(13,m.row+d[1]));beep(350);
    // Cada chegada ocupa um destino. É preciso preencher cinco destinos diferentes.
    if(m.row===0){
     const goal=goalCenters.findIndex(x=>Math.abs(x-m.x)<=15);
     if(goal<0||m.goals.has(goal)){loseFrog();return}
     m.goals.add(goal);score+=100;beep(700);
     if(m.goals.size===5){finish(true,'Todos os sapos chegaram!');return}
     resetFrog();return;
    }
    m.riding=null;
   },
   update(dt){
    const m=model;m.time+=dt;m.safe=Math.max(0,m.safe-dt);
    for(const lane of m.lanes)for(const obj of lane.objects){
     obj.x+=lane.speed*dt;
     if(obj.x>lane.period-65)obj.x-=lane.period;
     if(obj.x< -65)obj.x+=lane.period;
    }
    const lane=m.lanes.find(l=>l.row===m.row);
    if(!lane)return;
    const obj=objectAt(lane,m.x);
    // No rio, o sapo acompanha a plataforma. Na estrada, entrar em contato com um veículo custa uma vida.
    if(lane.water){
     const submerged=lane.turtle&&Math.floor(m.time/2)%5===4;
     if(!obj||submerged){loseFrog();return}
     m.x+=lane.speed*dt;
     if(m.x<9||m.x>311)loseFrog();
    }else if(obj){loseFrog()}
   },
   draw(){
    const m=model;
    rect(0,0,W,26,C.mid);rect(0,26,W,110,C.soft);
    rect(0,136,W,22,C.mid);rect(0,158,W,132,C.mid);rect(0,290,W,H-290,C.soft);
    for(let r=0;r<5;r++){
     const x=goalCenters[r];rect(x-17,2,34,22,C.dark);rect(x-14,5,28,16,C.mid);
     if(m.goals.has(r))sprite(frog,x-9,6,2,C.light);
    }
    for(const lane of m.lanes){
     const y=laneY(lane.row);
     if(lane.water){
      for(let x=0;x<W;x+=32)rect(x+(lane.row%2)*12,y+17,13,2,C.mid);
     }else{
      for(let x=0;x<W;x+=34)rect(x,y+20,18,2,C.soft);
     }
     for(const obj of lane.objects)for(const shift of [-lane.period,0,lane.period]){
      const x=obj.x+shift,w=lane.width;if(x+w<0||x>W)continue;
      if(lane.water){
       const depth=Math.max(0,Math.min(1,(1.8-Math.abs((m.time+6)%10-5))/.8));
       if(lane.turtle){
        for(let t=0;t<w;t+=16){
            drawTurtle(x+t,y,lane.speed,depth);
        }
       }else drawLog(x,y,w,lane.speed);
      }else{
       if(obj.vehicle==='bus')drawBus(x,y,w,lane.speed);
       else if(obj.vehicle==='truck')drawTruck(x,y,w,lane.speed);
       else drawCar(x,y,w,lane.speed,obj.vehicle==='sports');
      }
     }
    }
    if(!m.safe||Math.floor(m.safe*10)%2===0)sprite(frog,m.x-9,laneY(m.row)+3,2,C.deep);
   }
  };
}
