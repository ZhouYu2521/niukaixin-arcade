import {artLayer,artFrame,phaseSprite} from './forest-art-layer.js';
import {moveAnchors} from './kanto/choreography.js?v=move-category-1';

// Stagger the vanguard pulse across the party on the combat clock.
const smooth=value=>{
 const p=Math.min(1,Math.max(0,value));
 return p*p*(3-2*p);
};
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
export function beginDrumFeedback(team){
 for(const [index,unit] of team.entries()){
   if(unit.hp<=0)continue;
   const order=index+1;
   unit.drumFx={age:-(order*.61803398875%1)*.06};
 }
}
export function advanceDrumFeedback(team,delta){
 for(const unit of team){
   const fx=unit.drumFx;
   if(!fx)continue;
   fx.age+=delta/1000;
   if(unit.hp<=0||fx.age>=1.15){
     fx.element?.remove();delete unit.drumFx;continue;
   }
   if(fx.age<0||!unit.view)continue;
   const {el,pic}=unit.view;
   if(fx.element?.parentElement!==el){
     fx.element=artLayer(el,'vanguard-drum');
   }
   const element=fx.element;
   const bounds=moveAnchors[unit.form??unit.id][1][0];
   element.style.bottom=(bounds[3]-bounds[1])*1.25+'px';
   element.style.left=(16+(bounds[0]+bounds[2])*1.25*unit.view.facing)+'px';
   element.style.translate=pic.parentElement.style.translate;
   const t=fx.age,progress=t/1.15,alpha=smooth(t/.16)*(1-smooth((t-.32)/.83));
   artFrame(element,player=>{
     phaseSprite(player,'56-defy',40,36,reduced.matches ? .35 : progress,2,{opacity:alpha});
   });
 }
}
