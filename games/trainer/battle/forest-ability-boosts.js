import '../atlas/ability-boosts.js';

export function drawAbilityBoosts(unit,clock){
  const kinds=unit.hp>0?abilityBoosts.active(unit,clock):[];
  if(!kinds.length&&!unit.boostLayers)return;
  const hud=unit.view.hud;
  const layers=unit.boostLayers??=[],ms=clock*100;
  let used=0;
  abilityBoosts.frames(kinds,ms,(kind,frame,offset,rise)=>{
    let node=layers[used++];
    if(!node){
      node=document.createElement('span');node.className='ability-up';
      node.setAttribute('aria-hidden','true');layers.push(node);
    }
    if(node.parentElement!==hud)hud.append(node);
    const {file,cols}=abilityBoosts.sprite(kind);
    node.style.width='15px';node.style.height='15px';
    node.style.backgroundSize=(cols*15)+'px 45px';
    node.style.backgroundImage="url('../atlas/move-art/"+file+".png')";
    node.style.backgroundPosition=(-frame%cols*15)+'px '+(-Math.floor(frame/cols)*15)+'px';
    node.style.translate=(offset*2.5-7.5)+'px '+(-rise*2.5)+'px';
  });
  while(layers.length>used)layers.pop().remove();
  if(!used)delete unit.boostLayers;
}
