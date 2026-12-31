// A arte é calculada na grade de pixels do jogo. Cada camada é desenhada
// uma vez em memória e depois apenas deslocada durante o voo.
function criarCenariosRota(ctx, {rect, dark, mid, light}) {
  const width = 320, height = 192;
  const layers = new Map();
  const dither = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function grain(x, y) {
    const value = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
    return value - Math.floor(value);
  }

  function noise(x, y) {
    const i = Math.floor(x), j = Math.floor(y);
    const u = x - i, v = y - j;
    const top = grain(i,j) * (1-u) + grain(i+1,j) * u;
    const bottom = grain(i,j+1) * (1-u) + grain(i+1,j+1) * u;
    return top * (1-v) + bottom * v;
  }

  function artwork(name, w, h, paint) {
    if (layers.has(name)) return layers.get(name);
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const pen = canvas.getContext('2d');
    pen.imageSmoothingEnabled = false;
    pen.fillStyle = mid;
    paint(pen);
    layers.set(name, canvas);
    return canvas;
  }

  function layer(name, w, h, sample) {
    return artwork(name, w, h, pen => {
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          const intensity = sample(x, y);
          const threshold = dither[(y % 4) * 4 + x % 4] / 16;
          const level = Math.floor(intensity * 7 + threshold);
          if (level <= 0) continue;
          pen.globalAlpha = Math.min(1, level / 7);
          pen.fillRect(x, y, 1, 1);
        }
      }
    });
  }

  function stars(time) {
    for (let i = 0; i < 125; i++) {
      const speed = [2, 5, 12][i % 3];
      const x = Math.floor(((grain(i, 2) * width - speed * time) % width + width) % width);
      const y = 22 + Math.floor(grain(i, 5) * 169);
      ctx.globalAlpha = .38 + .24 * (i % 3);
      rect(x, y, 1, 1, mid);
      if (i % 18 === 0 && Math.sin(time * 2 + i) > .2) {
        rect(x-2, y, 5, 1, mid);
        rect(x, y-2, 1, 5, mid);
        rect(x, y, 1, 1, light);
      }
    }
    ctx.globalAlpha = 1;
  }

  // Faixas inclinadas, Grande Mancha e sombra no lado direito.
  function jupiterPixel(x, y) {
    const u = (x-51)/50, v = (y-51)/50;
    const radius = u*u + v*v;
    if (radius > 1) return 0;
    const depth = Math.sqrt(1-radius);
    const latitude = v + .13*u - .08*depth;
    const storm = ((u+.32)/.24)**2 + ((latitude-.3)/.115)**2;
    const ripple = .016*Math.sin(18*u + 7*v) + .01*Math.sin(34*u-16*v);
    const band = latitude + ripple + .07*Math.exp(-storm/2);
    const stripe = Math.floor((band+1.2)*49);
    let tone = .8;
    if (Math.abs(band) > .68) tone = .49;
    if (Math.abs(band) < .27 && Math.abs(band) > .105) tone = .35;
    if (Math.abs(band-.48)<.055 || Math.abs(band+.46)<.035) tone = .45;
    tone += .085*Math.sin(stripe*2.4) + .07*Math.sin(stripe*.72);
    if (storm < 1.55) tone = .95;
    if (storm < 1) tone = .32;
    if (storm < .46) tone = .62;
    if (storm < .17) tone = .24;
    const sun = Math.max(.12, .63*depth - .42*u - .18*v);
    return .12 + sun*tone + (radius > .96 ? .17 : 0);
  }

  function jupiter(time) {
    const x = Math.round(172 + 5*Math.cos(time*.1));
    const y = 103;
    ctx.fillStyle = dark;
    for (let dy=-50; dy<=50; dy++) {
      const dx = Math.floor(Math.sqrt(2500-dy*dy));
      ctx.fillRect(x-dx, y+dy, 2*dx+1, 1);
    }
    ctx.globalAlpha = .78;
    ctx.drawImage(layer('jupiter',103,103,jupiterPixel), x-51, y-51);
    ctx.globalAlpha = 1;
    // Io, Europa, Ganimedes e Calisto.
    const moons = [[-72,33,5],[70,-24,4],[-122,52,8],[111,-51,7]];
    moons.forEach(([offset,dy,r],i)=>{
      const moon = layer('lua'+i, 2*r+1, 2*r+1, (a,b)=>{
        const u = (a-r)/r, v = (b-r)/r;
        if (u*u + v*v > 1) return 0;
        const crater = grain(Math.floor(a/2),Math.floor(b/2)+i) < .25;
        return .62 - .36*u - .19*v - (crater ? .23 : 0);
      });
      const drift = Math.sin(time*(.25-i*.035)+i);
      ctx.drawImage(moon, x+offset-r+Math.round(6*drift), y+dy-r+Math.round(3*drift));
    });
  }

  function nebulaPixel(x, y) {
    const ridge = 119 + 36*Math.sin(x/61) - x*.12;
    const dust = noise(x/35,y/27) + .45*noise(x/13,y/12) + .2*noise(x/5,y/5);
    const distance = Math.abs(y - ridge + 54*(dust-.8));
    const glow = Math.max(0, 1-distance/65);
    const filament = Math.max(0, 1-Math.abs(distance-17)/10);
    return (glow*.36 + filament*.31)*dust;
  }

  function cloudPixel(x, y) {
    const knots = [[26,36,25,15],[51,28,29,23],[79,35,27,17],[106,40,25,10]];
    let density = 0;
    for (const [cx,cy,rx,ry] of knots) {
      density = Math.max(density, 1-((x-cx)/rx)**2-((y-cy)/ry)**2);
    }
    const vapor = noise(x/11,y/9) + .4*noise(x/4,y/4);
    return density * (1.05 + .85*(vapor-.7));
  }

  function foreground(time) {
    const pass = Math.floor(time/8);
    const x = Math.round(width - (time%8)*82);
    if (x < -136) return;
    const y = Math.round(68 + 42*Math.sin(pass*2.4) + 9*Math.cos(time*1.5));
    const cloud = layer('nuvem',136,64,cloudPixel);
    ctx.drawImage(cloud, x, y);
    ctx.globalAlpha = .5;
    ctx.drawImage(cloud, x+33, y+16, 100, 36);
    ctx.globalAlpha = 1;
  }

  const vortex = {x:165, y:105, core:20, stretch:1.18};

  // O mesmo traçado guia as faixas de poeira e as partículas que caem no centro.
  function spiralAngle(radius) {
    return 2.65*Math.log(55/radius) - .25;
  }

  function blackHolePixel(x, y) {
    const dx = (x-vortex.x)/vortex.stretch, dy = y-vortex.y;
    const radius = Math.hypot(dx,dy);
    if (radius<=vortex.core || radius>=130) return 0;
    const angle = Math.atan2(dy,dx) - spiralAngle(radius);
    const u = radius*Math.cos(angle), v = radius*Math.sin(angle);
    const gas = noise(u/23,v/18) + .55*noise(u/9,v/6) + .25*noise(u/4,v/3);
    const arm = .5 + .5*Math.cos(2*angle + .85*(gas-.9));
    const strands = .5 + .5*Math.sin(13*angle + 3*gas);
    const dust = .12 + arm*arm*(.36 + .24*strands) + .22*grain(x,y);
    const fade = Math.min(1,(radius-vortex.core)/15,(130-radius)/73);
    return fade*dust*gas;
  }

  function blackHole(time) {
    const {x,y,core,stretch} = vortex;
    ctx.fillStyle = dark;
    for (let dy=-core; dy<=core; dy++) {
      const dx = Math.round(stretch*Math.sqrt(core*core-dy*dy));
      ctx.fillRect(x-dx,y+dy,dx*2+1,1);
    }
    ctx.globalAlpha = .58;
    ctx.drawImage(layer('buraco',width,height,blackHolePixel),0,0);
    for (let i=0; i<175; i++) {
      const progress = (grain(i,8) + time*.065)%1;
      const radius = core + 90*(1-progress);
      const angle = spiralAngle(radius) + (i%2)*Math.PI + (grain(i,9)-.5)*1.45;
      ctx.globalAlpha = .58*Math.sin(Math.PI*progress);
      rect(x+stretch*radius*Math.cos(angle),y+radius*Math.sin(angle),1,1,mid);
    }
    ctx.globalAlpha = 1;
  }

  // Rochas de cenário com faces iluminadas, sombras e pequenas crateras.
  function boulder(variant) {
    return artwork('rocha'+variant, 17, 17, pen => {
      for (let y=-8; y<=8; y++) {
        for (let x=-8; x<=8; x++) {
          const radius = Math.hypot(x,y);
          const rim = 6.3 + 2*noise((x+variant*13)/4,y/4);
          if (radius>rim) continue;
          pen.fillStyle = dark;
          pen.globalAlpha = 1;
          pen.fillRect(x+8,y+8,1,1);
          if (radius>rim-1) continue;
          const crater = Math.hypot(x+3-variant*2,y+2-variant);
          const face = .43 - (x+y)*.046 + .24*noise(x/3,y/3);
          pen.fillStyle = mid;
          pen.globalAlpha = crater<2 ? .12 : Math.min(1,Math.round(face*4)/4);
          pen.fillRect(x+8,y+8,1,1);
        }
      }
    });
  }

  const stripWidth = width*2;
  function edgeStrip(phase, top, near) {
    const seed = (top ? 1 : 3) + (near ? 1 : 0);
    const stripHeight = phase===2 ? 28 : 18;
    return artwork('borda-'+phase+'-'+seed, stripWidth, stripHeight, pen => {
      if (phase===3) {
        for (let i=0; i<304; i++) {
          const x = Math.floor(grain(i,seed)*stripWidth);
          const depth = Math.floor(grain(i+370,seed)**2*stripHeight);
          const size = near && i%10===0 ? 2 : 1;
          pen.globalAlpha = .35 + .6*grain(i+730,seed);
          pen.fillRect(x,top ? depth : stripHeight-depth-size,size,size);
        }
        return;
      }

      const rocks = phase===1;
      const spacing = rocks ? 20 : 64;
      for (let x=0; x<stripWidth; x+=spacing) {
        const image = rocks ? boulder(Math.floor(grain(x,seed)*4)) : layer('nuvem',136,64,cloudPixel);
        const size = grain(x+31,seed);
        const w = Math.round(rocks ? 7+size*11 : 68+size*66);
        const h = rocks ? w : Math.round(24+size*18);
        const depth = Math.round(grain(x+73,seed)*8) + (near ? -1 : 2);
        const y = Math.round((top ? depth : stripHeight-depth)-h/2);
        const scatter = rocks ? Math.floor(grain(x+22,seed)*12)-6 : 0;
        const left = x+scatter-Math.floor(w/2);
        pen.drawImage(image,left,y,w,h);
        // Complete o outro lado da faixa quando o desenho cruza a emenda.
        if (left<0) pen.drawImage(image,left+stripWidth,y,w,h);
        if (left+w>stripWidth) pen.drawImage(image,left-stripWidth,y,w,h);
      }
    });
  }

  function edges(phase, time) {
    for (const near of [false,true]) {
      const speed = near ? 57 : 24;
      const x = -Math.floor(time*speed)%stripWidth;
      ctx.globalAlpha = near ? .78 : .41;
      for (const top of [true,false]) {
        const band = edgeStrip(phase,top,near);
        const y = top ? 21 : height-band.height;
        ctx.drawImage(band,x,y);
        if (x+stripWidth<width) ctx.drawImage(band,x+stripWidth,y);
      }
    }
    ctx.globalAlpha = 1;
  }

  function background(phase, time) {
    rect(0,0,width,height,dark);
    if (phase===2) {
      const cloud = layer('nebulosa',416,height,nebulaPixel);
      ctx.drawImage(cloud, -Math.round(48-48*Math.cos(time*.12)), 0);
    }
    stars(time);
    if (phase===1) jupiter(time);
    if (phase===3) blackHole(time);
    edges(phase,time);
  }

  return {background,foreground};
}
