import '../atlas/poison-visual.js';
import {moveAnchors} from './kanto/choreography.js?v=move-category-1';

export function drawForestPoison(unit,clock){
  const now=clock*100;
  const active=unit.hp>0&&(unit.needlePoison||unit.condition==='poison'||unit.mushroomDots?.some(dot=>dot.kind==='poison'&&dot.ticks.length));
  if(!active&&!unit.poisonLayers&&!(now-unit.poisonTickAt<240))return;
  if(unit.poisonActive&&!active)unit.poisonClearedAt=now;
  unit.poisonActive=!!active;
  const layers=unit.poisonLayers??={},pic=unit.view.pic;
  const geometry=moveAnchors[pic.dataset.species]?.[1];
  const pose=geometry?.[Number(pic.dataset.frame)]??geometry?.[0];
  const visible=new Set();
  if(unit.hp>0)poisonVisual.frames(now,active?Infinity:-Infinity,unit.poisonTickAt,unit.poisonClearedAt,(kind,frame,alpha,rise)=>{
    visible.add(kind);
    let layer=layers[kind];
    if(!layer){
      layer=document.createElement('span');layer.className='poison-vapor '+kind;
      layer.setAttribute('aria-hidden','true');pic.append(layer);layers[kind]=layer;
    }
    layer.style.opacity=alpha;
    layer.style.translate=((pose?.[4]??0)*2.5-60)+'px '+(((pose?.[5]??0)-rise)*2.5-75)+'px';
    layer.style.backgroundPosition=(-frame%6*48)+'px '+(-Math.floor(frame/6)*48)+'px';
  });
  for(const kind of Object.keys(layers))if(!visible.has(kind)){layers[kind].remove();delete layers[kind];}
  if(!Object.keys(layers).length)delete unit.poisonLayers;
}
