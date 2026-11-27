import {enemyTurnOffset} from './forest-enemies.js?v=move-category-1';
import {moveAnchors} from './kanto/choreography.js?v=move-category-1';

const pixel=2.5;
export const echoContacts={basic:.45,skill:.62,follow:.79};
export function echoCasterFrame(skill,p){
 if(skill)return p<.12?36:p<.29?38:p<.48?40:p<.62?42:p<.72?45:p<.85?46:48;
 return p<.10?49:p<.17?51:p<.31?54:p<.45?55:p<.59?57:60;
}
const clamp=q=>Math.max(0,Math.min(1,q));

function anchor(unit,index){
 const {el,pic,facing}=unit.view,geometry=moveAnchors[unit.form??unit.id][1],g=geometry[Number(pic.dataset.frame)]??geometry[0];
 return {x:el.offsetLeft+56+(enemyTurnOffset(unit.form??unit.id,facing)+g[index]*facing)*pixel,y:el.offsetTop+111+(g[index+1]-geometry[0][3])*pixel};
}
export function echoAttackStage(hit){
 const root=hit.actor.view.el.parentElement,parts=new Map();
 function draw(key,t,point,sx=1,sy=sx,angle=0){
   let el=parts.get(key);
   if(t<0||t>1){if(el)el.hidden=true;return;}
   if(!el){el=document.createElement('i');el.dataset.sampleMove=key;el.setAttribute('aria-hidden','true');
     Object.assign(el.style,{position:'absolute',zIndex:'650',pointerEvents:'none',width:'176px',height:'92px',imageRendering:'pixelated',
       transformOrigin:'39px 46px',backgroundImage:'url("../atlas/move-art/mewtwo-b-'+key+'.png")',backgroundRepeat:'no-repeat'});
     root.append(el);parts.set(key,el);}
   const f=Math.round(t*25);el.hidden=false;
   el.style.backgroundPosition=(-176*(f%4))+'px '+(-92*Math.floor(f/4))+'px';
   el.style.left=Math.round(point.x-39)+'px';el.style.top=Math.round(point.y-46)+'px';
   el.style.transform='rotate('+angle+'rad) scale('+sx*pixel+','+sy*pixel+')';
 }
 return {draw(p){
   const part=hit.areaHits?.find(v=>!v.missed);
   const recipient=part?.guardHit?.target??part?.target??hit.target;
   const from=anchor(hit.actor,8),to=anchor(recipient,4);
   const dx=to.x-from.x,dy=to.y-from.y;
   if(hit.skill){
     draw('reactor',(p-.08)/.47,from,.9);
     draw('ray',(p-.43)/.33,from,Math.hypot(dx,dy)/(105*pixel),1,Math.atan2(dy,dx));
     draw('fold',(p-.32)/.66,to);
   }else{
     const u=(p-.13)/.32,travel=clamp(u),height=10*pixel;
     const point={x:from.x+dx*travel,y:from.y+dy*travel-height*Math.sin(Math.PI*travel)};
     draw('crescent',u,point,1,1,Math.atan2(dy-height*Math.PI*Math.cos(Math.PI*travel),dx));
     const valid=!(part??hit).missed&&!(part??hit).immune&&!(part??hit).dustBlocked&&!(part??hit).branchBlocked;
     draw('cleave',valid?(p-.45)/.18:-1,to,hit.actor.view.facing,1);
   }
 },remove(){for(const el of parts.values())el.remove();}};
}
