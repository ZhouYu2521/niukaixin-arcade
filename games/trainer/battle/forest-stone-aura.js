import {uiFilm} from './ui-pixel-fx.js';
import {artLayer,artFrame} from './forest-art-layer.js';
// Cabinet artwork uses its own signed-distance map. Each grade keeps the rim on the machine.
const settings={
 GalaxyStone:[0,1],EclipseStone:[51,.7],ZenithStone:[145,1.15],MasteryStone:[223,1.35],
 SanctumStone:[278,.78],ConstellationStone:[331,1],GambitStone:[86,1.3],SpecialStone:[25,.88],
 RiftStone:[65,1.42],OmenStone:[105,.75],TwinStone:[309,1.42],BreezeStone:[265,.85]
};
export function stoneAura(board,now){
 const node=artLayer(board,'stone-machine-aura');
 board.insertBefore(node,board.querySelector('#keys'));
 node.hidden=true;
 const motif=document.createElement('i');
 Object.assign(motif.style,{position:'absolute',left:'3.3%',top:'4.6%',width:'24%',height:'35%',zIndex:'1'});
 node.append(motif);
 let paintMotif;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let active,started,fade,frame,previous;
 function paint(){
   if(!active)return;
   const age=now(),level=fade===undefined?Math.min(1,(age-started)/500):Math.max(0,1-(age-fade)/400);
   if(age!==previous){
     const [hue,speed]=settings[active]??[0,1];

     const t=reduced.matches ? .45 : (age-started)/1000*speed;
     artFrame(node,p=>p.draw('cabinet-aura',-18,49,t,{scale:5,opacity:level*(node.dataset.grade==='S'?1:.83)}));
     const rim=node.querySelector('[data-fx-key="cabinet-aura"]');
     if(rim)rim.style.filter='hue-rotate('+hue+'deg)';
     paintMotif(t);motif.style.opacity=String(level*.9);
     previous=age;
   }
   if(level===0&&fade!==undefined){node.hidden=true;return}
   frame=requestAnimationFrame(paint);
 }
 return (key,leaving=false,grade)=>{
   if(key===active){if(key&&leaving)fade??=now();return}
   active=key;cancelAnimationFrame(frame);node.hidden=!key;fade=undefined;previous=undefined;
   if(!key)return;
   paintMotif=uiFilm(motif,Object.hasOwn(settings,key)?key:'shared');
   node.dataset.stone=key;node.dataset.grade=grade??'';started=now();paint();
 };
}
