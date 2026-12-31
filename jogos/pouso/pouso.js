// Pouso: o terreno desenhado também define o limite de contato da nave.
extraGames.pouso=function(api){
  const {rect,text,sprite,dark,mid,light}=api.visual;
  const sky=CampoEstelar.criar(320,320);
  const turn=2*Math.PI;
  let flipPoints,horizontalLimit;
  // Gravidade em m/s². A escala preserva a descida original na Lua.
  const worlds={
    lua:{g:1.62,wind:0,motor:58,verticalLimit:24},
    marte:{g:3.71,wind:19,motor:98,verticalLimit:27},
    terra:{g:9.80,wind:10,motor:194,verticalLimit:30}
  };
  let world,windMode,windStrength,windBonus,wind,drift,planes;
  // Se o vento for aleatório, sorteia a intensidade da fase. Isso altera a tolerância horizontal e o bônus.
  function selectWind(){
    windStrength=windMode===-1?[0,10,19][Math.floor(Math.random()*3)]:windMode;
    horizontalLimit=windStrength===19?24:windStrength===10?18:12;
    windBonus=windStrength===19?50:windStrength===10?25:0;
  }
  let level,pads,ground,ship,fuel,time,thrust,pause,result,won;
  function prepare(){
    // Cada fase define duas plataformas com larguras, posições e valores diferentes.
    const targets=[160,96,238,68,204,124,252];
    const x=targets[(level-1)%targets.length];
    const minimumHalf=11;
    const half=level>=7?minimumHalf:28-level*2;
    pads=[
      {x,half,y:304-(level%3)*8,points:level*(half===minimumHalf?200:100)},
      {x:x>=160?50:270,half:minimumHalf,y:304-((level+1)%3)*8,points:level*200}
    ];
    // A altura de cada coluna do solo serve tanto para desenhar quanto para testar o contato.
    ground=Array.from({length:160},(_,i)=>{
      const pad=pads.find(p=>Math.abs(i*2-p.x)<p.half+32);
      const d=pad?Math.abs(i*2-pad.x)-pad.half:32;
      if(d<=0)return pad.y;
      let ridge=268+29*Math.sin(i*.11+level)+14*Math.cos(i*.29)+6*Math.sin(i*.83);
      if(world===worlds.marte)ridge=266+24*Math.sin(i*.09+level)+8*Math.cos(i*.23);
      if(world===worlds.terra)ridge=280+14*Math.sin(i*.14+level);
      return 2*Math.round((pad?pad.y+(ridge-pad.y)*d/32:ridge)/2);
    });
    ship={x:160,y:71,vx:0,vy:5,angle:0,spin:0,rotation:0,flipBonus:0,flash:null};
    fuel=100;time=0;pause=0;result='';won=false;thrust=false;
    wind=windAt(0);drift=0;
    planes=world===worlds.terra?[{x:30,y:126,v:48},{x:302,y:200,v:-55}]:[];
  }
  function windAt(t){
    return windStrength*(.75*Math.sin(t*1.25+level)+.25*Math.sin(t*3.1));
  }
  function init(name='lua',strength=worlds[name].wind){
    flipPoints={lua:50,marte:100,terra:200}[name];
    world=worlds[name];windMode=name==='lua'?0:strength;
    selectWind();
    level=1;api.setLives(3,'lander');prepare();
  }
  // Um pouso exige que a nave esteja sobre a plataforma e respeite os limites de ângulo, deriva e queda.
  function contact(aircraft=false){
    const s=ship;
    const pad=pads.find(p=>Math.abs(s.x-p.x)+6<=p.half);
    thrust=false;pause=1.6;
    if(aircraft==='edge')result='COLISÃO NA BORDA';
    else if(aircraft)result='COLISÃO COM AVIÃO';
    else if(!pad)result='FORA DA BASE';
    else if(Math.abs(s.angle)>.16)result='NIVELE A NAVE';
    else if(Math.abs(s.vx)>horizontalLimit)result='REDUZA A DERIVA';
    else if(s.vy>world.verticalLimit)result='DESCIDA RÁPIDA';
    else{
      won=true;pause=0;s.y=pad.y-6;s.angle=0;s.flash=null;
      const landingPoints=pad.points+Math.floor(fuel);
      api.points(landingPoints+s.flipBonus+windBonus);api.beep(800,.16);
      result='POUSO SUAVE  +'+landingPoints;
      api.waitForRetry(true);
      return;
    }
    api.beep(100,.22);
  }
  function step(dt,keys){
    if(result&&pause===0)return;
    time+=dt;
    if(pause>0){
      pause-=dt;
      if(pause<=0){
        pause=0;
        if(api.hurt())api.waitForRetry(true);
      }
      return;
    }
    const s=ship;
    const tilt=Number(keys.has('right'))-Number(keys.has('left'));
    // Aceleração angular e frenagem gradual sem nivelamento automático.
    const target=tilt*3.2,change=(tilt?7:11)*dt;
    s.spin+=Math.max(-change,Math.min(change,target-s.spin));
    const rotation=s.spin*dt;
    s.angle+=rotation;
    // Ao inverter o giro, uma nova manobra começa do zero.
    if(rotation*s.rotation<0)s.rotation=0;
    s.rotation+=rotation;
    if(Math.abs(s.rotation)>=turn-1e-9){
      s.flipBonus+=flipPoints;
      s.flash={x:s.x,y:s.y,start:time};
      s.rotation=Math.sign(rotation)*Math.max(0,Math.abs(s.rotation)-turn);
      api.beep(960,.09);
    }
    if(s.angle>Math.PI)s.angle-=2*Math.PI;
    if(s.angle<-Math.PI)s.angle+=2*Math.PI;
    thrust=fuel>0&&(keys.has('up')||keys.has('fire'));
    // O combustível disponível limita por quanto tempo o propulsor pode agir no quadro.
    const burn=thrust?Math.min(dt,fuel/10):0;
    fuel=Math.max(0,fuel-burn*10);
    wind=windAt(time);drift+=wind*dt*4;
    s.vx=(s.vx+Math.sin(s.angle)*world.motor*burn+wind*dt)*Math.exp(-.38*dt);
    s.vy+=(19/1.62)*world.g*dt-Math.cos(s.angle)*world.motor*burn;
    // Limite de queda na atmosfera terrestre para permitir frear após um giro.
    if(world===worlds.terra)s.vy=Math.min(92,s.vy);
    s.x+=s.vx*dt;s.y+=s.vy*dt;
    if(s.x<=8||s.x>=312||s.y<=59){contact('edge');return}
    for(const plane of planes){
      plane.x+=plane.v*dt;
      if(plane.x>336)plane.x=-16;
      if(plane.x< -16)plane.x=336;
      const dx=Math.abs(plane.x-s.x),dy=Math.abs(plane.y-s.y);
      if((dx<17&&dy<7)||(dx<9&&dy<11)){contact(true);return}
    }
    // A cabine, as laterais e os pés giram junto com o módulo.
    const cos=Math.cos(s.angle),sin=Math.sin(s.angle);
    for(const [dx,dy] of hull){
      const x=s.x+dx*cos-dy*sin;
      const y=s.y+dx*sin+dy*cos;
      if(y>=ground[Math.floor(x/2)]){contact();break}
    }
  }
  const hull=[[-1,-5],[1,-5],[-4,-3],[4,-3],[-5,-1],[5,-1],[-5,2],[5,2]];
  for(let x=-5.5;x<=5.5;x++)hull.push([x,6]);
  function landscape(){
    rect(0,0,320,360,dark);
    if(world===worlds.lua){
      sky(rect,mid,0);
      drawEarth();
    }
    else drawAtmosphere();
    for(let i=0;i<160;i++){
      const x=i*2,y=ground[i];
      let far=220+4*Math.round(5*Math.cos(i*.13)+2*Math.sin(i*.34)+Math.cos(i*.7));
      if(world===worlds.marte)far=216+4*Math.round(9*Math.max(-.7,Math.cos(i*.09)))+2*Math.floor(i%7/4);
      if(world!==worlds.terra&&far<y){
        api.ctx.globalAlpha=.42;rect(x,far,2,y-far,mid);api.ctx.globalAlpha=1;
      }
      rect(x,y-6,2,366-y,dark);
      rect(x,y,2,360-y,mid);rect(x,y,2,2,light);
      for(let j=0;j<3;j++){
        const depth=8+(i*43+j*27+i*i)%81;
        if(i%3===j)rect(x,y+depth,3,2,dark);
      }
    }
    for(const pad of pads)drawPad(pad);
    rect(117,336,86,18,dark);
    text('FASE '+level,160,349,11,light);
  }
  function drawPad(pad){
    for(const side of [-1,1]){
      const x=pad.x+side*pad.half;
      rect(x-1,pad.y-13,2,13,light);
      rect(x-3,pad.y-16,6,5,Math.floor(time*3)%2?mid:light);
    }
    rect(pad.x-pad.half,pad.y,pad.half*2,8,dark);
    rect(pad.x-pad.half,pad.y,pad.half*2,3,light);
    for(let x=pad.x-pad.half+2;x<pad.x+pad.half-4;x+=8)rect(x,pad.y+4,4,2,mid);
    const label=pad.points+' PTS',width=label.length*7+6;
    rect(pad.x-width/2,pad.y+10,width,15,mid);
    text(label,pad.x,pad.y+21,11,dark);
  }
  function drawEarth(){
    // As Américas em silhueta sobre o oceano, com nuvens em faixas.
    for(let y=-16;y<=16;y++){
      const w=Math.floor(Math.sqrt(272-y*y));
      rect(260-2*w,94+2*y,4*w+2,2,mid);
      rect(260-2*w,94+2*y,y<5?4:2,2,light);
    }
    const bands=(y,rows,color)=>rows.forEach(([x,w],i)=>rect(260+x*2,94+(y+i)*2,w*2,2,color));
    bands(-12,[[-8,7],[-10,12],[-11,14],[-9,10],[-10,13],[-10,11],[-9,9],[-9,7],[-8,6],[-7,3],[-6,3],[-4,2]],dark);
    bands(-14,[[1,6],[0,8],[2,5],[3,3],[3,1]],dark);
    bands(0,[[-3,5],[-4,8],[-5,11],[-5,13],[-4,11],[-3,9],[-2,8],[-2,6],[-2,5],[-2,4],[-2,3],[-2,2],[-2,2],[-1,2]],dark);
    bands(-7,[[12,2],[10,5],[11,5],[13,3],[12,4],[11,5],[10,6],[11,5],[13,3],[14,2]],dark);
    bands(-16,[[-4,9],[-6,10],[-7,5]],light);
    bands(-9,[[-5,6],[-7,4]],light);
    bands(-5,[[5,6],[2,6]],light);
    bands(-1,[[-13,5],[-11,5]],light);
    bands(4,[[4,8],[2,5]],light);
    bands(8,[[-11,6],[-9,3]],light);
    bands(14,[[-4,9],[-6,12],[-4,9]],light);
  }
  function drawCity(){
    const ctx=api.ctx;
    ctx.save();
    ctx.globalAlpha=.28;
    for(let i=0;i<24;i++){
      const y=207+(i*31%47);
      rect(i*14,y,13,310-y,mid);
      if(i%4===0)rect(i*14+5,y-9,2,9,mid);
    }
    for(let i=0;i<16;i++){
      const x=i*20,y=220+(i*23%39);
      ctx.globalAlpha=1;rect(x,y,18,310-y,dark);
      ctx.globalAlpha=.56;rect(x,y,18,310-y,mid);
      if(i%3===0){
        rect(x+3,y-5,12,5,mid);rect(x+8,y-14,2,9,mid);
      }else rect(x+2,y-3,7,3,mid);
      rect(x+15,y+2,3,308-y,dark);
      for(let j=0;j<3;j++)for(let k=0;k<12;k++){
        const lit=(i*13+j*7+k*k+3*j*k)%11<4;
        ctx.globalAlpha=lit ? .64 : .42;
        rect(x+2+j*5,y+4+k*6,3,3,lit?light:dark);
      }
    }
    ctx.restore();
  }
  function drawCloud(x,y,i){
    const ctx=api.ctx;
    ctx.save();ctx.translate(Math.round(x),y);
    if(i%2){ctx.translate(44,0);ctx.scale(-1,1)}
    ctx.globalAlpha=.65;
    rect(0,0,44,4,mid);rect(4,-4,35,4,mid);
    rect(9,-8,23,4,mid);rect(13,-12,12,4,mid);
    rect(31,-6,5,2,mid);rect(7,6,16,2,mid);
    ctx.globalAlpha=.48;
    rect(13,-12,12,2,light);rect(9,-8,6,2,light);
    rect(4,-4,7,2,light);rect(27,-8,5,2,light);
    ctx.restore();
  }
  function drawAtmosphere(){
    const mars=world===worlds.marte;
    if(mars){
      sky(rect,mid,0);
      // Espirais de poeira ao longe.
      for(let i=0;i<10;i++){
        const w=3+Math.round(16*(1-i/10)**2);
        const x=213+Math.sin(time*2+i*.55)*4;
        rect(x-w,151+i*5,2*w,3,mid);
      }
      sprite('phobos',236,77,2,mid);
      sprite('deimos',57,115,2,mid);
      rect(244,79,12,2,light);rect(240,81,6,2,light);
      rect(238,83,4,4,light);rect(246,95,6,2,light);
      rect(61,115,8,2,light);rect(59,117,4,2,light);
    }else{
      sky(rect,mid,0);
      for(let i=-10;i<=10;i++){
      const w=Math.round(Math.sqrt(110-i*i));
        rect(246-w*2,86+i*2,w*4,2,light);
        rect(246+w,86+i*2,w,2,mid);
      }
      for(const [x,y,w] of [[234,78,6],[242,92,8],[248,74,4],[232,88,3],[251,86,4]]){
        rect(x,y,w,w-2,mid);rect(x+1,y-1,w-2,w,mid);
      }
    }
    for(let i=0;i<(mars?(windStrength?36:0):6);i++){
      const x=((i*97+drift*(.45+i%3*.25))%400+400)%400-50;
      const y=65+i*43%150;
      if(mars){
        rect(x,y,3+i%11,1,mid);rect(x+16,y-2,2,1,mid);
      }else{
        drawCloud(x,[84,103,157,178,83,150][i],i);
      }
    }
    if(!mars)drawCity();
    for(const p of planes){
      api.ctx.save();api.ctx.translate(Math.round(p.x),p.y);api.ctx.scale(Math.sign(p.v),1);
      rect(-12,-7,3,6,light);rect(-9,-5,2,4,light);
      rect(-5,-7,3,2,mid);rect(-3,-5,4,2,mid);
      rect(-12,-2,23,4,light);rect(-8,-3,17,1,light);
      rect(11,-1,2,2,light);rect(-8,2,17,1,mid);
      rect(7,-2,3,2,dark);
      for(let j=-6;j<=4;j+=3)rect(j,-1,2,1,dark);
      rect(-1,1,5,2,light);rect(-3,3,5,2,light);rect(-5,5,4,2,light);
      rect(-5,7,3,1,mid);rect(-11,-6,2,2,mid);
      api.ctx.restore();
    }
  }
  function draw(){
    landscape();
    const s=ship;
    if(!result||won){
      api.ctx.save();api.ctx.translate(Math.round(s.x),Math.round(s.y));api.ctx.rotate(s.angle);
      if(thrust){
        rect(-2,4,4,3,mid);rect(-1,5,2,4+Math.floor(time*25)%3,light);
      }
      sprite('lander',-7,-5,1,light);
      rect(-2,-3,4,2,mid);api.ctx.restore();
    }else{
      const t=1.6-pause;
      for(let i=0;i<18;i++){
        const speed=28+i%5*12;
        const y=s.y-Math.abs(Math.sin(i*2))*speed*t+64*t*t;
        if(y<s.y+10)rect(s.x+Math.cos(i*2)*speed*t,y,3,3,i%2?light:mid);
      }
    }
    rect(0,0,320,36,dark);rect(0,34,320,1,mid);
    text('GRAV. '+world.g.toFixed(2).replace('.',',')+' m/s²',75,48,11,light);
    const windLabel=windStrength===19?'VENTO FORTE':'VENTO LEVE';
    text(windStrength?windLabel+(wind<0?' ← ':' → ')+Math.round(100*Math.abs(wind)/19)+'%':'SEM VENTO',240,48,11,light);
    text('COMB '+Math.ceil(fuel)+'%',46,15,11,light);
    rect(10,21,72,5,mid);rect(10,21,fuel*.72,5,light);
    text('ALT '+Math.max(0,Math.round(ground[Math.floor(s.x/2)]-s.y-6)),128,21,11,light);
    text('V '+Math.ceil(Math.abs(s.vy))+(s.vy<0?' ↑':' ↓'),203,21,11,light);
    text('H '+Math.ceil(Math.abs(s.vx))+(Math.abs(s.vx)<.1?'':s.vx<0?' ←':' →'),279,21,11,light);
    if(s.flash&&time-s.flash.start<.8){
      const {x,y,start}=s.flash,t=time-start;
      if(t<.42)for(let i=0;i<12;i++){
        const a=i*Math.PI/6,r=10+t*(i%2?36:54);
        const py=y+r*Math.sin(a);
        if(py>52)rect(x+r*Math.cos(a),py,2,2,t<.25?light:mid);
      }
      const cx=Math.max(41,Math.min(279,x)),cy=y<83?y+24:y-18-10*t;
      rect(cx-38,cy-10,76,13,dark);
      text('GIRO +'+flipPoints,cx,cy,11,light);
    }
    if(result){
      const bonuses=[];
      if(won&&s.flipBonus)bonuses.push('BÔNUS POR GIRO  +'+s.flipBonus);
      if(won&&windBonus)bonuses.push(windLabel+'  +'+windBonus);
      const height=30+18*bonuses.length;
      rect(67,147,186,height,mid);rect(69,149,182,height-4,dark);
      text(result,160,166,13,light);
      bonuses.forEach((label,i)=>text(label,160,184+i*18,11,light));
    }
  }
  function press(key){
    if(key==='fire'&&result&&pause===0){
      if(won){level++;selectWind()}
      prepare();
      api.waitForRetry(false);
    }
  }
  return {init,step,draw,press};
};

extraGames['pouso'].config={
  name:"Pouso Celeste",
  help:"← → ou A/D inclinam. Use a direção oposta para nivelar. Segure Espaço, ↑ ou W para frear. Limite vertical na Lua, Marte e Terra de 24, 27 e 30. Limite horizontal sem vento, leve ou forte de 12, 18 ou 24. Giro na Lua, Marte e Terra vale 50, 100 e 200 pontos ao pousar.",
  buttons:[["left","←"],["right","→"]],
  action:"PROPULSOR",
  intro:"Pouse na plataforma"
};
