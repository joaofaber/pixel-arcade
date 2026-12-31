const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const types = {js:'text/javascript', html:'text/html', css:'text/css'};
const server = http.createServer((req,res) => {
  const file = req.url.split('?')[0].slice(1) || 'index.html';
  if (!/^(index\.html|(?:portal|jogos)\/[\w/-]+\.(html|js|css))$/.test(file)) {
    res.writeHead(404).end();
    return;
  }
  fs.readFile(path.join(__dirname,'..',file),'utf8',(err,body) => {
    if (err) return res.writeHead(404).end();
    res.setHeader('Content-Type',types[file.split('.').pop()]+'; charset=utf-8');
    if (file.endsWith('.html')) {
      body = body.replace('<head>',`<head><script>window.onerror=(m,f,n)=>parent.document.body.prepend('ERRO '+m+' '+f+':'+n)</script>`);
    }
    if (file === 'index.html') body += '<script>if (!location.hash) ('+testar.toString()+')().catch(e=>document.body.prepend(String(e)))</script>';
    res.end(body);
  });
});
const port = Number(process.env.PIXEL_ARCADE_TEST_PORT ?? 8195);
server.listen(port,'127.0.0.1',()=>console.log('http://127.0.0.1:'+server.address().port+'/'));
setTimeout(()=>server.close(),240000).unref();

async function testar() {
  const results = document.createElement('pre');
  document.body.prepend(results);
  const wait = ms => new Promise(resolve=>setTimeout(resolve,ms));
  const links = document.querySelectorAll('.play');
  if (links.length !== 13) throw Error('Catálogo incompleto');
  for (const link of links) {
    const loaded = new Promise(resolve=>player.addEventListener('load',resolve,{once:true}));
    link.click();
    await loaded;
    const doc = player.contentDocument;
    const id = link.hash.slice(1);
    const gamePath = '/jogos/'+id+'/';
    const scripts = [...doc.scripts].map(script=>new URL(script.src,doc.URL).pathname);
    if (new URL(doc.URL).pathname !== gamePath+'index.html' || !scripts.includes(gamePath+id+'.js')) {
      throw Error('Página ou arquivo próprio ausente em '+link.hash);
    }
    const btn = doc.querySelector('#action') || doc.querySelector('#board button');
    results.textContent += link.hash+' ';
    if (link.hash === '#breakout') {
      doc.body.dispatchEvent(new KeyboardEvent('keydown',{code:'Space',key:' ',bubbles:true}));
    } else {
      btn.click();
    }
    await wait(150);
    results.textContent += btn.textContent+' ';
    const pause = doc.querySelector('.pause-control');
    const pressP = () => doc.body.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyP',key:'p',bubbles:true}));
    if (id === 'campo-minado' || id === 'stacker') {
      if (pause) throw Error('Botão de pausa indevido em '+link.hash);
      pressP();
      if (doc.querySelector('.game-paused')) throw Error('P pausou indevidamente '+link.hash);
      doc.querySelector('#reset').click();
      results.textContent += '[sem pausa OK]\n';
      continue;
    }
    if (!pause || pause.disabled) throw Error('Pausa indisponível em '+link.hash);
    pressP();
    if (!doc.querySelector('.game-paused') || pause.textContent !== 'CONTINUAR (P)') {
      throw Error('P não pausou '+link.hash);
    }
    const snapshot = () => doc.querySelector('canvas')?.toDataURL() ?? (
      doc.querySelector('#board').innerHTML + (doc.querySelector('#timer')?.textContent ?? '')
    );
    const before = snapshot();
    await wait(1100);
    if (snapshot() !== before) throw Error('Partida mudou durante a pausa em '+link.hash);
    pause.click();
    if (doc.querySelector('.game-paused') || pause.disabled) throw Error('Botão não retomou '+link.hash);
    pressP();
    doc.querySelector('#reset').click();
    if (!pause.disabled || doc.querySelector('.game-paused')) throw Error('Reinício manteve a pausa em '+link.hash);
    results.textContent += '[pausa OK] ';
    results.textContent += btn.textContent+'\n';
  }
  results.textContent += 'Fim';
}
