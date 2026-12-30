// Ferramentas de desenho compartilhadas pelos três jogos.
window.extraGames = {};
function makeArcadeVisual(ctx) {
  const style = getComputedStyle(document.documentElement);
  const light = style.getPropertyValue('--game-light').trim();
  const mid = style.getPropertyValue('--game-mid').trim();
  const dark = style.getPropertyValue('--game-dark').trim();
  function rect(x, y, w, h, color = dark) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }
  // Bresenham mantém as linhas alinhadas à grade de pixels.
  function line(x, y, x2, y2, color = dark, size = 2) {
    x = Math.round(x / size); y = Math.round(y / size);
    x2 = Math.round(x2 / size); y2 = Math.round(y2 / size);
    const dx = Math.abs(x2 - x), dy = -Math.abs(y2 - y);
    const sx = x < x2 ? 1 : -1, sy = y < y2 ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      rect(x * size, y * size, size, size, color);
      if (x === x2 && y === y2) break;
      const e = 2 * err;
      if (e >= dy) { err += dy; x += sx; }
      if (e <= dx) { err += dx; y += sy; }
    }
  }
  function text(value, x, y, size = 12, color = dark) {
    ctx.fillStyle = color;
    ctx.font = `bold ${size}px Consolas, monospace`;
    ctx.textAlign = 'center';
    ctx.fillText(value, x, y);
  }
  function sprite(name, x, y, size, color = dark) {
    ArcadePixels.draw(ctx, name, x, y, size, color);
  }
  return {rect, line, text, sprite, light, mid, dark};
}
