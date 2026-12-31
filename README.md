# Pixel Arcade

[Jogar Pixel Arcade online](https://joaofaber.github.io/pixel-arcade/)

Abra `index.html` no navegador. O portal usa HTML, CSS e JavaScript sem instalação ou compilação. Para publicar, mantenha `index.html`, `portal/` e `jogos/` juntos.

## Onde editar

- `portal/catalogo.js` define ordem, nomes, descrições e endereços. Preserve os identificadores para manter os links existentes.
- `portal/capas.js` desenha as capas. A chave de cada capa é o identificador do catálogo.
- `portal/biblioteca.js` cria os cartões. `portal/navegacao.js` abre o jogo e restaura a posição da biblioteca.
- `portal/portal.css` controla o visual da página inicial.
- `jogos/` mantém as páginas de entrada e os recursos compartilhados de interface, paleta, controles, atalhos e ajuste de altura.
- `jogos/sprites/` contém desenhos e cenários. Veja [o guia dos sprites](jogos/sprites/README.md).

## Lógica dos jogos

| Pasta em jogos/ | Arquivos de jogabilidade |
| --- | --- |
| arcade | breakout.js, invaders.js, frogger.js, impulso.js, tetris.js |
| novos | pouso.js, comando.js, asteroides.js, come-come.js |
| cobrinha | cobrinha.js |
| campo-minado | campo-minado.js |
| stacker | stacker.js |

Em `arcade/`, o motor prepara a tela e o ciclo da partida. Os controles conectam as entradas. Cada jogo registra sua lógica somente quando selecionado. O arquivo `inicio.js` roda por último. Em `novos/`, o motor conecta os quatro jogos à interface e ao desenho compartilhado em `visual.js`. Mantenha a ordem dos scripts nos HTMLs para que essas dependências estejam disponíveis.

## Teste rápido

Com Node.js, execute `node testes/portal.cjs` na raiz e abra http://127.0.0.1:8195/ sem fragmento na URL. O servidor local encerra após quatro minutos. A página de teste abre cada cartão, aciona o botão principal ou a primeira casa do Campo Minado e reinicia. Confira os textos dos botões até aparecer “Fim”. O Campo Minado não tem botão de início e pode aparecer sem texto. O teste não simula partidas completas.
