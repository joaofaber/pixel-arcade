// Relógio da partida e pausa manual, usados pelos jogos em canvas e em HTML.
const ArcadeMotor = (() => {
  function criar({atualizar, limite = .1, limparEntrada = () => {}, permitirPausa = true}) {
    const painel = document.querySelector('.phone main');
    let botao;
    if (permitirPausa) {
      botao = document.createElement('button');
      botao.type = 'button';
      botao.className = 'pause-control';
      botao.setAttribute('aria-keyshortcuts', 'P');
      const area = document.createElement('div');
      area.className = 'pause-row';
      area.append(botao);
      painel.insertBefore(area, painel.querySelector('#status'));
    }

    let ativo = false, pausado = false, quadro = null, anterior = null;
    let bloqueados = [];

    function mostrarEstado() {
      if (!botao) return;
      const rotulo = pausado ? 'CONTINUAR (P)' : 'PAUSAR (P)';
      botao.disabled = !ativo;
      botao.textContent = rotulo;
      painel.classList.toggle('game-paused', pausado);
    }

    function cancelarQuadro() {
      if (quadro !== null) cancelAnimationFrame(quadro);
      quadro = anterior = null;
    }

    function agendar() {
      if (ativo && !pausado && quadro === null) quadro = requestAnimationFrame(avancar);
    }

    function avancar(agora) {
      quadro = null;
      if (!ativo || pausado) return;
      const dt = anterior === null ? 0 : Math.min((agora - anterior) / 1000, limite);
      anterior = agora;
      atualizar(dt);
      agendar();
    }

    function restaurarControles() {
      for (const elemento of bloqueados) elemento.inert = false;
      bloqueados = [];
    }

    function iniciar() {
      ativo = true;
      mostrarEstado();
      agendar();
    }

    function parar() {
      ativo = pausado = false;
      cancelarQuadro();
      restaurarControles();
      mostrarEstado();
    }

    function alternarPausa() {
      if (!permitirPausa || !ativo) return;
      pausado = !pausado;
      if (pausado) {
        cancelarQuadro();
        limparEntrada();
        bloqueados = [...painel.querySelectorAll('#screen, #board, .controls, #action')]
          .filter(elemento => !elemento.inert);
        for (const elemento of bloqueados) elemento.inert = true;
      } else {
        restaurarControles();
        agendar();
      }
      mostrarEstado();
    }

    botao?.addEventListener('click', () => {
      alternarPausa();
      botao.blur();
    });
    mostrarEstado();
    return {
      iniciar, parar, alternarPausa,
      get pausado() { return pausado; },
      zerarQuadro() { anterior = null; }
    };
  }

  return {criar};
})();
