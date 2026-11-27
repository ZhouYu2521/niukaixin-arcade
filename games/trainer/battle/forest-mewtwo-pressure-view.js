import '../atlas/mewtwo-pressure-motion.js';
import {moveAnchors} from './kanto/choreography.js?v=move-category-1';
// These are the same 26-frame pixelfx exports and original pivots used in the atlas.
const clamp=q=>Math.max(0,Math.min(1,q));
function sprite(parent,key){
 const el=document.createElement('i');
 el.dataset.pressureFx=key;
 Object.assign(el.style,{position:'absolute',left:'0',top:'0',width:'176px',height:'92px',pointerEvents:'none',zIndex:'650',imageRendering:'pixelated',transformOrigin:'39px 46px',backgroundImage:'url("../atlas/move-art/mewtwo-'+key+'.png")',backgroundRepeat:'no-repeat'});
 parent.append(el);
 return {el,draw(q,x,y,sx=1,sy=sx,rotation=0){
   el.hidden=q<0||q>1;
   if(el.hidden)return;
   const frame=Math.round(clamp(q)*25);
   el.style.backgroundPosition=(-frame%4*176)+'px '+(-Math.floor(frame/4)*92)+'px';
   el.style.transform='translate('+Math.round(x-39)+'px,'+Math.round(y-46)+'px) rotate('+rotation+'rad) scale('+sx*2.5+','+sy*2.5+')';
 }};
}
export function advancePressureView(owner,clock){
 const target=owner.hp>0&&owner.pressureTarget?.hp>0?owner.pressureTarget:null;
 if(owner.pressureMarker?.target!==target){
   owner.pressureMarker?.fx.el.remove();
   delete owner.pressureMarker;
   if(target?.view)owner.pressureMarker={target,fx:sprite(target.view.el,'lock')};
 }
 owner.pressureMarker?.fx.draw((clock%10)/10,56,77,.78);
}
export function cooldownFilm(target){
 const fx=sprite(target.view.el,'cooldown');
 return {draw:q=>fx.draw(q,56,109,.83),remove:()=>fx.el.remove()};
}
export function pressureStage(hit){
 const {actor,target}=hit,skill=hit.move.slot==='skill',root=actor.view.el.parentElement,sprites=new Map();
 function put(key,name,q,x,y,sx,sy,angle){
   if(!sprites.has(key))sprites.set(key,sprite(root,name));
   sprites.get(key).draw(q,x*2.5,y*2.5,sx,sy,angle);
 }
 return {draw(p){
   for(const fx of sprites.values())fx.el.hidden=true;
   const source=actor.view,aim=target.view,face=source.facing;
   const geo=moveAnchors[actor.form??actor.id]?.[1],cel=geo?.[Number(source.pic.dataset.frame)]??geo?.[0];
   const hand=[(source.el.offsetLeft+56)/2.5+face*(cel?.[8]??7),(source.el.offsetTop+111)/2.5+(cel?.[9]??-15)-(geo?.[0]?.[3]??0)];
   const body=[(aim.el.offsetLeft+56)/2.5,(aim.el.offsetTop+77)/2.5];
   if(skill){
     const allowed=target.hp>0?3:hit.areaHits?.length??0;
     globalThis.mewtwoPressureMotion.blades(p,hand,body,face,[.37,.57,.77],allowed,put);
   }else globalThis.mewtwoPressureMotion.basic(p,hand,body,hit.pressureCompression,.62,put);
 },remove(){for(const fx of sprites.values())fx.el.remove();}};
}
