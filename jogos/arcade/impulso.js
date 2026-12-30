if (game === 'impulso') {
  // Impulso
  function shuffledImpulsoTypes(){
   const types=['portal','coluna','reator','laboratorio','antena'];
   for(let i=types.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));[types[i],types[j]]=[types[j],types[i]];
   }
   return types;
  }
  function nextImpulsoType(m){
   if(!m.types.length){
    m.types=shuffledImpulsoTypes();
    if(m.types[0]===m.lastType)[m.types[0],m.types[1]]=[m.types[1],m.types[0]];
   }
   return m.lastType=m.types.shift();
  }
  engines.impulso={
   init(){
    const m={y:160,vy:0,gates:[],pulses:[],distance:0,types:shuffledImpulsoTypes(),lastType:null};
    m.gates.push({x:340,gap:160,type:nextImpulsoType(m)});return m;
   },
   press(k){
    if(k==='fire'||k==='up'){
     model.vy=-220;model.pulses.push(createImpulsoPulse(model.y+24));beep(510);
    }
   },
   update(dt){
    const m=model;m.vy=Math.min(300,m.vy+650*dt);m.y+=m.vy*dt;
    m.distance+=dt;
    for(const pulse of m.pulses)pulse.age+=dt;
    m.pulses=m.pulses.filter(p=>p.age<p.duration);
    for(const p of m.gates){
     p.x-=105*dt;
     if(!p.passed&&p.x+42<61){p.passed=true;score++;beep(680)}
    }
    if(m.gates.at(-1).x<165)m.gates.push({x:340,gap:95+Math.random()*145,type:nextImpulsoType(m)});
    m.gates=m.gates.filter(p=>p.x>-50);
    const hit=m.y+4<0||m.y+20>337||m.gates.some(p=>
     impulsoGateParts(p.x,p.gap,p.type).some(r=>85>r.x&&60<r.x+r.w&&m.y+20>r.y&&m.y+4<r.y+r.h));
    if(hit)finish(false,'O foguete atingiu uma barreira.');
   },
   draw(){
    const m=model;
    drawImpulsoSky(m.distance);
    rect(0,337,W,23,C.mid);rect(0,337,W,3,C.dark);
    for(const p of m.gates)drawGate(p.x,p.gap,p.type,m.distance);
    for(const pulse of m.pulses)drawImpulsoPulse(pulse);
    drawImpulso(55,m.y,m.distance);
   }
  };
}
