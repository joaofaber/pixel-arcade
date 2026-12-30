// As mesmas três camadas de estrelas usadas em Invasores Espaciais.
const CampoEstelar = (() => {
  function criar(largura, altura) {
    const camadas = [
      {quantidade:24,tamanho:1,velocidade:7},
      {quantidade:10,tamanho:1,velocidade:17},
      {quantidade:4,tamanho:2,velocidade:30}
    ].map((camada, profundidade) => {
      let semente=127+profundidade*631;
      function aleatorio(){semente=(semente*16807)%2147483647;return (semente-1)/2147483646;}
      return {...camada,estrelas:Array.from({length:camada.quantidade},()=>({
        x:Math.floor(aleatorio()*largura),y:Math.floor(aleatorio()*altura)
      }))};
    });
    return function desenhar(retangulo,cor,tempo) {
      for(const camada of camadas)for(const estrela of camada.estrelas) {
        const y=Math.floor((estrela.y+tempo*camada.velocidade)%(altura+8))-4;
        retangulo(estrela.x,y,camada.tamanho,camada.tamanho,cor);
      }
    };
  }
  return {criar};
})();
