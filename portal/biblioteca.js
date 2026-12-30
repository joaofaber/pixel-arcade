const cards=document.getElementById('cards');
document.getElementById('count').textContent=String(games.length).padStart(2,'0')+' JOGOS';


for(const g of games){
 const card=document.createElement('article');card.className='card';card.dataset.game=g.id;
 const cover=g.id==='invaders'?'<div class="preview invaders-cover">'+covers[g.id]+'</div>':
  '<div class="preview"><svg class="art" viewBox="0 0 128 76" aria-hidden="true" shape-rendering="crispEdges">'+covers[g.id]+'</svg></div>';
 card.innerHTML=cover+'<div class="card-body"><span class="category">'+g.category+'</span><h3>'+g.name+'</h3><p class="desc">'+g.desc+'</p><a class="play" href="#'+g.id+'" aria-label="Jogar '+g.name+'">▶ JOGAR</a></div>';
 cards.append(card);
}
