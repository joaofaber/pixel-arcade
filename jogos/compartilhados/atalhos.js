// Atalhos compartilhados pelo portal e pelos jogos independentes.
const ArcadeAtalhos = (() => {
  const mensagem='pixel-arcade-atalho';
  document.addEventListener('keydown',e=>{
    if(e.key.toLowerCase()!=='b'||e.repeat||e.ctrlKey||e.altKey||e.metaKey||e.target.closest?.('select,input,textarea,[contenteditable]'))return;
    if(window.parent!==window)window.parent.postMessage({type:'pixel-library'},'*');
    else if(document.querySelector('#game:not([hidden])'))document.getElementById('back').click();
  });
  function tecla(e) {
    if(e.ctrlKey||e.metaKey||e.altKey)return null;
    if(e.target?.closest?.('input,select,textarea,[contenteditable="true"]'))return null;
    if(e.code==='KeyR'||e.key?.toLowerCase()==='r')return 'reiniciar';
    if(e.code==='KeyP'||e.key?.toLowerCase()==='p')return 'pausar';
    if(!e.shiftKey&&(e.code==='Space'||e.key===' '))return 'espaco';
    return null;
  }
  function instalar(acoes) {
    document.addEventListener('keydown',e=>{
      const atalho=tecla(e);if(!atalho||!acoes[atalho])return;
      if(atalho==='espaco'&&e.target?.matches?.('.pause-control'))return;
      e.preventDefault();e.stopImmediatePropagation();
      if(!e.repeat)acoes[atalho]?.(e);
    },true);
    window.addEventListener('message',e=>{
      if(e.source!==window.parent||e.data?.type!==mensagem)return;
      if(e.data.atalho==='reiniciar'&&e.data.pressionado)acoes.reiniciar?.();
      if(e.data.atalho==='pausar'&&e.data.pressionado)acoes.pausar?.();
      if(e.data.atalho==='espaco') {
        if(e.data.pressionado)acoes.espaco?.({target:document.body});
        else window.dispatchEvent(new KeyboardEvent('keyup',{key:' ',code:'Space',bubbles:true}));
      }
    });
    const aviso=document.createElement('p');aviso.className='shortcut-help';
    aviso.textContent=acoes.aviso||'R reinicia · Espaço inicia ou executa a ação';
    document.querySelector('.phone main')?.append(aviso);
  }
  function encaminhar(obterJanela) {
    let espacoEnviado=false;
    function soltarEspaco(focar) {
      if(!espacoEnviado)return;
      espacoEnviado=false;
      const destino=obterJanela();
      destino?.postMessage({type:mensagem,atalho:'espaco',pressionado:false},'*');
      if(focar)destino?.focus();
    }
    document.addEventListener('keydown',e=>{
      const destino=obterJanela();
      if(!destino||!(e.target===document.body||e.target===document.documentElement))return;
      const atalho=tecla(e);if(!atalho)return;
      e.preventDefault();if(e.repeat)return;
      if(atalho==='espaco')espacoEnviado=true;
      destino.postMessage({type:mensagem,atalho,pressionado:true},'*');
      if(atalho==='reiniciar'||atalho==='pausar')destino.focus();
    },true);
    document.addEventListener('keyup',e=>{
      if(!espacoEnviado||!(e.code==='Space'||e.key===' '))return;
      soltarEspaco(true);
    },true);
    window.addEventListener('blur',()=>soltarEspaco(false));
  }
  return {instalar,encaminhar};
})();
