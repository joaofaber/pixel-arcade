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
server.listen(8195,'127.0.0.1',()=>console.log('http://127.0.0.1:8195/'));
setTimeout(()=>server.close(),240000).unref();

async function testar() {
  const results = document.createElement('pre');
  document.body.prepend(results);
  const links = document.querySelectorAll('.play');
  if (links.length !== 13) throw Error('Catálogo incompleto');
  for (const link of links) {
    const loaded = new Promise(resolve=>player.addEventListener('load',resolve,{once:true}));
    link.click();
    await loaded;
    const doc = player.contentDocument;
    const btn = doc.querySelector('#action') || doc.querySelector('#board button');
    results.textContent += link.hash+' ';
    if (link.hash === '#breakout') {
      doc.body.dispatchEvent(new KeyboardEvent('keydown',{code:'Space',key:' ',bubbles:true}));
    } else {
      btn.click();
    }
    await new Promise(resolve=>setTimeout(resolve,250));
    results.textContent += btn.textContent+' ';
    doc.querySelector('#reset').click();
    results.textContent += btn.textContent+'\n';
  }
  results.textContent += 'Fim';
}
