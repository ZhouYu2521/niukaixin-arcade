import {moveAnchors} from './kanto/choreography.js?v=move-category-1';
import {artLayer,artFrame} from './forest-art-layer.js';

// Two crops of the same held frame keep its original silhouette throughout petrification.
export function holdStatue(unit){
 const {pic}=unit.view,stage=pic.parentElement;
 const id=unit.form??unit.id,[size,geometry]=moveAnchors[id],frame=Number(pic.dataset.frame)||0;
 const base=pic.cloneNode(false);
 base.removeAttribute('id');base.className='oath-statue';
 base.style.backgroundImage=pic.style.backgroundImage||getComputedStyle(pic).backgroundImage;
 base.style.backgroundSize=pic.style.backgroundSize||getComputedStyle(pic).backgroundSize;
 base.style.backgroundPosition=pic.style.backgroundPosition||getComputedStyle(pic).backgroundPosition;
 const stone=base.cloneNode(false);
 stone.style.filter='grayscale(1) sepia(.22) brightness(.85) contrast(.9)';
 stage.append(base,stone);stage.classList.add('petrified');
 const glints=artLayer(stage,'oath-stone-grains',{inset:'0',overflow:'hidden'});
 const [,top,,bottom]=geometry[frame];
 return {draw(progress){
   const front=bottom+(top-bottom)*progress;
   stone.style.clipPath=progress>=1?'none':progress<=0?'inset(100% 0 0)':'inset('+((.5+front/size)*100)+'% 0 0)';
   artFrame(glints,p=>{
     if(progress>0&&progress<1)p.draw('95-chip',pic.offsetLeft+pic.offsetWidth/2,pic.offsetTop+pic.offsetHeight*(.5+front/size),progress*.33,{scale:1.3});
   });
 },release(){base.remove();stone.remove();glints.remove();stage.classList.remove('petrified')}};
}
