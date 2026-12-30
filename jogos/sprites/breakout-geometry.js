// Geometria compartilhada pela partida e pela capa do Breakout.
const BreakoutSprites = {
  paddleOutline(x, y, width=60) {
    return [[5,0],[width-5,0],[width,5],[width-5,10],[5,10],[0,5]].map(([dx,dy])=>[x+dx,y+dy]);
  },
  paddleInner(x, y, width=60) {
    return [[6,2],[width-6,2],[width-3,5],[width-6,8],[6,8],[3,5]].map(([dx,dy])=>[x+dx,y+dy]);
  },
  paddleHighlight(x, y, width=60) {
    return [x+7,y+2,width-14,2];
  },
  ballRect(x, y) {
    return [x-4,y-4,8,8];
  }
};
