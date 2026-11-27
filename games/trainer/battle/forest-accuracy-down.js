import {moveAnchors} from './kanto/choreography.js?v=move-category-1';

export function drawAccuracyDown(unit){
  if(!(unit.hp>0&&unit.accuracyStage<0)){
    unit.accuracyIndicator?.remove();
    delete unit.accuracyIndicator;
    return;
  }
  const pic=unit.view.pic;
  if(!unit.accuracyIndicator){
    const layer=document.createElement('span');
    layer.className='accuracy-down';
    layer.setAttribute('aria-hidden','true');
    unit.accuracyIndicator=layer;
  }
  const layer=unit.accuracyIndicator;
  if(layer.parentElement!==pic)pic.append(layer);
  const poses=moveAnchors[pic.dataset.species]?.[1];
  const pose=poses?.[Number(pic.dataset.frame)]??poses?.[0];
  layer.style.translate=(((pose?.[4]??0)-8)*2.5)+'px '+(((pose?.[5]??0)-5)*2.5)+'px';
}
