// Desenhos em pixels usados tanto nos jogos quanto nas capas.
const ArcadePixels = (() => {
  const shapes = {
    phobos:[
      '     XXXXXX      ',
      '   XXXXXXXXXX    ',
      '  XXXXXXXXXXXXX  ',
      ' XXXXXXXXXXXXXXX ',
      ' XXXX  XXXXX  XX ',
      'XXXX    XXXXX XXX',
      'XXXX    XXXXXXXXX',
      'XXXXX  XXXXXXXXXX',
      ' XXXXXXXXXXXXXXX ',
      ' XXXXXXXXX  XXXX ',
      '  XXXXXXXX  XXX  ',
      '   XXXXXXXXXXX   ',
      '      XXXXXX     '
    ],
    deimos:['  XXXX   ',' XXXXXXX ','XXXX XXXX','XXX  XXXX','XXXXXXXX ',' XXXXXX  ','   XXX   '],
    lander: [
      '      XX      ',
      '    XXXXXX    ',
      '   XX    XX   ',
      '   XX    XX   ',
      '  XXXXXXXXXX  ',
      '  XX XXXX XX  ',
      '  XXXXXXXXXX  ',
      '   XX XX XX   ',
      '  XX XXXX XX  ',
      '  X        X  ',
      ' XXXX    XXXX '
    ],
    city: ['       XX       ','      XXXX      ','  XX  XXXX  XX  ',' XXXX XXXX XXXX ',' XXXXXXX XXXXXXX','XXXXXXXXXXXXXXXX'],
    launcher: [
      '     XXXX     ',
      '   XXXXXXXX   ',
      '  XXXX  XXXX  ',
      '  XXXX  XXXX  ',
      '   XXXXXXXX   ',
      ' XXXXXXXXXXXX ',
      'XXXXXXXXXXXXXX',
      'XX  XXXXXX  XX',
      'XXXXXXXXXXXXXX'
    ],
    cross: ['     XX     ','     XX     ','    XXXX    ','  XXX  XXX  ','XXX      XXX','XXX      XXX','  XXX  XXX  ','    XXXX    ','     XX     ','     XX     '],
    ship: ['      XX      ','     XXXX     ','     XXXX     ','    XX  XX    ','   XXX  XXX   ','  XXX    XXX  ',' XXXXX  XXXXX ','XXXXXXXXXXXXXX','XXX   XX   XXX'],
    rock: ['    XXXXX     ','  XXX   XXXX  ',' XX        XX ',' XX         X ','XX   XX     XX','X   XX       X','X          XXX','XX    XXX   XX',' XX         X ','  XXX    XXX  ','    XXXXXX    '],
    eater: ['    XXXXX   ','  XXXXXXXX  ',' XXXXXXXXXX ','XXXXXXXXXX  ','XXXXXXX     ','XXXXXX      ','XXXXX       ','XXXXXX      ','XXXXXXX     ','XXXXXXXXXX  ',' XXXXXXXXXX ','  XXXXXXXX  ','    XXXXX   '],
    eaterClosed: ['    XXXXX   ','  XXXXXXX   ',' XXXXXXXX   ','XXXXXXXXXX  ','XXXXXXXXXXX ','XXXXXXXXXXX ','XXXXXXXXXXX ','XXXXXXXXXXX ','XXXXXXXXXXX ','XXXXXXXXXX  ',' XXXXXXXX   ','  XXXXXXX   ','    XXXXX   '],
    ghost: ['    XXXX    ','  XX XXXX XX',' XX  XXXX  XX','XXXXXXXXXXXX','XX XX  XX XX','XX XX  XX XX','XXXXXXXXXXXX','XXXXXXXXXXXX','XX XX XX XX ',' X  X  X  X '],
    dot: [' XX ','XXXX','XXXX',' XX ']
  };
  const hood=[
    '    XXXX    ',
    '  XXXXXXXX  ',
    ' XXXXXXXXXX ',
    ' XXXXXXXXXX ',
    'XXXXXXXXXXXX',
    'XXXXXXXXXXXX',
    'XXXXXXXXXXXX',
    'XXXXXXXXXXXX',
    'XXXXXXXXXXXX',
    'XXXXXXXXXXXX'
  ];
  shapes.spiritA=[...hood,'XXX XXXX XXX','XX   XX   XX'];
  shapes.spiritB=[...hood,'X XXXX XXXX ','   XX   XX  '];
  function draw(ctx, name, x, y, size, color) {
    const rows = shapes[name];
    if (!rows) return;
    ctx.fillStyle = color;
    rows.forEach((row, r) => [...row].forEach((v, c) => {
      if (v === 'X') ctx.fillRect(Math.round(x+c*size), Math.round(y+r*size), size, size);
    }));
  }
  function svg(name, x, y, size) {
    let path = '';
    shapes[name].forEach((row, r) => [...row].forEach((v, c) => {
      if (v === 'X') path += `M${x+c*size} ${y+r*size}h${size}v${size}h-${size}z`;
    }));
    return `<path fill="var(--cover-ink)" d="${path}"/>`;
  }
  return {draw, svg};
})();
