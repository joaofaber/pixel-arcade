# Pixel Arcade

[Jogar Pixel Arcade online](https://joaofaber.github.io/pixel-arcade/)

Abra `index.html` no navegador. O portal usa HTML, CSS e JavaScript sem instalação ou compilação. Para publicar, mantenha `index.html`, `portal/` e `jogos/` juntos.

## Onde editar

- `portal/catalogo.js` define ordem, nomes, descrições e endereços. Preserve os identificadores para manter os links existentes.
- `portal/capas.js` desenha as capas. A chave de cada capa é o identificador do catálogo.
- `portal/biblioteca.js` cria os cartões. `portal/navegacao.js` abre o jogo e restaura a posição da biblioteca.
- `portal/portal.css` controla o visual da página inicial.
- `jogos/` tem uma pasta por jogo. Cada pasta contém sua página `index.html` e seu arquivo de jogabilidade.
- `jogos/compartilhados/` contém motor, controles, atalhos, estilos e ajuste de altura.
- `jogos/sprites/` contém desenhos e cenários. Veja [o guia dos sprites](jogos/sprites/README.md).

## Lógica dos jogos

| Jogo | Pasta em `jogos/` | Arquivo de jogabilidade |
| --- | --- | --- |
| Pouso Celeste | pouso/ | pouso.js |
| Rota Estelar | rota-estelar/ | rota-estelar.js |
| Quebra-Blocos | breakout/ | breakout.js |
| Cobrinha | cobrinha/ | cobrinha.js |
| Travessia do Sapo | frogger/ | frogger.js |
| Invasores Espaciais | invaders/ | invaders.js |
| Míssil Comando | comando/ | comando.js |
| Impulso | impulso/ | impulso.js |
| Come-come | come-come/ | come-come.js |
| Asteroides | asteroides/ | asteroides.js |
| Encaixe | tetris/ | tetris.js |
| Campo Minado | campo-minado/ | campo-minado.js |
| Empilhar | stacker/ | stacker.js |

Abra o `index.html` da pasta de um jogo para jogá-lo diretamente. Cada página carrega sua própria lógica e os recursos necessários. `jogos/compartilhados/motor.js` controla o relógio dos 13 jogos e a pausa por botão ou pela tecla **P**, exceto em Campo Minado e Empilhar. Os arquivos `motor-arcade.js` e `motor-canvas.js` conectam o motor aos respectivos painéis.

## Teste rápido

Com Node.js, execute `node testes/portal.cjs` na raiz e abra http://127.0.0.1:8195/ sem fragmento na URL. O servidor local encerra após quatro minutos. A página de teste abre cada cartão, inicia a partida, pausa com **P**, verifica que o jogo fica congelado, retoma pelo botão e reinicia. Confira o resultado de cada jogo até aparecer “Fim”. O teste não simula partidas completas.
